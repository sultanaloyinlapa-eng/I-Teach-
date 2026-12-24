import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Disk cache confined strictly inside .iteach-cache
const CACHE_ROOT = path.resolve(__dirname, '.iteach-cache');
if (!fs.existsSync(CACHE_ROOT)) {
  fs.mkdirSync(CACHE_ROOT, { recursive: true });
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const DAILY_TUTOR_LIMIT = 50;
const LESSON_SCHEMA_VERSION = 3;
const MAX_MEMORY_CACHE_ENTRIES = 400;
const SERVER_BOOT_BUILD = {
  buildId: process.env.ITEACH_BUILD_ID || `srv_${Date.now().toString(36)}`,
  builtAt: new Date().toISOString(),
};
const dailyQuotaMap = new Map<string, { date: string; count: number }>();
const memoryCache = new Map<string, unknown>();
const inFlightLessons = new Map<string, Promise<Record<string, unknown>>>();
let hydrogenCooldownUntil = 0;

function isQuotaOrRateLimitError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  const status = (error as { status?: number; statusCode?: number })?.status ?? (error as { statusCode?: number })?.statusCode;
  return (
    status === 429 ||
    msg.includes('429') ||
    msg.includes('rate limit') ||
    msg.includes('resource_exhausted') ||
    msg.includes('per day') ||
    msg.includes('quota')
  );
}

function isTimeoutError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return msg.includes('timed out') || msg.includes('stalled');
}

function isHydrogenAvailable(): boolean {
  return Date.now() >= hydrogenCooldownUntil;
}

function markHydrogenCooldownIfQuota(error: unknown): void {
  if (isQuotaOrRateLimitError(error)) {
    // Back off from gemini-4-hydrogen for 10 minutes after hitting its daily/rate limit so requests don't stall
    hydrogenCooldownUntil = Date.now() + 10 * 60_000;
  } else if (isTimeoutError(error)) {
    // Briefly skip gemini-4-hydrogen if it stalled/timed out
    hydrogenCooldownUntil = Math.max(hydrogenCooldownUntil, Date.now() + 2 * 60_000);
  }
}

type InteractionInputPart =
  | { type: 'text'; text: string }
  | { type: 'image'; data: string; mime_type: string };

function getUtcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getClientKey(req: Request): string {
  const headerId = req.headers['x-client-id'];
  if (typeof headerId === 'string' && /^[a-zA-Z0-9_-]{4,64}$/.test(headerId)) {
    return headerId;
  }
  return req.ip || 'anonymous';
}

function getRemainingQuota(clientKey: string): number {
  const today = getUtcDateKey();
  const entry = dailyQuotaMap.get(clientKey);
  if (!entry || entry.date !== today) {
    return DAILY_TUTOR_LIMIT;
  }
  return Math.max(0, DAILY_TUTOR_LIMIT - entry.count);
}

function consumeQuota(clientKey: string): { allowed: boolean; remaining: number } {
  const today = getUtcDateKey();
  if (dailyQuotaMap.size > 500) {
    for (const [key, val] of dailyQuotaMap.entries()) {
      if (val.date !== today) dailyQuotaMap.delete(key);
    }
  }
  const entry = dailyQuotaMap.get(clientKey);
  if (!entry || entry.date !== today) {
    dailyQuotaMap.set(clientKey, { date: today, count: 1 });
    return { allowed: true, remaining: DAILY_TUTOR_LIMIT - 1 };
  }
  if (entry.count >= DAILY_TUTOR_LIMIT) {
    return { allowed: false, remaining: 0 };
  }
  entry.count += 1;
  return { allowed: true, remaining: DAILY_TUTOR_LIMIT - entry.count };
}

function safeCachePath(cacheKey: string): string | null {
  const sanitized = cacheKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  if (!sanitized) return null;
  const resolved = path.resolve(CACHE_ROOT, `${sanitized}.json`);
  if (!resolved.startsWith(CACHE_ROOT + path.sep)) {
    return null;
  }
  return resolved;
}

function readCache<T>(cacheKey: string): T | null {
  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey) as T;
  }
  const filePath = safeCachePath(cacheKey);
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
    memoryCache.set(cacheKey, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(cacheKey: string, value: unknown): void {
  if (memoryCache.has(cacheKey)) {
    memoryCache.delete(cacheKey);
  } else if (memoryCache.size >= MAX_MEMORY_CACHE_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    if (typeof oldestKey === 'string') {
      memoryCache.delete(oldestKey);
    }
  }
  memoryCache.set(cacheKey, value);
  const filePath = safeCachePath(cacheKey);
  if (!filePath) return;
  try {
    fs.writeFileSync(filePath, JSON.stringify(value), 'utf-8');
  } catch {
    // Non-fatal disk cache failure
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s`));
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function assertApiKey(): void {
  if (!process.env.GEMINI_API_KEY) {
    const err = new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }
}

function isTransientError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  if (msg.includes('timed out') || msg.includes('stalled')) {
    return false;
  }
  return (
    msg.includes('503') ||
    msg.includes('500') ||
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('econnreset') ||
    msg.includes('malformed json') ||
    msg.includes('empty structured response') ||
    msg.includes('empty response') ||
    msg.includes('fetch failed')
  );
}

async function callWithRetry<T>(
  fn: () => Promise<T>,
  options: { retries?: number; maxRetryElapsedMs?: number; baseDelayMs?: number } = {},
): Promise<T> {
  assertApiKey();
  const retries = options.retries ?? 3;
  const maxRetryElapsedMs = options.maxRetryElapsedMs ?? 32_000;
  const baseDelayMs = options.baseDelayMs ?? 750;
  const startedAt = Date.now();
  let attempt = 0;

  while (true) {
    try {
      return await fn();
    } catch (error: unknown) {
      const elapsed = Date.now() - startedAt;
      const noRetry = Boolean((error as { noRetry?: boolean })?.noRetry);
      if (!noRetry && attempt < retries && elapsed < maxRetryElapsedMs && isTransientError(error)) {
        attempt += 1;
        const delayMs = baseDelayMs * attempt + Math.floor(Math.random() * 350);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw error;
    }
  }
}

async function consumeStreamWithIdleTimeout<TEvent>(
  stream: AsyncIterable<TEvent> & { return?: () => Promise<unknown> },
  idleTimeoutMs: number,
  label: string,
  onEvent: (event: TEvent) => void,
): Promise<void> {
  const iterator = stream[Symbol.asyncIterator]();
  while (true) {
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      const nextResult = await Promise.race([
        iterator.next(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(new Error(`${label} stalled with no response after ${Math.round(idleTimeoutMs / 1000)}s`));
          }, idleTimeoutMs);
        }),
      ]);
      if (timer) clearTimeout(timer);
      if (nextResult.done) break;
      onEvent(nextResult.value);
    } catch (err) {
      if (timer) clearTimeout(timer);
      void iterator.return?.().catch(() => {});
      throw err;
    }
  }
}

async function streamInteractionText(params: {
  model: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen';
  input: string | InteractionInputPart[];
  systemInstruction: string;
  onDelta?: (delta: string) => void;
  timeoutMs: number;
  connectTimeoutMs?: number;
  idleTimeoutMs?: number;
  retries?: number;
  thinkingLevel?: 'low' | 'medium' | 'high';
}): Promise<string> {
  assertApiKey();
  const connectMs = params.connectTimeoutMs ?? (params.model === 'gemini-4-hydrogen' ? 16_000 : 42_000);
  const idleMs = params.idleTimeoutMs ?? (params.model === 'gemini-4-hydrogen' ? 16_000 : 18_000);
  const retries = params.retries ?? (params.model === 'gemini-4-hydrogen' ? 0 : 1);

  const exec = () =>
    callWithRetry(
      async () => {
        let emittedChars = 0;
        let full = '';
        try {
          const stream = await withTimeout(
            ai.interactions.create({
              model: params.model,
              input: params.input,
              system_instruction: params.systemInstruction,
              store: false,
              stream: true,
              ...(params.thinkingLevel ? { generation_config: { thinking_level: params.thinkingLevel } } : {}),
            }),
            connectMs,
            `${params.model} connection`,
          );

          await consumeStreamWithIdleTimeout(stream, idleMs, `${params.model} stream`, (event) => {
            if (event.event_type === 'step.delta' && event.delta?.type === 'text') {
              const piece = event.delta.text || '';
              if (piece) {
                full += piece;
                emittedChars += piece.length;
                params.onDelta?.(piece);
              }
            } else if (event.event_type === 'error') {
              const errText = [event.error?.code, event.error?.message].filter(Boolean).join(': ');
              throw new Error(errText || 'AI stream returned an error.');
            }
          });
        } catch (err) {
          // Do not retry if we already streamed partial text to the client
          if (emittedChars > 0) {
            throw Object.assign(err instanceof Error ? err : new Error(String(err)), { noRetry: true });
          }
          throw err;
        }

        if (!full.trim()) {
          throw new Error('AI Tutor returned an empty response.');
        }
        return full.trim();
      },
      { retries, maxRetryElapsedMs: 14_000, baseDelayMs: 450 },
    );

  try {
    return await withTimeout(exec(), params.timeoutMs, `${params.model} stream`);
  } catch (err) {
    if (params.model === 'gemini-4-hydrogen') {
      markHydrogenCooldownIfQuota(err);
    }
    throw err;
  }
}

function repairMalformedJson(raw: string): string {
  // Replace unescaped LaTeX backslashes (e.g. \frac, \theta, \alpha) while preserving valid JSON escapes
  // Also strip trailing commas before } or ]
  const fixedBackslashes = raw.replace(/(?<!\\)\\(?![\\"bfnrtu/])/g, '\\\\');
  return fixedBackslashes.replace(/,\s*([}\]])/g, '$1');
}

function salvageTruncatedArrayObject<T>(raw: string): T | null {
  const match = raw.match(/"(questions|items)"\s*:\s*\[/);
  if (!match || match.index === undefined) return null;
  const key = match[1];
  const arrStart = raw.indexOf('[', match.index);
  if (arrStart < 0) return null;

  const objects: Array<Record<string, unknown>> = [];
  let inString = false;
  let escaped = false;
  let depth = 0;
  let objStart = -1;

  for (let i = arrStart + 1; i < raw.length; i += 1) {
    const ch = raw[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === '{') {
      if (depth === 0) objStart = i;
      depth += 1;
    } else if (ch === '}') {
      if (depth > 0) {
        depth -= 1;
        if (depth === 0 && objStart >= 0) {
          const slice = raw.slice(objStart, i + 1);
          try {
            objects.push(JSON.parse(slice) as Record<string, unknown>);
          } catch {
            try {
              objects.push(JSON.parse(repairMalformedJson(slice)) as Record<string, unknown>);
            } catch {
              // Skip malformed item
            }
          }
          objStart = -1;
        }
      }
    } else if (ch === ']' && depth === 0) {
      break;
    }
  }

  if (objects.length >= 2) {
    return { [key]: objects } as unknown as T;
  }
  return null;
}

function parseGeminiJson<T = Record<string, unknown>>(raw: string | undefined): T {
  const trimmed = (raw || '{}').trim();
  const unfenced = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  const candidate = (() => {
    const start = unfenced.indexOf('{');
    const end = unfenced.lastIndexOf('}');
    return start >= 0 && end > start ? unfenced.slice(start, end + 1) : unfenced || '{}';
  })();

  try {
    return JSON.parse(candidate) as T;
  } catch {
    try {
      return JSON.parse(repairMalformedJson(candidate)) as T;
    } catch {
      const salvaged = salvageTruncatedArrayObject<T>(unfenced);
      if (salvaged) {
        return salvaged;
      }
      throw new Error('AI returned malformed JSON.');
    }
  }
}

async function runStructuredInteraction<T = Record<string, unknown>>(params: {
  model: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen';
  input: string;
  systemInstruction: string;
  schema: Record<string, unknown>;
  timeoutMs: number;
  connectTimeoutMs?: number;
  idleTimeoutMs?: number;
  retries?: number;
  maxRetryElapsedMs?: number;
  baseDelayMs?: number;
  thinkingLevel?: 'low' | 'medium' | 'high';
}): Promise<T> {
  const connectMs = params.connectTimeoutMs ?? (params.model === 'gemini-4-hydrogen' ? 16_000 : 45_000);
  const idleMs = params.idleTimeoutMs ?? (params.model === 'gemini-4-hydrogen' ? 16_000 : 18_000);
  const retries = params.retries ?? (params.model === 'gemini-4-hydrogen' ? 0 : 1);

  const exec = () =>
    callWithRetry(
      async () => {
        const stream = await withTimeout(
          ai.interactions.create({
            model: params.model,
            input: params.input,
            system_instruction: params.systemInstruction,
            store: false,
            stream: true,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: params.schema,
            },
            ...(params.thinkingLevel ? { generation_config: { thinking_level: params.thinkingLevel } } : {}),
          }),
          connectMs,
          `${params.model} JSON connection`,
        );

        let text = '';
        let streamError: Error | null = null;
        try {
          await consumeStreamWithIdleTimeout(stream, idleMs, `${params.model} JSON`, (event) => {
            if (event.event_type === 'step.delta' && event.delta?.type === 'text') {
              text += event.delta.text || '';
            } else if (event.event_type === 'error') {
              const errText = [event.error?.code, event.error?.message].filter(Boolean).join(': ');
              streamError = new Error(errText || 'Structured AI stream returned an error.');
              throw streamError;
            }
          });
        } catch (streamErr) {
          if (text.trim().length > 300) {
            try {
              return parseGeminiJson<T>(text);
            } catch {
              // Salvage failed; throw original stream error
            }
          }
          throw streamErr;
        }

        if (!text.trim()) {
          throw streamError || new Error('Model returned an empty structured response.');
        }
        return parseGeminiJson<T>(text);
      },
      {
        retries,
        maxRetryElapsedMs: params.maxRetryElapsedMs ?? 10_000,
        baseDelayMs: params.baseDelayMs ?? 450,
      },
    );

  try {
    return await withTimeout(exec(), params.timeoutMs, `${params.model} JSON`);
  } catch (err) {
    if (params.model === 'gemini-4-hydrogen') {
      markHydrogenCooldownIfQuota(err);
    }
    throw err;
  }
}

async function runStructuredWithFallback<T = Record<string, unknown>>(params: {
  input: string;
  systemInstruction: string;
  schema: Record<string, unknown>;
  validate?: (parsed: T) => void;
  flashConnectMs?: number;
  flashIdleMs?: number;
  flashTimeoutMs?: number;
  flashRetries?: number;
  maxRetryElapsedMs?: number;
}): Promise<T> {
  const runPrimary = async () => {
    const parsed = await runStructuredInteraction<T>({
      model: 'gemini-3.5-flash-lite',
      input: params.input,
      systemInstruction: params.systemInstruction,
      schema: params.schema,
      connectTimeoutMs: params.flashConnectMs ?? 45_000,
      idleTimeoutMs: params.flashIdleMs ?? 18_000,
      timeoutMs: params.flashTimeoutMs ?? 48_000,
      retries: params.flashRetries ?? 1,
      maxRetryElapsedMs: params.maxRetryElapsedMs ?? 8_000,
      baseDelayMs: 400,
    });
    params.validate?.(parsed);
    return parsed;
  };

  try {
    return await runPrimary();
  } catch (primaryErr) {
    if (!isHydrogenAvailable()) {
      throw primaryErr;
    }
    console.warn('Primary fell back to gemini-4-hydrogen:', primaryErr instanceof Error ? primaryErr.message : primaryErr);
    try {
      const parsed = await runStructuredInteraction<T>({
        model: 'gemini-4-hydrogen',
        input: params.input,
        systemInstruction: params.systemInstruction,
        schema: params.schema,
        thinkingLevel: 'low',
        connectTimeoutMs: 16_000,
        idleTimeoutMs: 16_000,
        timeoutMs: 22_000,
        retries: 0,
      });
      params.validate?.(parsed);
      return parsed;
    } catch (fallbackErr) {
      if ((isQuotaOrRateLimitError(fallbackErr) || isTimeoutError(fallbackErr)) && !isQuotaOrRateLimitError(primaryErr)) {
        throw primaryErr;
      }
      throw fallbackErr;
    }
  }
}

function formatReadableError(error: unknown): { status: number; message: string } {
  const msg = error instanceof Error ? error.message : 'Unexpected server error';
  const lower = msg.toLowerCase();
  const status =
    (error as { statusCode?: number; status?: number })?.statusCode ||
    (error as { status?: number })?.status ||
    (lower.includes('service_unavailable') || lower.includes('high demand') || lower.includes('503')
      ? 503
      : lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('rate limit')
        ? 429
        : lower.includes('timed out')
          ? 504
          : 500);

  console.error('[I-Teach API Error]', status, msg);

  if (status === 503 || lower.includes('unavailable') || lower.includes('high demand') || lower.includes('overloaded')) {
    return {
      status: 503,
      message:
        'I-Teach AI is experiencing temporary high demand right now. Tap Try Again in a few seconds, or launch instantly with Saved Bank.',
    };
  }
  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('rate limit')) {
    return {
      status: 429,
      message:
        'AI rate limit reached right now. Please wait 15 seconds and tap Try Again—or use your Saved / Offline CBT Bank anytime.',
    };
  }
  if (
    msg.includes('GEMINI_API_KEY is not configured') ||
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('API key not valid')
  ) {
    return {
      status: 503,
      message: 'Gemini API key is not ready. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (lower.includes('timed out') || status === 504) {
    return {
      status: 504,
      message: 'The AI took longer than usual on this request. Please tap Try Again or use fewer questions.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: msg,
  };
}

function handleApiError(res: Response, error: unknown): void {
  const { status, message } = formatReadableError(error);
  if (!res.headersSent) {
    res.status(status).json({ error: message });
  }
}

const TUTOR_SYSTEM_INSTRUCTION = `You are "I-Teach", a master Nigerian JAMB UTME Science & English Teacher famous for making difficult Physics, Chemistry, Biology, Mathematics, Agricultural Science, Computer Studies, Geography, and Use of English topics crystal clear and engaging.

HOW YOU MUST TEACH:
1. ENCOURAGE FIRST, CORRECT GENTLY: If a student shows an attempt with a mistake, first state clearly what they got right, then pinpoint the exact step where the error happened. Never make a student feel silly.
2. INTUITION BEFORE FORMULA: Whenever introducing a concept, explain WHY it works in 2 simple sentences using an everyday Nigerian analogy (e.g., NEPA/transformers, garri/beans soaking in water for osmosis, keke/danfo motion, bicycle pump for gas laws) before writing the formula.
3. MICRO-STEPS: Never skip algebra steps or unit conversions. Show every conversion explicitly (e.g., cm -> m, minutes -> seconds, cm^3 -> dm^3).
4. MODE DISCIPLINE:
   - beginner: Super simple plain English, zero dense jargon, friendly everyday analogy.
   - coach: Socratic coaching—guide one step at a time and ask the student to try the next step, unless they asked for the full solution.
   - speed: JAMB CBT speed trick—show fast mental math, elimination methods, and 40-second shortcuts suitable for JAMB's basic 4-function calculator.
5. VISUAL FORMATTING: Use clean LaTeX ($...$ inline, $$...$$ block) for all math and chemical equations (use \\text{} or standard formulas, avoid unsupported macros), bullet points, and bold highlights for key laws and SI units.
6. MEMORY HOOK & TRAP: End explanations with one short memory trick or "JAMB Trap Warning" related to that topic.
7. STAY IN SYLLABUS: Keep all depth aligned with the Nigerian SSS1-3 / JAMB UTME syllabus. Politely redirect non-educational requests back to JAMB prep.`;

interface LessonPayloadInput {
  subject_id: string;
  subject_name: string;
  topic_id: string;
  topic_title: string;
  objectives: string[];
  subtopics: string[];
  summary_notes?: string;
  recommended_simulation?: string;
  variation_seed?: string;
  custom_focus?: string;
  is_custom?: boolean;
}

const LESSON_CORE_SCHEMA = {
  type: 'object',
  properties: {
    prerequisite_check: { type: 'string' },
    intuition_analogy: { type: 'string' },
    core_sections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          heading: { type: 'string' },
          explanation_markdown: { type: 'string' },
          key_formula_latex: { type: 'string' },
        },
        required: ['heading', 'explanation_markdown'],
      },
    },
    example_level_1: {
      type: 'object',
      properties: {
        problem: { type: 'string' },
        given: { type: 'string' },
        formula: { type: 'string' },
        steps: { type: 'array', items: { type: 'string' } },
        final_answer: { type: 'string' },
      },
      required: ['problem', 'given', 'formula', 'steps', 'final_answer'],
    },
    example_level_2: {
      type: 'object',
      properties: {
        problem: { type: 'string' },
        given: { type: 'string' },
        formula: { type: 'string' },
        steps: { type: 'array', items: { type: 'string' } },
        final_answer: { type: 'string' },
      },
      required: ['problem', 'given', 'formula', 'steps', 'final_answer'],
    },
    example_level_3: {
      type: 'object',
      properties: {
        problem: { type: 'string' },
        given: { type: 'string' },
        formula: { type: 'string' },
        guided_steps: { type: 'array', items: { type: 'string' } },
        missing_step_prompt: { type: 'string' },
        expected_answer_text: { type: 'string' },
        acceptable_answers: { type: 'array', items: { type: 'string' } },
        full_final_explanation: { type: 'string' },
      },
      required: [
        'problem',
        'given',
        'formula',
        'guided_steps',
        'missing_step_prompt',
        'expected_answer_text',
        'acceptable_answers',
        'full_final_explanation',
      ],
    },
    jamb_traps: { type: 'array', items: { type: 'string' } },
    memory_hook: { type: 'string' },
  },
  required: [
    'prerequisite_check',
    'intuition_analogy',
    'core_sections',
    'example_level_1',
    'example_level_2',
    'example_level_3',
    'jamb_traps',
    'memory_hook',
  ],
};

const LESSON_QUESTIONS_SCHEMA = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          difficulty: { type: 'string' },
          is_concept_check: { type: 'boolean' },
          question_latex: { type: 'string' },
          options: {
            type: 'object',
            properties: {
              A: { type: 'string' },
              B: { type: 'string' },
              C: { type: 'string' },
              D: { type: 'string' },
            },
            required: ['A', 'B', 'C', 'D'],
          },
          correct_option: { type: 'string' },
          solution_steps: { type: 'array', items: { type: 'string' } },
          common_trap: { type: 'string' },
        },
        required: ['difficulty', 'is_concept_check', 'question_latex', 'options', 'correct_option', 'solution_steps', 'common_trap'],
      },
    },
  },
  required: ['questions'],
};

function normalizeCoreLesson(
  core: Record<string, unknown>,
  input: LessonPayloadInput,
): Record<string, unknown> {
  const ex1 = (core.example_level_1 || {}) as Record<string, unknown>;
  const ex2 = (core.example_level_2 || {}) as Record<string, unknown>;
  const ex3 = (core.example_level_3 || {}) as Record<string, unknown>;
  const ex1Steps = Array.isArray(ex1.steps) ? ex1.steps.map(String) : [];
  const ex2Steps = Array.isArray(ex2.steps) ? ex2.steps.map(String) : [];
  const ex3Guided = Array.isArray(ex3.guided_steps) ? ex3.guided_steps.map(String) : [];
  const ex3Expected = String(ex3.expected_answer_text || '').trim();
  const ex3Acceptable = Array.isArray(ex3.acceptable_answers)
    ? ex3.acceptable_answers.map((a) => String(a).trim()).filter(Boolean)
    : [];

  const normalizedExamples = [
    {
      level: 'Level 1: Warm-Up',
      problem: String(ex1.problem || ''),
      given: String(ex1.given || ''),
      formula: String(ex1.formula || ''),
      steps: ex1Steps.length > 0 ? ex1Steps : ['Identify the given quantities and substitute directly into the formula.'],
      final_answer: String(ex1.final_answer || (ex1Steps.length > 0 ? ex1Steps[ex1Steps.length - 1] : 'See solution steps above.')),
    },
    {
      level: 'Level 2: JAMB Twist',
      problem: String(ex2.problem || ''),
      given: String(ex2.given || ''),
      formula: String(ex2.formula || ''),
      steps: ex2Steps.length > 0 ? ex2Steps : ['Convert any non-SI units first, then solve step-by-step.'],
      final_answer: String(ex2.final_answer || (ex2Steps.length > 0 ? ex2Steps[ex2Steps.length - 1] : 'See solution steps above.')),
    },
    {
      level: 'Level 3: Your Turn (Interactive)',
      problem: String(ex3.problem || ''),
      given: String(ex3.given || ''),
      formula: String(ex3.formula || ''),
      guided_steps: ex3Guided.length > 0 ? ex3Guided : ['Substitute the given values into the equation.'],
      missing_step_prompt: String(ex3.missing_step_prompt || 'Type your final answer (include units if applicable):'),
      expected_answer_text: ex3Expected,
      acceptable_answers: ex3Acceptable.length > 0 ? ex3Acceptable : ex3Expected ? [ex3Expected] : [],
      full_final_explanation: String(ex3.full_final_explanation || ex3Expected || 'Review the guided steps above.'),
    },
  ];

  return {
    topic_id: input.topic_id,
    subject_id: input.subject_id,
    title: input.topic_title,
    prerequisite_check: String(core.prerequisite_check || ''),
    intuition_analogy: String(core.intuition_analogy || ''),
    core_sections: Array.isArray(core.core_sections) ? core.core_sections : [],
    worked_examples: normalizedExamples,
    jamb_traps: Array.isArray(core.jamb_traps) ? core.jamb_traps.map(String) : [],
    memory_hook: String(core.memory_hook || ''),
    recommended_simulation: input.recommended_simulation,
    questions: [],
    generated_by_ai: true,
    schema_version: LESSON_SCHEMA_VERSION,
  };
}

function normalizeQuestions(
  rawQuestions: Array<Record<string, unknown>>,
  input: LessonPayloadInput,
  uniqueStamp?: string,
): Array<Record<string, unknown>> {
  return rawQuestions.slice(0, 10).map((q, idx) => {
    const opts = (q.options || {}) as Record<string, unknown>;
    const rawCorrect = String(q.correct_option || 'A').trim().toUpperCase();
    const correctOption = (['A', 'B', 'C', 'D'].includes(rawCorrect) ? rawCorrect : 'A') as 'A' | 'B' | 'C' | 'D';
    const diff = String(q.difficulty || 'medium').toLowerCase();
    const idPrefix = uniqueStamp ? `q_${input.topic_id}_${uniqueStamp}` : `q_${input.topic_id}`;
    return {
      id: `${idPrefix}_${String(idx + 1).padStart(2, '0')}`,
      subject_id: input.subject_id,
      topic_id: input.topic_id,
      topic_title: input.topic_title,
      difficulty: (['easy', 'medium', 'hard'].includes(diff) ? diff : 'medium') as 'easy' | 'medium' | 'hard',
      is_concept_check: typeof q.is_concept_check === 'boolean' ? q.is_concept_check : idx < 5,
      question_latex: String(q.question_latex || ''),
      options: {
        A: String(opts.A || ''),
        B: String(opts.B || ''),
        C: String(opts.C || ''),
        D: String(opts.D || ''),
      },
      correct_option: correctOption,
      solution_steps: Array.isArray(q.solution_steps) ? q.solution_steps.map(String) : [],
      common_trap: String(q.common_trap || ''),
    };
  });
}

async function generateLessonParts(
  input: LessonPayloadInput,
  onCoreReady?: (partialLesson: Record<string, unknown>) => void,
): Promise<Record<string, unknown>> {
  const cacheKey = `lesson_${input.subject_id}_${input.topic_id}`;
  const isFreshVariation = Boolean(input.variation_seed || input.is_custom || input.custom_focus);
  const uniqueStamp = isFreshVariation ? Date.now().toString(36) : undefined;
  const topicBrief = `Subject: ${input.subject_name}
Topic: ${input.topic_title}
Subtopics: ${input.subtopics.slice(0, 12).join('; ')}
Official JAMB Objectives: ${input.objectives.slice(0, 14).join('; ')}
${input.custom_focus ? `Student's Custom Learning Focus: ${input.custom_focus}` : ''}
${input.summary_notes ? `Syllabus Scope Notes: ${input.summary_notes.slice(0, 800)}` : ''}`;

  const variationDirective = input.variation_seed
    ? `\nFRESHNESS REQUIREMENT (Edition ${input.variation_seed}): Create a BRAND-NEW teaching angle with a DIFFERENT everyday Nigerian analogy, fresh explanations, and completely new numerical/conceptual worked examples (never reuse standard textbook numbers).`
    : '';

  const corePrompt = `Create the engaging, deeply explainative Nigerian JAMB UTME 5-step TEACHING CORE for:
${topicBrief}${variationDirective}

QUALITY & DEPTH STANDARDS:
1. prerequisite_check: 3-4 friendly sentences reviewing exact foundational ideas or math skills needed before starting.
2. intuition_analogy: 4-5 vivid sentences explaining WHY the big idea works using relatable Nigerian everyday life (e.g., NEPA/inverter, garri/beans soaking in water, danfo/keke braking, bicycle pump, market scale) before introducing heavy formulas.
3. core_sections: Write 3 to 4 comprehensive, super clear teaching sections covering EVERY subtopic and objective above.
   - Each explanation_markdown MUST be 150-220 words, structured with short punchy paragraphs + "- " bullet points:
     * Explain *why* the principle/process works from first principles (don't just state a definition!).
     * Define every variable/term with explicit SI units or chemical/biological conditions.
     * Include a concrete mini-example or contrast ("Compare X vs Y") inside each section so students never stay confused.
   - Wrap ALL equations, symbols, powers, fractions, and chemical arrows in $...$ or $$...$$.
4. Worked Examples (ALL THREE MUST HAVE COMPLETE NON-EMPTY ANSWERS):
   - example_level_1 (Warm-Up): straightforward problem with 3-4 clear micro-steps showing every substitution and unit, and exact final_answer.
   - example_level_2 (JAMB Twist): classic JAMB exam twist (unit conversion, reverse solving, graph trap, or conceptual comparison) with 4-5 clear micro-steps and exact final_answer.
   - example_level_3 (Your Turn Interactive): 2-3 guided_steps setting up the question, crisp missing_step_prompt, short exact expected_answer_text (e.g. "15 m/s", "ATP", "8"), acceptable_answers array, and thorough full_final_explanation.
5. jamb_traps: 3-4 specific exam traps students fall into on this topic and exact rules to avoid them.
6. memory_hook: One catchy Nigerian mnemonic or rule-of-thumb students remember under exam pressure.`;

  const questionsPrompt = `Create EXACTLY 10 verified, authentic Nigerian JAMB UTME multiple-choice questions for:
${topicBrief}
${input.variation_seed ? `\nFRESHNESS SEED (${input.variation_seed}): Write 10 BRAND-NEW, original JAMB-style MCQs with fresh numbers, wording, and scenarios not seen in earlier versions.` : ''}

REQUIREMENTS:
- First 5 questions: set is_concept_check = true (mix of easy & medium conceptual + foundational calculation checks testing understanding of the core principles).
- Next 5 questions: set is_concept_check = false (authentic JAMB CBT exam standard — medium & hard, including unit-conversion twists, graph/experimental deductions, and conceptual distinctions).
- Every question MUST have 4 distinct options A, B, C, D, one verified correct_option ("A"|"B"|"C"|"D"), 2-4 clear step-by-step solution_steps explaining why the answer works, and a helpful common_trap explaining the main distractor.
- Always wrap math/chemical equations in $...$ or $$...$$.`;

  const coreSystemInstr =
    'You are an award-winning Nigerian JAMB UTME master teacher famous for turning tough topics into effortless, engaging explanations. Output strictly valid JSON matching the schema with properly escaped LaTeX inside $...$ / $$...$$.';
  const qSystemInstr =
    'You are a senior Nigerian JAMB UTME chief examiner creating double-checked MCQs with thorough step-by-step solutions. Output strictly valid JSON matching the schema.';

  const fetchCore = (): Promise<Record<string, unknown>> =>
    runStructuredWithFallback<Record<string, unknown>>({
      input: corePrompt,
      systemInstruction: coreSystemInstr,
      schema: LESSON_CORE_SCHEMA,
      flashConnectMs: 45_000,
      flashIdleMs: 18_000,
      flashTimeoutMs: 52_000,
      flashRetries: 1,
      validate: (parsed) => {
        if (!Array.isArray(parsed.core_sections) || parsed.core_sections.length < 2) {
          throw new Error('Model returned incomplete lesson sections.');
        }
      },
    });

  const fetchQuestions = async (): Promise<Array<Record<string, unknown>>> => {
    const parsed = await runStructuredWithFallback<Record<string, unknown>>({
      input: questionsPrompt,
      systemInstruction: qSystemInstr,
      schema: LESSON_QUESTIONS_SCHEMA,
      flashConnectMs: 45_000,
      flashIdleMs: 18_000,
      flashTimeoutMs: 52_000,
      flashRetries: 1,
      validate: (res) => {
        if (!Array.isArray(res.questions) || res.questions.length < 4) {
          throw new Error('Model returned incomplete practice questions.');
        }
      },
    });
    return parsed.questions as Array<Record<string, unknown>>;
  };

  // Run Core first (~5s) so Steps 1-5 stream immediately without concurrent burst limits,
  // then generate the 10 verified MCQs right after while the student starts reading.
  const core = await fetchCore();
  const normalizedCore = normalizeCoreLesson(core, input);
  onCoreReady?.(normalizedCore);

  let normalizedQuestions: Array<Record<string, unknown>> = [];
  try {
    const rawQuestions = await fetchQuestions();
    normalizedQuestions = normalizeQuestions(rawQuestions, input, uniqueStamp);
  } catch (qErr) {
    console.warn('Lesson questions generation failed:', qErr instanceof Error ? qErr.message : qErr);
    if (!onCoreReady) {
      throw qErr;
    }
  }

  const fullLesson: Record<string, unknown> = {
    ...normalizedCore,
    questions: normalizedQuestions,
  };

  if (normalizedQuestions.length >= 5) {
    writeCache(cacheKey, fullLesson);
  }
  return fullLesson;
}

function validateLessonBody(body: Record<string, unknown>): LessonPayloadInput | null {
  const {
    subject_id,
    subject_name,
    topic_id,
    topic_title,
    objectives,
    subtopics,
    summary_notes,
    recommended_simulation,
    variation_seed,
    custom_focus,
    is_custom,
  } = body ?? {};
  if (
    typeof subject_id !== 'string' ||
    !/^[a-z0-9_-]{2,32}$/.test(subject_id) ||
    typeof topic_id !== 'string' ||
    !/^[a-zA-Z0-9_-]{2,80}$/.test(topic_id) ||
    typeof topic_title !== 'string' ||
    !topic_title.trim() ||
    !Array.isArray(objectives)
  ) {
    return null;
  }
  return {
    subject_id,
    subject_name: String(subject_name || subject_id),
    topic_id,
    topic_title: topic_title.trim().slice(0, 180),
    objectives: objectives.map(String),
    subtopics: Array.isArray(subtopics) ? subtopics.map(String) : [],
    summary_notes: typeof summary_notes === 'string' && summary_notes.trim() ? summary_notes : undefined,
    recommended_simulation: typeof recommended_simulation === 'string' ? recommended_simulation : undefined,
    variation_seed: typeof variation_seed === 'string' && variation_seed.trim() ? variation_seed.trim().slice(0, 64) : undefined,
    custom_focus: typeof custom_focus === 'string' && custom_focus.trim() ? custom_focus.trim().slice(0, 600) : undefined,
    is_custom: Boolean(is_custom),
  };
}

function isValidCachedLesson(cached: Record<string, unknown> | null): cached is Record<string, unknown> {
  return Boolean(
    cached &&
      cached.schema_version === LESSON_SCHEMA_VERSION &&
      Array.isArray(cached.core_sections) &&
      cached.core_sections.length >= 2 &&
      Array.isArray(cached.worked_examples) &&
      cached.worked_examples.length >= 3 &&
      Array.isArray(cached.questions) &&
      cached.questions.length >= 5,
  );
}

function buildTutorRequestPayload(body: Record<string, unknown>): {
  error?: { status: number; message: string };
  safeMode: string;
  topicId?: string;
  quickAction?: string;
  isQuickCacheable: boolean;
  hasImage: boolean;
  inputParts: InteractionInputPart[];
} {
  const {
    message,
    mode = 'beginner',
    subject_name,
    topic_id,
    topic_title,
    quick_action,
    context_snippet,
    image_base64,
    image_mime_type,
    history,
  } = body ?? {};

  if (typeof message !== 'string' || !message.trim()) {
    return {
      error: { status: 400, message: 'Please enter a question for I-Teach.' },
      safeMode: 'beginner',
      isQuickCacheable: false,
      hasImage: false,
      inputParts: [],
    };
  }

  const safeMode = ['beginner', 'coach', 'speed'].includes(String(mode)) ? String(mode) : 'beginner';
  const hasImage = typeof image_base64 === 'string' && image_base64.length > 0;
  const isQuickCacheable =
    typeof quick_action === 'string' &&
    ['explain_simpler', 'nigerian_analogy', 'jamb_trap'].includes(quick_action) &&
    typeof topic_id === 'string' &&
    !hasImage;

  const inputParts: InteractionInputPart[] = [];

  if (hasImage) {
    const allowedMime = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/heic', 'image/heif'].includes(
      String(image_mime_type),
    )
      ? String(image_mime_type)
      : 'image/jpeg';
    const cleanBase64 = String(image_base64).replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    if (cleanBase64.length > 7_000_000) {
      return {
        error: { status: 400, message: 'Image is too large. Please upload a clearer photo under 5MB.' },
        safeMode,
        isQuickCacheable: false,
        hasImage: true,
        inputParts: [],
      };
    }
    inputParts.push({
      type: 'image',
      mime_type: allowedMime,
      data: cleanBase64,
    });
  }

  const historyText = Array.isArray(history)
    ? history
        .filter((h): h is { role?: string; text?: string } => Boolean(h && typeof h === 'object'))
        .slice(-6)
        .map((h) => `${h.role === 'assistant' ? 'I-Teach' : 'Student'}: ${String(h.text || '').slice(0, 600)}`)
        .join('\n')
    : '';

  const promptText = `Active Teaching Mode: ${safeMode}
Subject: ${String(subject_name || 'JAMB Science')}
Topic: ${String(topic_title || 'General Science')}
${context_snippet ? `Lesson/Question Context:\n${String(context_snippet).slice(0, 1200)}\n` : ''}
${historyText ? `Recent Conversation:\n${historyText}\n` : ''}
Student Request: ${message.trim().slice(0, 1500)}`;

  inputParts.push({ type: 'text', text: promptText });

  return {
    safeMode,
    topicId: typeof topic_id === 'string' ? topic_id : undefined,
    quickAction: typeof quick_action === 'string' ? quick_action : undefined,
    isQuickCacheable,
    hasImage,
    inputParts,
  };
}

function initSse(res: Response): {
  sendEvent: (event: string, data: unknown) => void;
  close: () => void;
  isClosed: () => boolean;
} {
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  res.write(': ok\n\n');

  let closed = false;
  const heartbeat = setInterval(() => {
    if (!closed && !res.writableEnded) {
      res.write(': ping\n\n');
    }
  }, 2000);

  res.on('close', () => {
    closed = true;
    clearInterval(heartbeat);
  });

  return {
    sendEvent: (event: string, data: unknown) => {
      if (closed || res.writableEnded) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    },
    close: () => {
      if (closed) return;
      closed = true;
      clearInterval(heartbeat);
      if (!res.writableEnded) res.end();
    },
    isClosed: () => closed,
  };
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'i-teach' });
  });

  app.get('/api/version', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    const distVersionPath = path.resolve(__dirname, 'dist', 'version.json');
    if (fs.existsSync(distVersionPath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(distVersionPath, 'utf-8')) as {
          buildId?: string;
          builtAt?: string;
        };
        if (parsed && typeof parsed.buildId === 'string') {
          res.json({ buildId: parsed.buildId, builtAt: parsed.builtAt || SERVER_BOOT_BUILD.builtAt });
          return;
        }
      } catch {
        // Fallback to server boot version
      }
    }
    res.json(SERVER_BOOT_BUILD);
  });

  app.get('/api/tutor/quota', (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    res.json({
      remaining: getRemainingQuota(clientKey),
      limit: DAILY_TUTOR_LIMIT,
    });
  });

  // Fast 2-part parallel Lesson Generator (JSON endpoint for CBT Simulator & API callers)
  app.post('/api/lessons/generate', async (req: Request, res: Response) => {
    try {
      const input = validateLessonBody((req.body ?? {}) as Record<string, unknown>);
      if (!input) {
        res.status(400).json({ error: 'Invalid topic payload.' });
        return;
      }

      const forceRefresh = Boolean(req.body?.force_refresh);
      if (forceRefresh && !input.variation_seed) {
        input.variation_seed = Date.now().toString(36);
      }
      const cacheKey = `lesson_${input.subject_id}_${input.topic_id}`;
      const cached = !forceRefresh ? readCache<Record<string, unknown>>(cacheKey) : null;
      if (isValidCachedLesson(cached)) {
        res.json({ lesson: cached, cached: true });
        return;
      }

      let promise = !forceRefresh ? inFlightLessons.get(cacheKey) : undefined;
      if (!promise) {
        promise = generateLessonParts(input).finally(() => {
          if (!forceRefresh) inFlightLessons.delete(cacheKey);
        });
        if (!forceRefresh) inFlightLessons.set(cacheKey, promise);
      }

      const lesson = await promise;
      res.json({ lesson, cached: false });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  // Progressive SSE Lesson Generator: streams Teaching Core in ~2-4s, then completes with all 10 MCQs
  app.post('/api/lessons/generate-stream', async (req: Request, res: Response) => {
    const input = validateLessonBody((req.body ?? {}) as Record<string, unknown>);
    if (!input) {
      res.status(400).json({ error: 'Invalid topic payload.' });
      return;
    }

    const forceRefresh = Boolean(req.body?.force_refresh);
    if (forceRefresh && !input.variation_seed) {
      input.variation_seed = Date.now().toString(36);
    }
    const cacheKey = `lesson_${input.subject_id}_${input.topic_id}`;
    const sse = initSse(res);

    try {
      const cached = !forceRefresh ? readCache<Record<string, unknown>>(cacheKey) : null;
      if (isValidCachedLesson(cached)) {
        sse.sendEvent('complete', { lesson: cached, cached: true });
        sse.close();
        return;
      }

      let promise = !forceRefresh ? inFlightLessons.get(cacheKey) : undefined;
      if (!promise) {
        promise = generateLessonParts(input, (partialLesson) => {
          sse.sendEvent('core', { lesson: partialLesson, cached: false });
        }).finally(() => {
          if (!forceRefresh) inFlightLessons.delete(cacheKey);
        });
        if (!forceRefresh) inFlightLessons.set(cacheKey, promise);
      }

      const fullLesson = await promise;
      sse.sendEvent('complete', { lesson: fullLesson, cached: false });
      sse.close();
    } catch (error) {
      const { message } = formatReadableError(error);
      sse.sendEvent('error', { error: message });
      sse.close();
    }
  });

  // Dedicated On-Demand CBT Question Generator for ALL 8 JAMB subjects (supports arbitrary counts 5..40, difficulty, topic focus & anti-duplicate stems)
  const CBT_QUESTION_BATCH_SCHEMA = {
    type: 'object',
    properties: {
      questions: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            topic_id: { type: 'string' },
            topic_title: { type: 'string' },
            difficulty: { type: 'string' },
            question_latex: { type: 'string' },
            options: {
              type: 'object',
              properties: {
                A: { type: 'string' },
                B: { type: 'string' },
                C: { type: 'string' },
                D: { type: 'string' },
              },
              required: ['A', 'B', 'C', 'D'],
            },
            correct_option: { type: 'string' },
            solution_steps: { type: 'array', items: { type: 'string' } },
            common_trap: { type: 'string' },
          },
          required: ['topic_title', 'difficulty', 'question_latex', 'options', 'correct_option', 'solution_steps', 'common_trap'],
        },
      },
    },
    required: ['questions'],
  };

  interface CbtGenerateInput {
    subject_id: string;
    subject_name: string;
    count: number;
    difficulty: 'mixed' | 'easy' | 'medium' | 'hard';
    focus?: string;
    topics: Array<{ topic_id: string; title: string; subtopics?: string[] }>;
    avoid_stems: string[];
  }

  function validateCbtGenerateBody(body: Record<string, unknown>): CbtGenerateInput | null {
    const validSubjects = ['english', 'mathematics', 'physics', 'chemistry', 'biology', 'agric', 'computer', 'geography'];
    const subjectId = String(body?.subject_id || '').trim().toLowerCase();
    if (!validSubjects.includes(subjectId)) return null;

    const rawCount = Number(body?.count ?? 15);
    const count = Number.isFinite(rawCount) ? Math.min(40, Math.max(5, Math.round(rawCount))) : 15;
    const rawDiff = String(body?.difficulty || 'mixed').toLowerCase();
    const difficulty = (['mixed', 'easy', 'medium', 'hard'].includes(rawDiff) ? rawDiff : 'mixed') as CbtGenerateInput['difficulty'];
    const focus = typeof body?.focus === 'string' && body.focus.trim() ? body.focus.trim().slice(0, 220) : undefined;

    const topics = Array.isArray(body?.topics)
      ? body.topics
          .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
          .slice(0, 18)
          .map((t) => ({
            topic_id: String(t.topic_id || `${subjectId}_gen`).slice(0, 64),
            title: String(t.title || '').slice(0, 140),
            subtopics: Array.isArray(t.subtopics) ? t.subtopics.slice(0, 6).map(String) : undefined,
          }))
          .filter((t) => t.title.length > 0)
      : [];

    const avoidStems = Array.isArray(body?.avoid_stems)
      ? body.avoid_stems.slice(0, 20).map((s) => String(s).slice(0, 120)).filter(Boolean)
      : [];

    return {
      subject_id: subjectId,
      subject_name: String(body?.subject_name || subjectId).slice(0, 80),
      count,
      difficulty,
      focus,
      topics,
      avoid_stems: avoidStems,
    };
  }

  async function generateCbtQuestionBatch(
    input: CbtGenerateInput,
    onProgress?: (generated: number, total: number, batchQuestions?: Array<Record<string, unknown>>) => void,
  ): Promise<Array<Record<string, unknown>>> {
    // Keep batches <= 10 questions for fast low-latency responses & high reliability, running up to 2 batches concurrently
    const batchSizes: number[] = [];
    if (input.count <= 10) {
      batchSizes.push(input.count);
    } else if (input.count <= 16) {
      const first = Math.ceil(input.count / 2);
      batchSizes.push(first, input.count - first);
    } else {
      let remaining = input.count;
      while (remaining > 0) {
        const size = remaining > 10 ? 10 : remaining;
        batchSizes.push(size);
        remaining -= size;
      }
    }

    const allQuestions: Array<Record<string, unknown>> = [];
    const seenStems = new Set<string>(input.avoid_stems.map((s) => s.toLowerCase()));
    const stampBase = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    let firstError: unknown = null;

    const runSingleBatch = async (bIdx: number): Promise<void> => {
      const batchCount = batchSizes[bIdx];
      const topicSlice =
        input.topics.length > 0
          ? input.topics.slice((bIdx * 4) % input.topics.length, ((bIdx * 4) % input.topics.length) + 7)
          : [];
      const fallbackTopics = topicSlice.length > 0 ? topicSlice : input.topics.slice(0, 7);
      const topicsText =
        fallbackTopics.length > 0
          ? fallbackTopics
              .map((t) => `- [${t.topic_id}] ${t.title}${t.subtopics?.length ? ` (${t.subtopics.slice(0, 2).join(', ')})` : ''}`)
              .join('\n')
          : `General Nigerian JAMB UTME ${input.subject_name} Syllabus`;

      const avoidList = Array.from(seenStems).slice(-14);
      const englishNote =
        input.subject_id === 'english'
          ? `\nENGLISH: Mix Lexis & Structure (antonyms, synonyms, idioms, concord), Oral Forms (vowel/consonant/stress), and short comprehension/"Wounds to Wings" novel items.`
          : `\nSTEM: Include 4-function-calculator math, unit conversions, and conceptual checks. Wrap math/chem expressions in $...$.`;

      const prompt = `Generate EXACTLY ${batchCount} BRAND-NEW Nigerian JAMB UTME CBT MCQs for ${input.subject_name}.
Difficulty: ${input.difficulty === 'mixed' ? 'Mix Easy/Medium/Hard' : input.difficulty.toUpperCase()}
${input.focus ? `Focus: ${input.focus}` : ''}
Topics:
${topicsText}${englishNote}
${avoidList.length > 0 ? `\nAvoid repeating:\n- ${avoidList.join('\n- ')}` : ''}

RULES (keep output crisp & fast):
- Batch ${bIdx + 1}/${batchSizes.length} (Seed ${stampBase}_${bIdx}).
- Return ${batchCount} questions with 4 distinct options A-D, verified correct_option ("A"|"B"|"C"|"D"), 2 concise solution_steps, and 1 short common_trap sentence.`;

      const parsed = await runStructuredWithFallback<Record<string, unknown>>({
        input: prompt,
        systemInstruction:
          'You are a Nigerian JAMB UTME Chief Examiner. Output strictly valid JSON matching the schema with concise, accurate step-by-step solutions.',
        schema: CBT_QUESTION_BATCH_SCHEMA,
        flashConnectMs: 45_000,
        flashIdleMs: 18_000,
        flashTimeoutMs: 48_000,
        flashRetries: 1,
        maxRetryElapsedMs: 8_000,
        validate: (res) => {
          if (!Array.isArray(res.questions) || res.questions.length === 0) {
            throw new Error('Model returned empty CBT question batch.');
          }
        },
      });

      const rawBatch = parsed.questions as Array<Record<string, unknown>>;
      const normalizedBatch: Array<Record<string, unknown>> = [];

      for (let qIdx = 0; qIdx < rawBatch.length; qIdx++) {
        const q = rawBatch[qIdx];
        const stem = String(q.question_latex || '').trim();
        if (!stem) continue;
        const normStem = stem.slice(0, 90).toLowerCase();
        if (seenStems.has(normStem)) continue;
        seenStems.add(normStem);
        const opts = (q.options || {}) as Record<string, unknown>;
        const rawCorrect = String(q.correct_option || 'A').trim().toUpperCase();
        const correctOption = (['A', 'B', 'C', 'D'].includes(rawCorrect) ? rawCorrect : 'A') as 'A' | 'B' | 'C' | 'D';
        const diff = String(q.difficulty || (input.difficulty === 'mixed' ? 'medium' : input.difficulty)).toLowerCase();
        const matchedTopic =
          input.topics.find((t) => t.topic_id === q.topic_id) ||
          input.topics.find((t) => t.title.toLowerCase() === String(q.topic_title || '').toLowerCase()) ||
          input.topics[0];

        const item = {
          id: `q_cbt_${input.subject_id}_${stampBase}_${bIdx}_${qIdx + 1}`,
          subject_id: input.subject_id,
          topic_id: matchedTopic?.topic_id || `${input.subject_id}_gen`,
          topic_title: String(q.topic_title || matchedTopic?.title || input.focus || input.subject_name),
          difficulty: (['easy', 'medium', 'hard'].includes(diff) ? diff : 'medium') as 'easy' | 'medium' | 'hard',
          is_concept_check: false,
          question_latex: stem,
          options: {
            A: String(opts.A || ''),
            B: String(opts.B || ''),
            C: String(opts.C || ''),
            D: String(opts.D || ''),
          },
          correct_option: correctOption,
          solution_steps: Array.isArray(q.solution_steps) ? q.solution_steps.map(String) : [],
          common_trap: String(q.common_trap || ''),
        };
        allQuestions.push(item);
        normalizedBatch.push(item);
      }

      onProgress?.(Math.min(input.count, allQuestions.length), input.count, normalizedBatch);
    };

    // Run batches sequentially to avoid Free Tier concurrent-burst 503s while streaming partial batches ASAP
    for (let myIdx = 0; myIdx < batchSizes.length; myIdx += 1) {
      try {
        await runSingleBatch(myIdx);
      } catch (err) {
        if (!firstError) firstError = err;
        console.warn(`CBT batch ${myIdx + 1}/${batchSizes.length} failed:`, err instanceof Error ? err.message : err);
      }
    }

    if (allQuestions.length === 0) {
      throw firstError || new Error('Could not generate fresh CBT questions right now.');
    }

    return allQuestions.slice(0, input.count);
  }

  app.post('/api/cbt/generate', async (req: Request, res: Response) => {
    try {
      const input = validateCbtGenerateBody((req.body ?? {}) as Record<string, unknown>);
      if (!input) {
        res.status(400).json({ error: 'Invalid CBT generation request. Please select a valid JAMB subject.' });
        return;
      }
      const questions = await generateCbtQuestionBatch(input);
      res.json({ questions });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  app.post('/api/cbt/generate-stream', async (req: Request, res: Response) => {
    const input = validateCbtGenerateBody((req.body ?? {}) as Record<string, unknown>);
    if (!input) {
      res.status(400).json({ error: 'Invalid CBT generation request. Please select a valid JAMB subject.' });
      return;
    }
    const sse = initSse(res);
    try {
      const questions = await generateCbtQuestionBatch(input, (generated, total, batchQuestions) => {
        if (sse.isClosed()) return;
        sse.sendEvent('progress', { generated, total, subject_name: input.subject_name });
        if (batchQuestions && batchQuestions.length > 0) {
          sse.sendEvent('batch', { questions: batchQuestions });
        }
      });
      sse.sendEvent('complete', { questions });
      sse.close();
    } catch (error) {
      const { message } = formatReadableError(error);
      sse.sendEvent('error', { error: message });
      sse.close();
    }
  });

  // Streaming "Ask I-Teach" AI Tutor + Snap & Solve multimodal vision (TTFB ~600ms)
  app.post('/api/tutor/chat/stream', async (req: Request, res: Response) => {
    const payload = buildTutorRequestPayload((req.body ?? {}) as Record<string, unknown>);
    if (payload.error) {
      res.status(payload.error.status).json({ error: payload.error.message });
      return;
    }

    const clientKey = getClientKey(req);

    if (payload.isQuickCacheable && payload.topicId && payload.quickAction) {
      const quickKey = `quick_${payload.topicId}_${payload.quickAction}_${payload.safeMode}`;
      const cachedReply = readCache<string>(quickKey);
      if (cachedReply) {
        const sse = initSse(res);
        sse.sendEvent('delta', { delta: cachedReply });
        sse.sendEvent('done', {
          reply: cachedReply,
          cached: true,
          remaining: getRemainingQuota(clientKey),
        });
        sse.close();
        return;
      }
    }

    if (getRemainingQuota(clientKey) <= 0) {
      res.status(429).json({
        error: `You have used all ${DAILY_TUTOR_LIMIT} live AI Tutor messages for today. Your cached lessons, syllabus notes, interactive simulations, and CBT tests remain 100% unlimited—and your AI quota resets tomorrow!`,
        remaining: 0,
      });
      return;
    }

    const sse = initSse(res);
    try {
      let emitted = '';
      let streamedBuffer = '';
      try {
        emitted = await streamInteractionText({
          model: 'gemini-3.5-flash-lite',
          input: payload.inputParts,
          systemInstruction: TUTOR_SYSTEM_INSTRUCTION,
          connectTimeoutMs: 42_000,
          idleTimeoutMs: payload.hasImage ? 22_000 : 18_000,
          timeoutMs: payload.hasImage ? 54_000 : 48_000,
          retries: 1,
          onDelta: (delta) => {
            streamedBuffer += delta;
            if (!sse.isClosed()) {
              sse.sendEvent('delta', { delta });
            }
          },
        });
      } catch (primaryErr) {
        // Only fall back if little/nothing meaningful was streamed yet
        if (streamedBuffer.trim().length > 80) {
          emitted = streamedBuffer.trim();
        } else if (!isHydrogenAvailable()) {
          throw primaryErr;
        } else {
          console.warn('Tutor stream primary fell back to gemini-4-hydrogen:', primaryErr instanceof Error ? primaryErr.message : primaryErr);
          if (streamedBuffer.length > 0) {
            sse.sendEvent('reset', {});
            streamedBuffer = '';
          }
          try {
            emitted = await streamInteractionText({
              model: 'gemini-4-hydrogen',
              input: payload.inputParts,
              systemInstruction: TUTOR_SYSTEM_INSTRUCTION,
              thinkingLevel: 'low',
              connectTimeoutMs: 16_000,
              idleTimeoutMs: 16_000,
              timeoutMs: 22_000,
              retries: 0,
              onDelta: (delta) => {
                streamedBuffer += delta;
                if (!sse.isClosed()) {
                  sse.sendEvent('delta', { delta });
                }
              },
            });
          } catch (fallbackErr) {
            if ((isQuotaOrRateLimitError(fallbackErr) || isTimeoutError(fallbackErr)) && !isQuotaOrRateLimitError(primaryErr)) {
              throw primaryErr;
            }
            throw fallbackErr;
          }
        }
      }

      const quota = consumeQuota(clientKey);
      if (payload.isQuickCacheable && payload.topicId && payload.quickAction) {
        writeCache(`quick_${payload.topicId}_${payload.quickAction}_${payload.safeMode}`, emitted);
      }

      sse.sendEvent('done', {
        reply: emitted,
        cached: false,
        remaining: quota.remaining,
      });
      sse.close();
    } catch (error) {
      const { message } = formatReadableError(error);
      sse.sendEvent('error', { error: message });
      sse.close();
    }
  });

  // JSON fallback "Ask I-Teach" AI Tutor (uses streaming transport internally to avoid non-stream stalls)
  app.post('/api/tutor/chat', async (req: Request, res: Response) => {
    try {
      const payload = buildTutorRequestPayload((req.body ?? {}) as Record<string, unknown>);
      if (payload.error) {
        res.status(payload.error.status).json({ error: payload.error.message });
        return;
      }

      const clientKey = getClientKey(req);

      if (payload.isQuickCacheable && payload.topicId && payload.quickAction) {
        const quickKey = `quick_${payload.topicId}_${payload.quickAction}_${payload.safeMode}`;
        const cachedReply = readCache<string>(quickKey);
        if (cachedReply) {
          res.json({
            reply: cachedReply,
            cached: true,
            remaining: getRemainingQuota(clientKey),
          });
          return;
        }
      }

      if (getRemainingQuota(clientKey) <= 0) {
        res.status(429).json({
          error: `You have used all ${DAILY_TUTOR_LIMIT} live AI Tutor messages for today. Your cached lessons, syllabus notes, interactive simulations, and CBT tests remain 100% unlimited—and your AI quota resets tomorrow!`,
          remaining: 0,
        });
        return;
      }

      let reply: string;
      try {
        reply = await streamInteractionText({
          model: 'gemini-3.5-flash-lite',
          input: payload.inputParts,
          systemInstruction: TUTOR_SYSTEM_INSTRUCTION,
          connectTimeoutMs: 42_000,
          idleTimeoutMs: payload.hasImage ? 22_000 : 18_000,
          timeoutMs: payload.hasImage ? 54_000 : 48_000,
          retries: 1,
        });
      } catch (primaryErr) {
        if (!isHydrogenAvailable()) {
          throw primaryErr;
        }
        console.warn('Primary AI Tutor fell back:', primaryErr instanceof Error ? primaryErr.message : primaryErr);
        try {
          reply = await streamInteractionText({
            model: 'gemini-4-hydrogen',
            input: payload.inputParts,
            systemInstruction: TUTOR_SYSTEM_INSTRUCTION,
            thinkingLevel: 'low',
            connectTimeoutMs: 16_000,
            idleTimeoutMs: 16_000,
            timeoutMs: 22_000,
            retries: 0,
          });
        } catch (fallbackErr) {
          if ((isQuotaOrRateLimitError(fallbackErr) || isTimeoutError(fallbackErr)) && !isQuotaOrRateLimitError(primaryErr)) {
            throw primaryErr;
          }
          throw fallbackErr;
        }
      }

      const quota = consumeQuota(clientKey);
      if (payload.isQuickCacheable && payload.topicId && payload.quickAction) {
        writeCache(`quick_${payload.topicId}_${payload.quickAction}_${payload.safeMode}`, reply);
      }

      res.json({
        reply,
        cached: false,
        remaining: quota.remaining,
      });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  const generateMistakeDiagnosis = async (body: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const { missed_items, subject_summary } = body ?? {};
    if (!Array.isArray(missed_items) || missed_items.length === 0) {
      throw Object.assign(new Error('No missed questions provided.'), { statusCode: 400 });
    }

    const trimmed = missed_items.slice(0, 15).map((item: Record<string, unknown>) => ({
      subject: String(item.subject_id || ''),
      topic: String(item.topic_title || item.topic_id || ''),
      question: String(item.question_latex || '').slice(0, 300),
      student_chose: String(item.selected_option || 'Unanswered'),
      correct_answer: String(item.correct_option || ''),
      trap_note: String(item.common_trap || '').slice(0, 200),
    }));

    const prompt = `Subject breakdown: ${JSON.stringify(subject_summary || [])}
Missed Questions JSON:
${JSON.stringify(trimmed, null, 2)}

Analyze the student's mistakes and return a concise, encouraging diagnosis.`;

    const diagnosisSchema = {
      type: 'object',
      properties: {
        headline_feedback: { type: 'string' },
        mistake_patterns: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              pattern_title: { type: 'string' },
              explanation: { type: 'string' },
              quick_fix_rule: { type: 'string' },
            },
            required: ['pattern_title', 'explanation', 'quick_fix_rule'],
          },
        },
        priority_topics: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              subject_id: { type: 'string' },
              topic_title: { type: 'string' },
              action_tip: { type: 'string' },
            },
            required: ['subject_id', 'topic_title', 'action_tip'],
          },
        },
      },
      required: ['headline_feedback', 'mistake_patterns', 'priority_topics'],
    };

    const systemInstr = `You are an academic diagnostic coach for Nigerian JAMB UTME Science students.
Output strictly valid JSON analyzing ONLY the missed questions.
Keep language encouraging, direct, and actionable with explicit formulas/SI units where helpful.`;

    return runStructuredWithFallback<Record<string, unknown>>({
      input: prompt,
      systemInstruction: systemInstr,
      schema: diagnosisSchema,
      flashConnectMs: 45_000,
      flashIdleMs: 18_000,
      flashTimeoutMs: 52_000,
      validate: (parsed) => {
        if (!parsed.headline_feedback || !Array.isArray(parsed.mistake_patterns)) {
          throw new Error('Incomplete Mistake Doctor response.');
        }
      },
    });
  };

  // Post-Test "AI Mistake Doctor" (JSON & SSE heartbeat variant)
  app.post('/api/mistake-doctor', async (req: Request, res: Response) => {
    try {
      const diagnosis = await generateMistakeDiagnosis((req.body ?? {}) as Record<string, unknown>);
      res.json({ diagnosis });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  app.post('/api/mistake-doctor/stream', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (!Array.isArray(body.missed_items) || body.missed_items.length === 0) {
      res.status(400).json({ error: 'No missed questions provided.' });
      return;
    }
    const sse = initSse(res);
    try {
      const diagnosis = await generateMistakeDiagnosis(body);
      sse.sendEvent('complete', { diagnosis });
      sse.close();
    } catch (error) {
      const { message } = formatReadableError(error);
      sse.sendEvent('error', { error: message });
      sse.close();
    }
  });

  const generateStudyTimetable = async (body: Record<string, unknown>): Promise<Record<string, unknown>> => {
    const { track_label, subjects, target_exam_date, daily_hours, weak_subjects } = body ?? {};
    if (!Array.isArray(subjects) || subjects.length === 0) {
      throw Object.assign(new Error('Subjects list is required.'), { statusCode: 400 });
    }

    const safeHours = Math.min(10, Math.max(1, Number(daily_hours || 2)));
    const prompt = `Create a practical 4-week Nigerian JAMB UTME study timetable for a student aiming for ${String(track_label || 'Science')}.
- 4 JAMB Subjects: ${subjects.join(', ')}
- Target Exam Date: ${String(target_exam_date || 'Upcoming JAMB UTME')}
- Available Study Hours/Day: ${safeHours} hours
- Weakest Subjects/Areas needing extra focus: ${Array.isArray(weak_subjects) && weak_subjects.length > 0 ? weak_subjects.join(', ') : 'Balanced across all 4 subjects'}

Include realistic daily study blocks (Mon-Sat, with Sunday reserved for Timed Mock Review & Rest), mixing active topic learning + CBT drills.`;

    const timetableSchema = {
      type: 'object',
      properties: {
        summary: { type: 'string' },
        daily_hours: { type: 'number' },
        weeks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              week_number: { type: 'integer' },
              focus_theme: { type: 'string' },
              daily_plan: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    day: { type: 'string' },
                    subject: { type: 'string' },
                    topic: { type: 'string' },
                    activity: { type: 'string' },
                    minutes: { type: 'integer' },
                  },
                  required: ['day', 'subject', 'topic', 'activity', 'minutes'],
                },
              },
            },
            required: ['week_number', 'focus_theme', 'daily_plan'],
          },
        },
      },
      required: ['summary', 'daily_hours', 'weeks'],
    };

    return runStructuredWithFallback<Record<string, unknown>>({
      input: prompt,
      systemInstruction:
        'You are a pragmatic Nigerian JAMB study planner. Build an achievable, balanced 4-week Science study plan in strict JSON.',
      schema: timetableSchema,
      flashConnectMs: 45_000,
      flashIdleMs: 18_000,
      flashTimeoutMs: 52_000,
      validate: (parsed) => {
        if (!Array.isArray(parsed.weeks) || parsed.weeks.length === 0) {
          throw new Error('Incomplete Study Timetable response.');
        }
      },
    });
  };

  // "AI Study Timetable Generator" (JSON & SSE heartbeat variant)
  app.post('/api/timetable', async (req: Request, res: Response) => {
    try {
      const timetable = await generateStudyTimetable((req.body ?? {}) as Record<string, unknown>);
      res.json({ timetable });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  app.post('/api/timetable/stream', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    if (!Array.isArray(body.subjects) || body.subjects.length === 0) {
      res.status(400).json({ error: 'Subjects list is required.' });
      return;
    }
    const sse = initSse(res);
    try {
      const timetable = await generateStudyTimetable(body);
      sse.sendEvent('complete', { timetable });
      sse.close();
    } catch (error) {
      const { message } = formatReadableError(error);
      sse.sendEvent('error', { error: message });
      sse.close();
    }
  });

  // On-Demand Use of English Studio AI Generator (Comprehension, 10-Gap Cloze, Wounds to Wings Novel Quiz)
  app.post('/api/english/generate', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const type = String(body.type || 'comprehension').toLowerCase();
      const focus = String(body.focus || '').trim().slice(0, 140);
      const variation = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

      if (!['comprehension', 'cloze', 'novel'].includes(type)) {
        res.status(400).json({ error: 'Invalid English generator type.' });
        return;
      }

      if (type === 'comprehension') {
        const schema = {
          type: 'object',
          properties: {
            title: { type: 'string' },
            discourseType: { type: 'string' },
            paragraphs: { type: 'array', items: { type: 'string' } },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  question: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctIndex: { type: 'integer' },
                  evidenceParagraph: { type: 'integer' },
                  explanation: { type: 'string' },
                },
                required: ['question', 'options', 'correctIndex', 'evidenceParagraph', 'explanation'],
              },
            },
          },
          required: ['title', 'discourseType', 'paragraphs', 'questions'],
        };

        const prompt = `Create 1 brand-new Nigerian JAMB UTME Use of English Comprehension passage with EXACTLY 3 well-structured paragraphs (~200-230 words total) and EXACTLY 5 multiple-choice questions.
Topic/Focus: ${focus || 'Contemporary Nigerian society, technology, education, public health, or environmental resilience (fresh theme)'}
Variation seed: ${variation}

Question mix (5 questions):
1. Main idea / central argument
2. Writer's attitude or tone
3. Vocabulary in context
4. Grammatical name and function of a quoted clause/phrase from one paragraph
5. Specific factual inference from the text
Each question must have 4 options, 0-based correctIndex (0-3), 0-based evidenceParagraph (0-2), and a concise explanation.`;

        const parsed = await runStructuredWithFallback<Record<string, unknown>>({
          input: prompt,
          systemInstruction:
            'You are a JAMB Use of English chief examiner. Output strictly valid JSON matching the schema with Standard British English spelling.',
          schema,
        });

        const paragraphs = Array.isArray(parsed.paragraphs) ? parsed.paragraphs.map(String).filter(Boolean).slice(0, 4) : [];
        const rawQs = Array.isArray(parsed.questions) ? (parsed.questions as Array<Record<string, unknown>>) : [];
        if (paragraphs.length < 2 || rawQs.length < 3) {
          throw new Error('Incomplete comprehension passage generated. Please try again.');
        }

        const stamp = Date.now().toString(36);
        const wordCount = paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
        const passage = {
          id: `comp_ai_${stamp}`,
          title: String(parsed.title || 'AI JAMB Comprehension Passage').slice(0, 100),
          discourseType: String(parsed.discourseType || 'Exposition / JAMB AI').slice(0, 60),
          wordCountLabel: `~${wordCount} words · ${rawQs.slice(0, 5).length} AI Questions`,
          paragraphs,
          questions: rawQs.slice(0, 5).map((q, idx) => {
            const opts = Array.isArray(q.options) ? q.options.map(String) : ['Option A', 'Option B', 'Option C', 'Option D'];
            while (opts.length < 4) opts.push('None of the above');
            const cIdx = Math.min(3, Math.max(0, Math.trunc(Number(q.correctIndex) || 0)));
            const eIdx = Math.min(paragraphs.length - 1, Math.max(0, Math.trunc(Number(q.evidenceParagraph) || 0)));
            return {
              id: `c_ai_${stamp}_${idx + 1}`,
              question: String(q.question || ''),
              options: [opts[0], opts[1], opts[2], opts[3]] as [string, string, string, string],
              correctIndex: cIdx,
              evidenceParagraph: eIdx,
              explanation: String(q.explanation || ''),
            };
          }),
        };
        res.json({ passage });
        return;
      }

      if (type === 'cloze') {
        const schema = {
          type: 'object',
          properties: {
            title: { type: 'string' },
            register: { type: 'string' },
            templateText: { type: 'string' },
            gaps: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  gapNumber: { type: 'integer' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctIndex: { type: 'integer' },
                  explanation: { type: 'string' },
                },
                required: ['gapNumber', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['title', 'register', 'templateText', 'gaps'],
        };

        const prompt = `Create 1 brand-new Nigerian JAMB UTME 10-gap Cloze Passage testing specialized register and collocations.
Domain/Register Focus: ${focus || 'Engineering, Law/Judiciary, Banking/Commerce, Ecology, Media/Journalism, or Information Technology'}
Variation seed: ${variation}

STRICT RULES:
- templateText must be a coherent 150-190 word passage containing EXACT placeholders {{1}}, {{2}}, {{3}}, {{4}}, {{5}}, {{6}}, {{7}}, {{8}}, {{9}}, {{10}} in ascending order.
- gaps must contain EXACTLY 10 objects for gapNumber 1 through 10.
- Each gap must have 4 plausible single-word or short-phrase options (same part of speech), 0-based correctIndex (0-3), and a crisp explanation.`;

        const parsed = await runStructuredWithFallback<Record<string, unknown>>({
          input: prompt,
          systemInstruction:
            'You are a JAMB Use of English Cloze specialist. Output strictly valid JSON with exact {{1}}..{{10}} tokens and Standard British English.',
          schema,
        });

        const templateText = String(parsed.templateText || '');
        const rawGaps = Array.isArray(parsed.gaps) ? (parsed.gaps as Array<Record<string, unknown>>) : [];
        if (!templateText.includes('{{1}}') || rawGaps.length < 10) {
          throw new Error('Generated Cloze passage did not include all 10 numbered gaps. Please try again.');
        }

        const stamp = Date.now().toString(36);
        const cloze = {
          id: `cloze_ai_${stamp}`,
          title: String(parsed.title || 'AI Register Cloze Drill').slice(0, 90),
          register: `${String(parsed.register || 'Academic Register').slice(0, 50)} (10 AI Gaps)`,
          templateText,
          gaps: Array.from({ length: 10 }, (_, idx) => {
            const targetNum = idx + 1;
            const g = rawGaps.find((item) => Number(item.gapNumber) === targetNum) || rawGaps[idx] || {};
            const opts = Array.isArray(g.options) ? g.options.map(String) : ['option', 'choice', 'term', 'word'];
            while (opts.length < 4) opts.push('term');
            const cIdx = Math.min(3, Math.max(0, Math.trunc(Number(g.correctIndex) || 0)));
            return {
              gapNumber: targetNum,
              options: [opts[0], opts[1], opts[2], opts[3]] as [string, string, string, string],
              correctIndex: cIdx,
              explanation: String(g.explanation || ''),
            };
          }),
        };
        res.json({ cloze });
        return;
      }

      // Novel: Wounds to Wings by Samuel Adekoya
      const novelSchema = {
        type: 'object',
        properties: {
          questions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                question: { type: 'string' },
                options: { type: 'array', items: { type: 'string' } },
                correctIndex: { type: 'integer' },
                explanation: { type: 'string' },
              },
              required: ['question', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
        required: ['questions'],
      };

      const novelPrompt = `Create 5 brand-new JAMB UTME multiple-choice questions on the official JAMB novel:
"Wounds to Wings: A Journey of Reclamation and Rise" by Samuel Adekoya.

CANONICAL FACTS TO RESPECT (NEVER INVENT OR CONFUSE WITH OLD NOVELS):
- Protagonist & first-person narrator: Ade Deji (aspiring ophthalmologist / eye surgeon, excels in WAEC).
- Father: Mr. Mike (company secretary, tells the parable of Agbara vs Ara during a zoo trip in Ch. 1 "Reality Check", dies suddenly of asphyxia from laryngospasm in Ch. 2).
- Uncle Deji (battles addiction) & Mrs. Deji (drinks trader, exploits Ade's earnings, forces him to hawk, later loses her sight; Ade performs eye surgery to restore her sight and forgives her).
- Cousins: Simi / Similoluwa (empathetic, brings Ade books, links him to her counsellor) and David (malicious, frames Ade by calling a suspicious powder "cocaine").
- Mentor: Mr. Fredrick Induibuisi (Simi's school counsellor, teaches SMART goals, gives Ade a Nokia phone).
- Benefactor / Adoptive Mother: Mrs. Bunmi Akintunde (falsely accused of poisoning business partner Clara; cleared by audio Ade recorded on his Nokia phone; adopts Ade and funds medical school).
- Other key characters: Jerry (childhood friend who chooses crime and is crippled by bullet wounds in a high-risk prison wing) and Mr. Nagoma Maikasua (Mrs. Bunmi's supportive driver/gateman).
Focus angle: ${focus || 'Character motives, plot turning points, literary devices, and moral contrasts'}
Variation seed: ${variation}

Return EXACTLY 5 questions, 4 options each, 0-based correctIndex (0-3), and concise explanation.`;

      const parsed = await runStructuredWithFallback<Record<string, unknown>>({
        input: novelPrompt,
        systemInstruction:
          'You are a JAMB English Literature examiner specializing in Samuel Adekoya’s "Wounds to Wings". Output strictly valid JSON.',
        schema: novelSchema,
      });

      const rawQs = Array.isArray(parsed.questions) ? (parsed.questions as Array<Record<string, unknown>>) : [];
      if (rawQs.length === 0) {
        throw new Error('Could not generate novel questions right now.');
      }

      const stamp = Date.now().toString(36);
      const questions = rawQs.slice(0, 5).map((q, idx) => {
        const opts = Array.isArray(q.options) ? q.options.map(String) : ['A', 'B', 'C', 'D'];
        while (opts.length < 4) opts.push('None');
        const cIdx = Math.min(3, Math.max(0, Math.trunc(Number(q.correctIndex) || 0)));
        return {
          id: `nov_ai_${stamp}_${idx + 1}`,
          question: String(q.question || ''),
          options: [opts[0], opts[1], opts[2], opts[3]] as [string, string, string, string],
          correctIndex: cIdx,
          explanation: String(q.explanation || ''),
        };
      });

      res.json({ questions });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  // On-Demand Oral English Drill Generator (Sound Match, Word Stress, Emphatic Stress)
  app.post('/api/oral/generate', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const type = String(body.type || 'sound').toLowerCase();
      const focus = String(body.focus || '').trim().slice(0, 120);
      const variation = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

      if (!['sound', 'stress', 'emphatic'].includes(type)) {
        res.status(400).json({ error: 'Invalid oral drill type.' });
        return;
      }

      if (type === 'sound') {
        const schema = {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  promptWord: { type: 'string' },
                  underlinedPart: { type: 'string' },
                  ipa: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctIndex: { type: 'integer' },
                  explanation: { type: 'string' },
                },
                required: ['promptWord', 'underlinedPart', 'ipa', 'options', 'correctIndex', 'explanation'],
              },
            },
          },
          required: ['items'],
        };

        const prompt = `Create 5 brand-new Nigerian JAMB UTME Oral English "Same Sound" (vowel/consonant/-ed/-s ending) questions using Standard British English (RP).
Focus: ${focus || 'Classic JAMB phonetic traps: vowel digraphs (ea, oo, ou), consonant digraphs (ch, th, s/z), and -ed / -s endings'}
Variation seed: ${variation}

CRITICAL RULES:
- Each item tests a promptWord whose underlinedPart is 1-3 letters that ACTUALLY PRONOUNCE the target phoneme ipa (avoid silent letters).
- All 4 strings in options MUST be 4 DIFFERENT real English words (no duplicates, and NEVER include promptWord itself in options).
- Exactly ONE option contains the exact same phoneme ipa as the underlinedPart of promptWord.
- Write a crisp, direct 1-sentence explanation in final polished prose (never write self-correction remarks).`;

        const parsed = await runStructuredWithFallback<Record<string, unknown>>({
          input: prompt,
          systemInstruction:
            'You are a JAMB Oral English phonetics expert (Standard British English RP). Output strictly valid JSON with polished final explanations.',
          schema,
        });

        const rawItems = Array.isArray(parsed.items) ? (parsed.items as Array<Record<string, unknown>>) : [];
        if (rawItems.length === 0) throw new Error('No Oral sound items generated.');
        const stamp = Date.now().toString(36);
        const items = rawItems
          .slice(0, 6)
          .map((q, idx) => {
            const promptWord = String(q.promptWord || '').trim();
            const opts = Array.isArray(q.options) ? q.options.map((o) => String(o).trim()).filter(Boolean) : [];
            const uniqueOpts = Array.from(new Set(opts));
            const cIdx = Math.min(3, Math.max(0, Math.trunc(Number(q.correctIndex) || 0)));
            return {
              id: `oq_ai_${stamp}_${idx + 1}`,
              promptWord,
              underlinedPart: String(q.underlinedPart || '').trim(),
              ipa: String(q.ipa || '').trim(),
              options: uniqueOpts.slice(0, 4),
              correctIndex: cIdx,
              explanation: String(q.explanation || '').trim(),
              valid:
                promptWord.length > 0 &&
                uniqueOpts.length >= 4 &&
                !uniqueOpts.slice(0, 4).some((o) => o.toLowerCase() === promptWord.toLowerCase()) &&
                !/^(wait|let's|hmm)\b/i.test(String(q.explanation || '').trim()),
            };
          })
          .filter((item) => item.valid)
          .map(({ valid: _valid, ...rest }) => rest);
        if (items.length === 0) throw new Error('Generated Oral sound items failed quality check. Please try again.');
        res.json({ items });
        return;
      }

      if (type === 'stress') {
        const schema = {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  word: { type: 'string' },
                  partOfSpeech: { type: 'string' },
                  syllables: { type: 'array', items: { type: 'string' } },
                  stressedIndex: { type: 'integer' },
                  ruleHint: { type: 'string' },
                },
                required: ['word', 'partOfSpeech', 'syllables', 'stressedIndex', 'ruleHint'],
              },
            },
          },
          required: ['items'],
        };

        const prompt = `Create 6 brand-new Nigerian JAMB Oral English Word Stress syllable drill items (RP / Standard British English).
Focus: ${focus || 'Two-syllable noun/verb pairs plus -tion/-ic/-ity/-ate/-ee/-graphy suffixes'}
Variation seed: ${variation}

Each item has syllables array (at least 2 syllables, with stressed syllable in UPPERCASE for clarity), 0-based stressedIndex, partOfSpeech label, and a concise ruleHint.`;

        const parsed = await runStructuredWithFallback<Record<string, unknown>>({
          input: prompt,
          systemInstruction:
            'You are a JAMB Oral English word-stress specialist (Standard British English). Output strictly valid JSON.',
          schema,
        });

        const rawItems = Array.isArray(parsed.items) ? (parsed.items as Array<Record<string, unknown>>) : [];
        if (rawItems.length === 0) throw new Error('No Word Stress items generated.');
        const stamp = Date.now().toString(36);
        const items = rawItems.slice(0, 6).map((w, idx) => {
          const syls = Array.isArray(w.syllables) ? w.syllables.map(String).filter(Boolean) : ['SYL', 'la', 'ble'];
          const sIdx = Math.min(Math.max(0, syls.length - 1), Math.max(0, Math.trunc(Number(w.stressedIndex) || 0)));
          return {
            id: `sw_ai_${stamp}_${idx + 1}`,
            word: String(w.word || ''),
            partOfSpeech: String(w.partOfSpeech || 'JAMB Stress Rule'),
            syllables: syls,
            stressedIndex: sIdx,
            ruleHint: String(w.ruleHint || ''),
          };
        });
        res.json({ items });
        return;
      }

      // Emphatic stress
      const schema = {
        type: 'object',
        properties: {
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                sentenceBefore: { type: 'string' },
                stressedWord: { type: 'string' },
                sentenceAfter: { type: 'string' },
                options: { type: 'array', items: { type: 'string' } },
                correctIndex: { type: 'integer' },
                explanation: { type: 'string' },
              },
              required: ['sentenceBefore', 'stressedWord', 'sentenceAfter', 'options', 'correctIndex', 'explanation'],
            },
          },
        },
        required: ['items'],
      };

      const prompt = `Create 5 brand-new Nigerian JAMB UTME Emphatic Stress questions.
Focus: ${focus || 'Everyday Nigerian academic, science, or civic sentences with a single stressed contrastive word'}
Variation seed: ${variation}

RULES:
- sentenceBefore + stressedWord + sentenceAfter must form a clean natural English sentence, with stressedWord in ALL CAPS.
- Include 4 question options ("Did...? / Does...? / Was...?"). ONLY ONE option contradicts the stressedWord while keeping every other word in the sentence identical.`;

      const parsed = await runStructuredWithFallback<Record<string, unknown>>({
        input: prompt,
        systemInstruction: 'You are a JAMB Oral English examiner. Output strictly valid JSON.',
        schema,
      });

      const rawItems = Array.isArray(parsed.items) ? (parsed.items as Array<Record<string, unknown>>) : [];
      if (rawItems.length === 0) throw new Error('No Emphatic Stress questions generated.');
      const stamp = Date.now().toString(36);
      const items = rawItems.slice(0, 6).map((em, idx) => {
        const opts = Array.isArray(em.options) ? em.options.map(String) : ['A', 'B', 'C', 'D'];
        while (opts.length < 4) opts.push('Did something else happen?');
        return {
          id: `em_ai_${stamp}_${idx + 1}`,
          sentenceBefore: String(em.sentenceBefore || ''),
          stressedWord: String(em.stressedWord || 'WORD').toUpperCase(),
          sentenceAfter: String(em.sentenceAfter || '.'),
          options: opts.slice(0, 4),
          correctIndex: Math.min(3, Math.max(0, Math.trunc(Number(em.correctIndex) || 0))),
          explanation: String(em.explanation || ''),
        };
      });
      res.json({ items });
    } catch (error) {
      handleApiError(res, error);
    }
  });

  // Guarantee /api/* ALWAYS returns JSON on middleware/body errors (never Express HTML)
  app.use('/api', (err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (!err) {
      next();
      return;
    }
    const e = err as { type?: string; status?: number; message?: string };
    if (e.type === 'entity.too.large' || e.status === 413) {
      res.status(413).json({ error: 'Uploaded photo is too large. Please choose a clearer photo under 5MB.' });
      return;
    }
    if (e.type === 'entity.parse.failed' || (err instanceof SyntaxError && e.status === 400)) {
      res.status(400).json({ error: 'Invalid JSON request sent to server.' });
      return;
    }
    handleApiError(res, err);
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      plugins: [
        {
          name: 'disable-hmr-websocket',
          enforce: 'post',
          transform(code, id) {
            if (id.includes('vite/dist/client/client.mjs') || id.endsWith('/@vite/client')) {
              return code
                .replace(
                  'transport.connect(createHMRHandler(handleMessage));',
                  '/* HMR WebSocket disabled */',
                )
                .replace(
                  'else throw new SendBeforeConnectError("send was called before connect");',
                  'else return;',
                )
                .replace(
                  'else throw new SendBeforeConnectError("invoke was called before connect");',
                  'else return;',
                );
            }
          },
        },
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const assetsDir = path.join(distDir, 'assets');
    // Hashed build assets can be cached aggressively; never fall back missing JS/CSS chunks to index.html
    app.use('/assets', express.static(assetsDir, { maxAge: '7d', immutable: true }));
    app.get('/assets/*', (_req: Request, res: Response) => {
      res.status(404).send('Asset not found');
    });

    // Never cache entry HTML, service worker, or manifest so updates deploy immediately
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('.html') ||
            filePath.endsWith('sw.js') ||
            filePath.includes('workbox-') ||
            filePath.endsWith('manifest.webmanifest') ||
            filePath.endsWith('version.json')
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          }
        },
      }),
    );

    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`I-Teach server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp();

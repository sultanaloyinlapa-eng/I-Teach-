import React, { useEffect, useRef, useState } from 'react';
import { Bot, Camera, RotateCcw, Send, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import type { TutorMessage, TutorMode } from '../types';
import { MathText } from './MathText';
import { postJson, postSse } from '../utils/api';

interface AITutorDrawerProps {
  open: boolean;
  onClose: () => void;
  clientId: string;
  subjectName: string;
  topicId?: string;
  topicTitle?: string;
  contextSnippet?: string;
  initialPrompt?: string;
  requestId?: number;
}

const MODE_OPTIONS: Array<{ id: TutorMode; label: string; hint: string }> = [
  { id: 'beginner', label: 'Beginner', hint: 'Super simple English & everyday Nigerian analogies' },
  { id: 'coach', label: 'Coach Me', hint: 'Guides you one step at a time without spoiling the answer' },
  { id: 'speed', label: 'Speed Trick', hint: 'Fast 40-second CBT shortcuts & basic calculator tips' },
];

const QUICK_BUTTONS: Array<{ key: string; label: string; prompt: string }> = [
  { key: 'explain_simpler', label: 'Explain simpler', prompt: 'Explain this concept in super simple plain English from scratch.' },
  { key: 'nigerian_analogy', label: 'Nigerian analogy', prompt: 'Give me an everyday relatable Nigerian analogy to remember this concept easily.' },
  { key: 'jamb_trap', label: 'Common JAMB trap', prompt: 'What are the most common traps or trick options JAMB sets on this topic?' },
];

function speakText(text: string, stop: boolean, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  if (stop) return;
  const clean = text.replace(/\$+/g, '').replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\[a-zA-Z]+/g, ' ').replace(/\*\*/g, '');
  const utt = new SpeechSynthesisUtterance(clean);
  utt.rate = 0.96;
  if (onEnd) {
    utt.onend = onEnd;
    utt.onerror = onEnd;
  }
  window.speechSynthesis.speak(utt);
}

export const AITutorDrawer: React.FC<AITutorDrawerProps> = ({
  open,
  onClose,
  clientId,
  subjectName,
  topicId,
  topicTitle,
  contextSnippet,
  initialPrompt,
  requestId = 0,
}) => {
  const [mode, setMode] = useState<TutorMode>('beginner');
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [quotaRemaining, setQuotaRemaining] = useState<number>(50);
  const [quotaLimit, setQuotaLimit] = useState<number>(50);
  const [pendingImage, setPendingImage] = useState<{ base64: string; mimeType: string; preview: string } | null>(null);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastHandledRequestIdRef = useRef<number>(0);
  const activeStreamAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      speakText('', true);
      activeStreamAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!open) {
      speakText('', true);
      setSpeakingMsgId(null);
      return;
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    fetch('/api/tutor/quota', { headers: { 'x-client-id': clientId } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        if (typeof d.remaining === 'number') setQuotaRemaining(d.remaining);
        if (typeof d.limit === 'number') setQuotaLimit(d.limit);
      })
      .catch(() => {});
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, clientId, onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const sendMessage = async (
    textToSend: string,
    quickAction?: string,
    overrideImage?: { base64: string; mimeType: string; preview: string } | null,
  ) => {
    const trimmed = textToSend.trim();
    const imageToUpload = overrideImage !== undefined ? overrideImage : pendingImage;
    if (!trimmed && !imageToUpload) return;
    if (sending) return;

    const userMsg: TutorMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed || 'Please solve the science problem in this photo step-by-step.',
      image_preview: imageToUpload?.preview,
      mode,
    };

    const cleanHistory = messages
      .filter((m) => !m.isError && !m.streaming)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (overrideImage === undefined) {
      setInput('');
      setPendingImage(null);
    }
    setSending(true);

    const requestPayload = {
      message: userMsg.text,
      mode,
      subject_name: subjectName,
      topic_id: topicId,
      topic_title: topicTitle,
      quick_action: quickAction,
      context_snippet: contextSnippet,
      image_base64: imageToUpload?.base64,
      image_mime_type: imageToUpload?.mimeType,
      history: cleanHistory,
    };

    const assistantId = `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    let streamedText = '';
    let gotAnyDelta = false;
    let completed = false;
    const abortController = new AbortController();
    activeStreamAbortRef.current = abortController;

    const upsertStreamingBubble = (nextText: string, isFinal: boolean, isCached?: boolean) => {
      setMessages((prev) => {
        const exists = prev.some((m) => m.id === assistantId);
        if (!exists) {
          return [
            ...prev,
            {
              id: assistantId,
              role: 'assistant',
              text: nextText,
              mode,
              streaming: !isFinal,
              cached: Boolean(isCached),
            },
          ];
        }
        return prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                text: nextText,
                streaming: !isFinal,
                ...(isCached !== undefined ? { cached: Boolean(isCached) } : {}),
              }
            : m,
        );
      });
    };

    try {
      await postSse<{ reply: string; cached?: boolean; remaining?: number }>(
        '/api/tutor/chat/stream',
        requestPayload,
        {
          onEvent: (eventName, data) => {
            if (eventName === 'reset') {
              streamedText = '';
              return;
            }
            if (eventName === 'delta' && typeof data.delta === 'string' && data.delta) {
              gotAnyDelta = true;
              streamedText += data.delta;
              upsertStreamingBubble(streamedText, false);
              return;
            }
            if (eventName === 'done') {
              completed = true;
              const finalText = typeof data.reply === 'string' && data.reply.trim() ? data.reply : streamedText;
              if (typeof data.remaining === 'number') {
                setQuotaRemaining(data.remaining);
              }
              upsertStreamingBubble(finalText, true, Boolean(data.cached));
            }
          },
          onJsonFallback: (data) => {
            completed = true;
            if (typeof data.remaining === 'number') {
              setQuotaRemaining(data.remaining);
            }
            upsertStreamingBubble(data.reply, true, Boolean(data.cached));
          },
        },
        {
          headers: { 'x-client-id': clientId },
          inactivityTimeoutMs: imageToUpload ? 40_000 : 32_000,
          signal: abortController.signal,
        },
      );

      if (!completed && streamedText.trim()) {
        upsertStreamingBubble(streamedText.trim(), true, false);
      } else if (!completed && !streamedText.trim()) {
        throw new Error('Stream ended before receiving a reply.');
      }
    } catch (streamErr) {
      if (abortController.signal.aborted) {
        return;
      }
      const streamMsg = streamErr instanceof Error ? streamErr.message : 'Something went wrong.';
      const isNonRetryable =
        (streamMsg.includes('used all') && streamMsg.includes('today')) ||
        streamMsg.includes('too large') ||
        streamMsg.includes('API key');

      // If no text arrived yet and error may be transport/proxy related, fall back seamlessly to JSON endpoint
      if (!gotAnyDelta && !isNonRetryable) {
        try {
          const data = await postJson<{ reply: string; cached?: boolean; remaining?: number }>(
            '/api/tutor/chat',
            requestPayload,
            {
              headers: { 'x-client-id': clientId },
              timeoutMs: imageToUpload ? 95_000 : 85_000,
            },
          );
          if (typeof data.remaining === 'number') {
            setQuotaRemaining(data.remaining);
          }
          upsertStreamingBubble(data.reply, true, Boolean(data.cached));
          return;
        } catch (fallbackErr) {
          const fallbackMsg = fallbackErr instanceof Error ? fallbackErr.message : streamMsg;
          if (fallbackMsg.includes('used all') && fallbackMsg.includes('today')) {
            setQuotaRemaining(0);
          }
          setMessages((prev) => [
            ...prev.filter((m) => m.id !== assistantId),
            {
              id: `err_${Date.now()}`,
              role: 'assistant',
              text: fallbackMsg,
              isError: true,
              retryText: userMsg.text,
              retryQuickAction: quickAction,
              retryImage: imageToUpload || undefined,
            },
          ]);
          return;
        }
      }

      if (streamMsg.includes('used all') && streamMsg.includes('today')) {
        setQuotaRemaining(0);
      }
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== assistantId || streamedText.trim().length > 0),
        {
          id: `err_${Date.now()}`,
          role: 'assistant',
          text: streamMsg,
          isError: true,
          retryText: userMsg.text,
          retryQuickAction: quickAction,
          retryImage: imageToUpload || undefined,
        },
      ]);
    } finally {
      if (activeStreamAbortRef.current === abortController) {
        activeStreamAbortRef.current = null;
      }
      setSending(false);
    }
  };

  useEffect(() => {
    if (open && initialPrompt && requestId > 0 && requestId !== lastHandledRequestIdRef.current) {
      lastHandledRequestIdRef.current = requestId;
      void sendMessage(initialPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialPrompt, requestId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageProcessing(true);
    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      // Downscale Snap & Solve photos client-side to <= 1280px JPEG for fast mobile uploads
      const img = new Image();
      img.onload = () => {
        const maxSide = 1280;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          setPendingImage({
            base64: compressed,
            mimeType: 'image/jpeg',
            preview: compressed,
          });
        } else {
          setPendingImage({
            base64: rawDataUrl,
            mimeType: file.type || 'image/jpeg',
            preview: rawDataUrl,
          });
        }
        setImageProcessing(false);
      };
      img.onerror = () => {
        setPendingImage({
          base64: rawDataUrl,
          mimeType: file.type || 'image/jpeg',
          preview: rawDataUrl,
        });
        setImageProcessing(false);
      };
      img.src = rawDataUrl;
    };
    reader.onerror = () => {
      setImageProcessing(false);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-label="Ask I-Teach AI Science Tutor"
        className="w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-indigo-950 text-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-emerald-400 shrink-0" />
              <h2 className="text-sm font-bold truncate">Ask I-Teach AI Tutor</h2>
            </div>
            <p className="text-[11px] text-indigo-200 truncate">
              {topicTitle ? `${subjectName} · ${topicTitle}` : subjectName}
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums">{quotaRemaining}/{quotaLimit} live asks today</span>
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  activeStreamAbortRef.current?.abort();
                  activeStreamAbortRef.current = null;
                  setSending(false);
                  speakText('', true);
                  setSpeakingMsgId(null);
                  setMessages([]);
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-indigo-200 hover:bg-white/10 hover:text-white"
                title="Start a new conversation"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-indigo-200 hover:bg-white/10 hover:text-white"
              aria-label="Close AI Tutor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 3 Teaching Mode Toggles */}
        <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 p-1">
            {MODE_OPTIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                  mode === m.id
                    ? 'bg-white dark:bg-slate-900 text-indigo-950 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {MODE_OPTIONS.find((m) => m.id === mode)?.hint}
          </p>
        </div>

        {/* Conversation Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-2">
              <p className="font-semibold text-slate-900 dark:text-white">How can I help you understand this today?</p>
              <p>
                Tap a quick button below, type any Physics/Chemistry/Biology/Maths question, or tap the <strong>camera button</strong> to snap a handwritten calculation!
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs md:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-950 dark:bg-emerald-700 text-white'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200'
                }`}
              >
                {msg.image_preview && (
                  <img
                    src={msg.image_preview}
                    alt="Uploaded science problem"
                    className="mb-2 max-h-40 rounded-lg object-contain border border-white/20"
                  />
                )}
                <MathText text={msg.text} />
                {msg.streaming && (
                  <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-emerald-500 animate-pulse rounded-xs" />
                )}
                {msg.role === 'assistant' && msg.isError && msg.retryText && (
                  <div className="mt-2 pt-1.5 border-t border-rose-200/70 dark:border-rose-900/60 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => void sendMessage(msg.retryText!, msg.retryQuickAction, msg.retryImage ?? null)}
                      className="inline-flex items-center gap-1 rounded-md bg-rose-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-800 disabled:opacity-40"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Retry Question
                    </button>
                  </div>
                )}
                {msg.role === 'assistant' && !msg.isError && !msg.streaming && (
                  <div className="mt-2 pt-1.5 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>{msg.cached ? 'Instant cached explanation' : 'I-Teach AI'}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (speakingMsgId === msg.id) {
                          speakText('', true);
                          setSpeakingMsgId(null);
                        } else {
                          setSpeakingMsgId(msg.id);
                          speakText(msg.text, false, () => {
                            setSpeakingMsgId((cur) => (cur === msg.id ? null : cur));
                          });
                        }
                      }}
                      className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-emerald-600"
                    >
                      {speakingMsgId === msg.id ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                      {speakingMsgId === msg.id ? 'Stop' : 'Listen'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {sending && !messages.some((m) => m.streaming) && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
              Connecting to I-Teach AI…
            </div>
          )}
        </div>

        {/* Quick Buttons */}
        <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
          {QUICK_BUTTONS.map((btn) => (
            <button
              key={btn.key}
              type="button"
              disabled={sending}
              onClick={() => void sendMessage(btn.prompt, btn.key)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 disabled:opacity-40"
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Snap & Solve Preview + Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
        >
          {imageProcessing && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
              Preparing photo for Snap &amp; Solve…
            </div>
          )}

          {pendingImage && (
            <div className="flex items-center justify-between rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-2">
              <div className="flex items-center gap-2">
                <img src={pendingImage.preview} alt="Snap preview" className="h-10 w-10 rounded object-cover" />
                <span className="text-xs font-medium text-emerald-900 dark:text-emerald-200">Photo attached (Snap &amp; Solve)</span>
              </div>
              <button
                type="button"
                onClick={() => setPendingImage(null)}
                className="p-1 text-slate-500 hover:text-rose-600"
                aria-label="Remove attached photo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={imageProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border border-slate-200 dark:border-slate-700 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 disabled:opacity-40"
              title="Snap & Solve: upload photo of calculation or diagram"
              aria-label="Upload photo for Snap & Solve"
            >
              <Camera className="h-4 w-4" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question or paste a step…"
              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />

            <button
              type="submit"
              disabled={sending || imageProcessing || (!input.trim() && !pendingImage)}
              className="rounded-lg bg-emerald-600 p-2.5 text-white hover:bg-emerald-700 disabled:opacity-40 shrink-0"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

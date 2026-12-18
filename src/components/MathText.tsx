import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import 'katex/contrib/mhchem';

interface MathTextProps {
  text: string;
  className?: string;
}

function renderKatexSafe(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return tex;
  }
}

function renderInlineFormatting(segment: string, keyPrefix: string): React.ReactNode[] {
  // Handle **bold**, *italic*, and `code` cleanly without raw HTML injection
  const tokenRegex = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;
  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  let m: RegExpExecArray | null;
  let counter = 0;

  while ((m = tokenRegex.exec(segment)) !== null) {
    if (m.index > lastIdx) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-p-${counter++}`}>
          {segment.slice(lastIdx, m.index)}
        </React.Fragment>,
      );
    }
    const token = m[0];
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${counter++}`} className="font-semibold text-slate-900 dark:text-white">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      nodes.push(
        <em key={`${keyPrefix}-i-${counter++}`} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${counter++}`}
          className="rounded bg-slate-100 dark:bg-slate-800 px-1 py-0.5 font-mono text-[0.9em]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    }
    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < segment.length) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-p-${counter++}`}>
        {segment.slice(lastIdx)}
      </React.Fragment>,
    );
  }

  return nodes;
}

function renderTextSegment(segment: string, keyPrefix: string): React.ReactNode {
  // If a bare LaTeX formula appears without $...$, render it cleanly with KaTeX
  const hasBareLatex = /\\(?:frac|sqrt|rightarrow|leftarrow|leftrightarrow|implies|text|Delta|alpha|beta|theta|lambda|omega|mu|sigma|pi|times|div|pm|cdot|le|ge|neq|approx)\b/.test(
    segment,
  );
  if (hasBareLatex && !segment.includes('\n') && segment.trim().length < 220) {
    const html = renderKatexSafe(segment, false);
    return (
      <span
        key={`${keyPrefix}-auto`}
        className="inline-block max-w-full overflow-x-auto align-middle"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  const lines = segment.split('\n');
  if (lines.length === 1) {
    return <React.Fragment key={`${keyPrefix}-single`}>{renderInlineFormatting(segment, keyPrefix)}</React.Fragment>;
  }

  return (
    <React.Fragment key={`${keyPrefix}-lines`}>
      {lines.map((line, lIdx) => {
        const trimmed = line.trim();
        const isBullet = /^[-•]\s+/.test(trimmed);
        const cleanLine = isBullet ? trimmed.replace(/^[-•]\s+/, '') : line;

        if (!trimmed) {
          return <span key={`${keyPrefix}-sp-${lIdx}`} className="block h-2" />;
        }

        if (isBullet) {
          return (
            <span key={`${keyPrefix}-bl-${lIdx}`} className="flex items-start gap-2 mt-1">
              <span aria-hidden="true" className="text-emerald-600 dark:text-emerald-400 font-bold leading-relaxed">
                •
              </span>
              <span className="flex-1 min-w-0">{renderInlineFormatting(cleanLine, `${keyPrefix}-l-${lIdx}`)}</span>
            </span>
          );
        }

        return (
          <React.Fragment key={`${keyPrefix}-ln-${lIdx}`}>
            {lIdx > 0 && <br />}
            {renderInlineFormatting(cleanLine, `${keyPrefix}-l-${lIdx}`)}
          </React.Fragment>
        );
      })}
    </React.Fragment>
  );
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  if (!text) return null;

  // Tokenize block math ($$...$$) and inline math ($...$)
  const tokens: Array<{ type: 'text' | 'inline' | 'block'; value: string }> = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$(?!\s)([^$\n]+?)\$)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('$$') && raw.endsWith('$$')) {
      tokens.push({ type: 'block', value: raw.slice(2, -2) });
    } else {
      tokens.push({ type: 'inline', value: raw.slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return (
    <span className={`break-words ${className}`}>
      {tokens.map((tok, idx) => {
        if (tok.type === 'block') {
          const html = renderKatexSafe(tok.value, true);
          return (
            <span
              key={`blk-${idx}`}
              className="katex-display my-2 block overflow-x-auto max-w-full"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        if (tok.type === 'inline') {
          const html = renderKatexSafe(tok.value, false);
          return (
            <span
              key={`inl-${idx}`}
              className="inline-block max-w-full overflow-x-auto align-middle"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return <React.Fragment key={`txt-${idx}`}>{renderTextSegment(tok.value, `seg-${idx}`)}</React.Fragment>;
      })}
    </span>
  );
};

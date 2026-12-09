import React, { useMemo, useState, useEffect } from 'react';
import katex from 'katex';
import { Eye, EyeOff } from 'lucide-react';

type FlatToken =
  | { kind: 'text'; value: string }
  | { kind: 'inline-math'; value: string }
  | { kind: 'display-math'; value: string }
  | { kind: 'code'; value: string }
  | { kind: 'newline' }
  | { kind: 'bold-delim' };

type RichNode =
  | { kind: 'text'; value: string }
  | { kind: 'inline-math'; value: string }
  | { kind: 'display-math'; value: string }
  | { kind: 'code'; value: string }
  | { kind: 'newline' }
  | { kind: 'bold'; children: RichNode[] };

/**
 * Tokenizes Vietnamese prose containing `$$...$$`, `$...$`, `**...**`, `` `...` ``, and `\n`
 * into flat atomic tokens first, then pairs matching `**` delimiters across text + math spans
 * so bold spans wrapping `$...$` math render cleanly inside `<strong>` with zero leaked `**`.
 */
function tokenizeRichMath(input: string): FlatToken[] {
  const tokens: FlatToken[] = [];
  let i = 0;
  let textBuf = '';
  const len = input.length;

  const flushText = () => {
    if (textBuf) {
      tokens.push({ kind: 'text', value: textBuf });
      textBuf = '';
    }
  };

  while (i < len) {
    if (input[i] === '\\' && input[i + 1] === '$') {
      textBuf += '$';
      i += 2;
      continue;
    }

    if (input[i] === '$' && input[i + 1] === '$') {
      const end = input.indexOf('$$', i + 2);
      if (end !== -1) {
        flushText();
        tokens.push({
          kind: 'display-math',
          value: input.slice(i + 2, end).trim(),
        });
        i = end + 2;
        continue;
      }
    }

    if (input[i] === '$') {
      let end = i + 1;
      while (end < len) {
        if (input[end] === '\\' && end + 1 < len) {
          end += 2;
          continue;
        }
        if (input[end] === '$') break;
        end++;
      }
      if (end < len && end > i + 1) {
        flushText();
        tokens.push({
          kind: 'inline-math',
          value: input.slice(i + 1, end).trim(),
        });
        i = end + 1;
        continue;
      }
    }

    if (input[i] === '*' && input[i + 1] === '*') {
      flushText();
      tokens.push({ kind: 'bold-delim' });
      i += 2;
      continue;
    }

    if (input[i] === '`') {
      const end = input.indexOf('`', i + 1);
      if (end !== -1 && end > i + 1) {
        flushText();
        tokens.push({ kind: 'code', value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    if (input[i] === '\n') {
      flushText();
      tokens.push({ kind: 'newline' });
      i += 1;
      continue;
    }

    textBuf += input[i];
    i++;
  }

  flushText();
  return tokens;
}

function parseRichMathNodes(input: string): RichNode[] {
  const tokens = tokenizeRichMath(input);
  const nodes: RichNode[] = [];
  let i = 0;

  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok.kind === 'bold-delim') {
      let closeIdx = -1;
      for (let j = i + 1; j < tokens.length; j++) {
        if (tokens[j].kind === 'bold-delim') {
          closeIdx = j;
          break;
        }
      }
      if (closeIdx !== -1 && closeIdx > i + 1) {
        const children: RichNode[] = [];
        for (let k = i + 1; k < closeIdx; k++) {
          const inner = tokens[k];
          if (inner.kind !== 'bold-delim') {
            children.push(inner);
          }
        }
        nodes.push({ kind: 'bold', children });
        i = closeIdx + 1;
        continue;
      }
      nodes.push({ kind: 'text', value: '**' });
      i++;
      continue;
    }

    nodes.push(tok);
    i++;
  }

  return nodes;
}

function renderKatexHtml(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
      output: 'htmlAndMathml',
    });
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn('[KaTeX render warning]', latex, err);
    }
    return `<span class="kiseki-katex-fallback">${latex}</span>`;
  }
}

function renderRichNodes(nodes: RichNode[], keyPrefix: string): React.ReactNode {
  return nodes.map((node, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (node.kind) {
      case 'text':
        return <React.Fragment key={key}>{node.value}</React.Fragment>;
      case 'newline':
        return <br key={key} />;
      case 'code':
        return (
          <code key={key} className="kiseki-inline-code">
            {node.value}
          </code>
        );
      case 'bold':
        return <strong key={key}>{renderRichNodes(node.children, `${key}b`)}</strong>;
      case 'display-math':
        return (
          <span
            key={key}
            className="kiseki-math-display"
            dangerouslySetInnerHTML={{ __html: renderKatexHtml(node.value, true) }}
          />
        );
      case 'inline-math':
        return (
          <span
            key={key}
            className="kiseki-math-inline"
            dangerouslySetInnerHTML={{ __html: renderKatexHtml(node.value, false) }}
          />
        );
    }
  });
}

export interface MathTextProps {
  text: string;
  className?: string;
  as?: 'span' | 'p' | 'div';
}

export const MathText: React.FC<MathTextProps> = React.memo(({ text, className, as = 'span' }) => {
  const nodes = useMemo(() => parseRichMathNodes(text ?? ''), [text]);
  const Tag = as;

  return <Tag className={className}>{renderRichNodes(nodes, 'n')}</Tag>;
});

MathText.displayName = 'MathText';

function splitLatexForRecall(latex: string): { lhs: string; op: string; rhs: string } | null {
  const trimmed = latex.trim();
  if (trimmed.startsWith('\\begin{') && trimmed.endsWith('}')) {
    return null;
  }

  let braceDepth = 0;
  let envDepth = 0;
  let leftRightDepth = 0;

  const operators = [
    '\\Longleftrightarrow',
    '\\Leftrightarrow',
    '\\Longrightarrow',
    '\\Rightarrow',
    '\\iff',
    '\\implies',
    '\\approx',
    '\\equiv',
    '=',
  ];

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];

    if (ch === '\\') {
      if (trimmed.startsWith('\\begin{', i)) {
        envDepth++;
        i += 6;
        continue;
      }
      if (trimmed.startsWith('\\end{', i)) {
        envDepth = Math.max(0, envDepth - 1);
        i += 4;
        continue;
      }
      if (trimmed.startsWith('\\left', i)) {
        leftRightDepth++;
        i += 4;
        continue;
      }
      if (trimmed.startsWith('\\right', i)) {
        leftRightDepth = Math.max(0, leftRightDepth - 1);
        i += 5;
        continue;
      }
    }

    if (ch === '{') {
      braceDepth++;
      continue;
    }
    if (ch === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      continue;
    }

    if (braceDepth === 0 && envDepth === 0 && leftRightDepth === 0) {
      for (const op of operators) {
        if (trimmed.startsWith(op, i)) {
          if (op.startsWith('\\')) {
            const nextCh = trimmed[i + op.length];
            if (nextCh && /[a-zA-Z]/.test(nextCh)) continue;
          }
          if (op === '=' && i > 0 && /[!<>\\]/.test(trimmed[i - 1])) {
            continue;
          }
          const lhs = trimmed.slice(0, i).trim();
          const rhs = trimmed.slice(i + op.length).trim();
          if (lhs.length > 0 && rhs.length > 0) {
            return { lhs, op, rhs };
          }
        }
      }
    }
  }

  return null;
}

export interface FormulaDisplayProps {
  latex: string;
  displayMode?: boolean;
  recallMode?: boolean;
  recallHint?: string;
  className?: string;
  onRevealToggle?: () => void;
}

export const FormulaDisplay: React.FC<FormulaDisplayProps> = React.memo(
  ({
    latex,
    displayMode = false,
    recallMode = false,
    recallHint,
    className = '',
    onRevealToggle,
  }) => {
    const [revealed, setRevealed] = useState(false);

    useEffect(() => {
      setRevealed(false);
    }, [recallMode, latex]);

    const cleanLatex = useMemo(() => {
      const t = (latex ?? '').trim();
      if (t.startsWith('$$') && t.endsWith('$$') && t.length > 4) return t.slice(2, -2).trim();
      if (t.startsWith('$') && t.endsWith('$') && t.length > 2) return t.slice(1, -1).trim();
      return t;
    }, [latex]);

    const split = useMemo(
      () => (recallMode ? splitLatexForRecall(cleanLatex) : null),
      [recallMode, cleanLatex]
    );

    const fullHtml = useMemo(
      () => (!recallMode || !split ? renderKatexHtml(cleanLatex, displayMode) : ''),
      [recallMode, split, cleanLatex, displayMode]
    );

    const lhsHtml = useMemo(
      () => (split ? renderKatexHtml(`${split.lhs} ${split.op}`, false) : ''),
      [split]
    );

    const rhsHtml = useMemo(
      () => (split ? renderKatexHtml(split.rhs, false) : ''),
      [split]
    );

    if (!recallMode) {
      return (
        <div
          className={`kiseki-formula-render ${displayMode ? 'is-display' : 'is-inline'} ${className}`}
          dangerouslySetInnerHTML={{ __html: fullHtml }}
        />
      );
    }

    const handleToggle = (e: React.MouseEvent) => {
      e.stopPropagation();
      setRevealed((prev) => !prev);
      onRevealToggle?.();
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        setRevealed((prev) => !prev);
        onRevealToggle?.();
      }
    };

    if (split) {
      return (
        <div
          className={`kiseki-formula-render kiseki-recall-formula ${
            revealed ? 'is-revealed' : 'is-masked'
          } ${className}`}
          role="button"
          tabIndex={0}
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          aria-pressed={revealed}
          title={revealed ? 'Nhấn để che lại công thức' : 'Nhấn để hiện đáp án'}
        >
          <span className="kiseki-recall-lhs" dangerouslySetInnerHTML={{ __html: lhsHtml }} />
          <span className={`kiseki-recall-rhs recall-blur ${revealed ? 'revealed' : ''}`}>
            <span className="kiseki-recall-rhs-math" dangerouslySetInnerHTML={{ __html: rhsHtml }} />
            {!revealed && (
              <span className="kiseki-recall-pill" aria-hidden="true">
                <Eye size={12} />
                <span>{recallHint || 'Chạm để hiện'}</span>
              </span>
            )}
            {revealed && (
              <span className="kiseki-recall-hide-hint" aria-hidden="true">
                <EyeOff size={11} />
              </span>
            )}
          </span>
        </div>
      );
    }

    return (
      <div
        className={`kiseki-formula-render kiseki-recall-formula is-whole ${
          revealed ? 'is-revealed' : 'is-masked'
        } ${className}`}
        role="button"
        tabIndex={0}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        aria-pressed={revealed}
        title={revealed ? 'Nhấn để che lại công thức' : 'Nhấn để hiện đáp án'}
      >
        <span className={`kiseki-recall-rhs recall-blur ${revealed ? 'revealed' : ''}`}>
          <span className="kiseki-recall-rhs-math" dangerouslySetInnerHTML={{ __html: fullHtml }} />
          {!revealed && (
            <span className="kiseki-recall-pill" aria-hidden="true">
              <Eye size={12} />
              <span>{recallHint || 'Chạm để hiện'}</span>
            </span>
          )}
        </span>
      </div>
    );
  }
);

FormulaDisplay.displayName = 'FormulaDisplay';

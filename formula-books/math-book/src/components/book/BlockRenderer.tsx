import React, { Component, useState } from 'react';
import {
  AlertTriangle,
  Feather,
  XCircle,
  CheckCircle2,
  Lightbulb,
  BookOpenCheck,
  Bookmark,
  ArrowRight,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import type { ContentBlock, AccentColor, DiagramId } from '../../types/book';
import { CHAPTER_BY_ID, resolveTocTarget } from '../../data';
import { MathDiagram } from '../diagrams/MathDiagrams';
import { MathText, FormulaDisplay } from './MathText';
import { VariationTable } from './VariationTable';
import { CasioGuide } from './CasioGuide';
import { NotesPad } from './NotesPad';

class DiagramBoundary extends Component<
  { diagramId: DiagramId; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { diagramId: DiagramId; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="kiseki-diagram-fallback">
          <span>Sơ đồ minh họa: {this.props.diagramId}</span>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Clean border-matted Japanese print art plate.
 * Strictly renders unobstructed artwork with ZERO overlaid text, badges, or captions.
 */
const CleanArtPlate: React.FC<{
  block: Extract<ContentBlock, { type: 'anime-banner' }>;
}> = ({ block }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const variant = block.variant ?? 'plate';

  return (
    <figure className={`kiseki-art-plate is-${variant} anime-banner`}>
      <div className="kiseki-plate-frame">
        {!imgFailed ? (
          <img
            src={block.image}
            alt={block.alt}
            loading="lazy"
            decoding="async"
            className="kiseki-plate-img"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="kiseki-plate-fallback" aria-hidden="true" />
        )}
      </div>
    </figure>
  );
};

function accentClass(accent?: AccentColor): string {
  return accent ? `accent-${accent}` : 'accent-aizome';
}

export interface BlockRendererProps {
  block: ContentBlock;
  recallMode: boolean;
  onNavigatePage: (page: number) => void;
  onRevealToggle?: () => void;
  onNotesChange?: (count: number) => void;
}

export const BlockRenderer: React.FC<BlockRendererProps> = React.memo(
  ({ block, recallMode, onNavigatePage, onRevealToggle, onNotesChange }) => {
    switch (block.type) {
      case 'section-header': {
        const level = block.level ?? 2;
        return (
          <header
            className={`kiseki-section-header level-${level} ${accentClass(
              block.accent
            )} section-header`}
          >
            <div className="kiseki-section-header-top">
              {block.badge && <span className="kiseki-section-badge">{block.badge}</span>}
              <h3 className="kiseki-section-title">
                <MathText text={block.title} />
              </h3>
            </div>
            {block.subtitle && (
              <p className="kiseki-section-subtitle">
                <MathText text={block.subtitle} />
              </p>
            )}
          </header>
        );
      }

      case 'anime-banner':
        return <CleanArtPlate block={block} />;

      case 'formula-grid': {
        const cols = block.columns ?? 1;
        return (
          <section className={`kiseki-formula-section ${accentClass(block.accent)}`}>
            {(block.title || block.subtitle) && (
              <div className="kiseki-block-head">
                {block.title && (
                  <h4 className="kiseki-block-title">
                    <MathText text={block.title} />
                  </h4>
                )}
                {block.subtitle && (
                  <p className="kiseki-block-subtitle">
                    <MathText text={block.subtitle} />
                  </p>
                )}
              </div>
            )}
            <div className={`kiseki-formula-grid cols-${cols} formula-grid`}>
              {block.items.map((item, idx) => (
                <div
                  key={idx}
                  className={`kiseki-formula-card formula-card ${
                    item.highlight ? 'is-highlight' : ''
                  }`}
                >
                  {(item.label || item.tag) && (
                    <div className="kiseki-formula-meta">
                      {item.label && (
                        <span className="kiseki-formula-label">
                          <MathText text={item.label} />
                        </span>
                      )}
                      {item.tag && <span className="kiseki-formula-tag">{item.tag}</span>}
                    </div>
                  )}
                  <div className="kiseki-formula-math-wrap">
                    <FormulaDisplay
                      latex={item.latex}
                      displayMode={cols === 1}
                      recallMode={recallMode}
                      recallHint={item.recallHint}
                      onRevealToggle={onRevealToggle}
                    />
                  </div>
                  {(item.condition || item.note) && (
                    <div className="kiseki-formula-foot">
                      {item.condition && (
                        <span className="kiseki-formula-cond">
                          <MathText text={item.condition} />
                        </span>
                      )}
                      {item.note && (
                        <span className="kiseki-formula-note">
                          <MathText text={item.note} />
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        );
      }

      case 'concept-card':
        return (
          <section className={`kiseki-concept-card concept-card ${accentClass(block.accent)}`}>
            {(block.title || block.badge) && (
              <div className="kiseki-concept-head">
                {block.badge && <span className="kiseki-concept-badge">{block.badge}</span>}
                {block.title && (
                  <h4 className="kiseki-concept-title">
                    <MathText text={block.title} />
                  </h4>
                )}
              </div>
            )}
            {block.body && (
              <p className="kiseki-concept-body">
                <MathText text={block.body} />
              </p>
            )}
            {block.formula && (
              <div className="kiseki-concept-formula">
                <FormulaDisplay
                  latex={block.formula}
                  displayMode
                  recallMode={recallMode}
                  onRevealToggle={onRevealToggle}
                />
              </div>
            )}
            {block.bullets && block.bullets.length > 0 && (
              <ul className="kiseki-concept-bullets">
                {block.bullets.map((b, i) => (
                  <li key={i}>
                    <MathText text={b} />
                  </li>
                ))}
              </ul>
            )}
            {block.formulas && block.formulas.length > 0 && (
              <div className="kiseki-concept-subformulas">
                {block.formulas.map((f, i) => (
                  <div
                    key={i}
                    className={`kiseki-subformula-row ${f.highlight ? 'is-highlight' : ''}`}
                  >
                    {f.label && (
                      <span className="kiseki-subformula-label">
                        <MathText text={f.label} />
                      </span>
                    )}
                    <FormulaDisplay
                      latex={f.latex}
                      recallMode={recallMode}
                      recallHint={f.recallHint}
                      onRevealToggle={onRevealToggle}
                    />
                    {f.condition && (
                      <span className="kiseki-subformula-cond">
                        <MathText text={f.condition} />
                      </span>
                    )}
                    {f.note && (
                      <span className="kiseki-subformula-note">
                        <MathText text={f.note} />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
            {block.diagramId && (
              <div className="kiseki-inline-diagram">
                <DiagramBoundary diagramId={block.diagramId}>
                  <MathDiagram diagramId={block.diagramId} />
                </DiagramBoundary>
                {block.diagramCaption && (
                  <figcaption className="math-diagram-caption">
                    <MathText text={block.diagramCaption} />
                  </figcaption>
                )}
              </div>
            )}
            {block.note && (
              <div className="kiseki-concept-note">
                <MathText text={block.note} />
              </div>
            )}
          </section>
        );

      case 'tip-box': {
        const meta: Record<
          typeof block.kind,
          { icon: React.ReactNode; defaultTitle: string; label: string }
        > = {
          meo: {
            icon: <Lightbulb size={13} />,
            defaultTitle: 'Mẹo giải nhanh',
            label: 'MẸO',
          },
          senpai: {
            icon: <Sparkles size={13} />,
            defaultTitle: 'Kinh nghiệm ôn thi',
            label: 'GỢI Ý',
          },
          chuy: {
            icon: <AlertTriangle size={13} />,
            defaultTitle: 'Chú ý quan trọng',
            label: 'CHÚ Ý',
          },
          poem: {
            icon: <Feather size={13} />,
            defaultTitle: 'Câu thơ ghi nhớ',
            label: 'THƠ NHỚ',
          },
          mistake: {
            icon: <XCircle size={13} />,
            defaultTitle: 'Lỗi sai thường gặp',
            label: 'CẦN TRÁNH',
          },
          note: {
            icon: <Bookmark size={13} />,
            defaultTitle: 'Ghi chú học tập',
            label: 'GHI CHÚ',
          },
        };
        const info = meta[block.kind] ?? meta.meo;

        return (
          <aside className={`kiseki-tip-box tip-box tip-${block.kind}`}>
            <div className="kiseki-tip-head">
              <span className="kiseki-tip-icon" aria-hidden="true">
                {info.icon}
              </span>
              <span className="kiseki-tip-label">{info.label}</span>
              <h4 className="kiseki-tip-title">
                <MathText text={block.title || info.defaultTitle} />
              </h4>
            </div>

            {block.content && (
              <div className={`kiseki-tip-content ${block.kind === 'poem' ? 'is-poem' : ''}`}>
                <MathText text={block.content} />
              </div>
            )}

            {block.lines && block.lines.length > 0 && (
              <div className={`kiseki-tip-lines ${block.kind === 'poem' ? 'is-poem' : ''}`}>
                {block.lines.map((line, idx) => (
                  <div key={idx} className="kiseki-tip-line">
                    <MathText text={line} />
                  </div>
                ))}
              </div>
            )}

            {block.formula && (
              <div className="kiseki-tip-formula">
                <FormulaDisplay
                  latex={block.formula}
                  displayMode
                  recallMode={recallMode}
                  onRevealToggle={onRevealToggle}
                />
              </div>
            )}

            {block.pairs && block.pairs.length > 0 && (
              <div className="kiseki-mistake-pairs">
                {block.pairs.map((pair, idx) => (
                  <div key={idx} className="kiseki-mistake-pair">
                    <div className="kiseki-mistake-cols">
                      <div className="kiseki-mistake-wrong">
                        <span className="kiseki-mistake-badge is-wrong">
                          <XCircle size={11} /> Sai
                        </span>
                        <div className="kiseki-mistake-expr">
                          <MathText text={pair.wrong} />
                        </div>
                      </div>
                      <div className="kiseki-mistake-right">
                        <span className="kiseki-mistake-badge is-right">
                          <CheckCircle2 size={11} /> Đúng
                        </span>
                        <div className="kiseki-mistake-expr">
                          <MathText text={pair.right} />
                        </div>
                      </div>
                    </div>
                    {pair.explanation && (
                      <div className="kiseki-mistake-explain">
                        <MathText text={pair.explanation} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </aside>
        );
      }

      case 'example-box':
        return (
          <section className="kiseki-example-box example-box">
            <div className="kiseki-example-head">
              <span className="kiseki-example-badge">
                <BookOpenCheck size={12} />
                <span>{block.badge || 'VÍ DỤ'}</span>
              </span>
              {block.title && (
                <h4 className="kiseki-example-title">
                  <MathText text={block.title} />
                </h4>
              )}
            </div>

            <div className="kiseki-example-problem">
              <MathText text={block.problem} />
            </div>

            {block.given && block.given.length > 0 && (
              <div className="kiseki-example-given">
                {block.given.map((g, i) => (
                  <span key={i} className="kiseki-given-chip">
                    <MathText text={g} />
                  </span>
                ))}
              </div>
            )}

            {block.steps && block.steps.length > 0 && (
              <ol className="kiseki-example-steps">
                {block.steps.map((step, i) => (
                  <li key={i} className="kiseki-example-step">
                    <span className="kiseki-example-step-idx">{i + 1}</span>
                    <div className="kiseki-example-step-text">
                      <MathText text={step} />
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {block.solution && (
              <div className="kiseki-example-solution">
                <MathText text={block.solution} />
              </div>
            )}

            {block.diagramId && (
              <div className="kiseki-inline-diagram">
                <DiagramBoundary diagramId={block.diagramId}>
                  <MathDiagram diagramId={block.diagramId} />
                </DiagramBoundary>
                {block.diagramCaption && (
                  <figcaption className="math-diagram-caption">
                    <MathText text={block.diagramCaption} />
                  </figcaption>
                )}
              </div>
            )}

            {block.answer && (
              <div className="kiseki-example-answer">
                <span className="kiseki-example-answer-label">Đáp số:</span>
                <span className="kiseki-example-answer-val">
                  <MathText text={block.answer} />
                </span>
              </div>
            )}

            {block.tip && (
              <div className="kiseki-example-tip">
                <Lightbulb size={12} />
                <span>
                  <MathText text={block.tip} />
                </span>
              </div>
            )}
          </section>
        );

      case 'casio-guide':
        return <CasioGuide block={block} />;

      case 'comparison-table':
        return (
          <section
            className={`kiseki-table-block ${block.compact ? 'is-compact' : ''} ${accentClass(
              block.accent
            )}`}
          >
            {(block.title || block.subtitle) && (
              <div className="kiseki-block-head">
                {block.title && (
                  <h4 className="kiseki-block-title">
                    <MathText text={block.title} />
                  </h4>
                )}
                {block.subtitle && (
                  <p className="kiseki-block-subtitle">
                    <MathText text={block.subtitle} />
                  </p>
                )}
              </div>
            )}
            <div className="kiseki-table-scroll">
              <table className="kiseki-table comparison-table">
                <thead>
                  <tr>
                    {block.headers.map((h, i) => (
                      <th
                        key={i}
                        className={block.highlightCol === i ? 'is-highlight-col' : undefined}
                      >
                        <MathText text={h} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td
                          key={ci}
                          className={block.highlightCol === ci ? 'is-highlight-col' : undefined}
                        >
                          <MathText text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {block.footnote && (
              <div className="kiseki-table-footnote">
                <MathText text={block.footnote} />
              </div>
            )}
          </section>
        );

      case 'variation-table':
        return <VariationTable block={block} />;

      case 'diagram':
        return (
          <figure className={`kiseki-diagram-card diagram-card ${block.compact ? 'is-compact' : ''}`}>
            {block.title && (
              <div className="kiseki-diagram-title">
                <MathText text={block.title} />
              </div>
            )}
            <div className="kiseki-diagram-stage">
              <DiagramBoundary diagramId={block.diagramId}>
                <MathDiagram diagramId={block.diagramId} height={block.height} />
              </DiagramBoundary>
              {block.caption && (
                <figcaption className="math-diagram-caption">
                  <MathText text={block.caption} />
                </figcaption>
              )}
            </div>
            {block.notes && block.notes.length > 0 && (
              <ul className="kiseki-diagram-notes">
                {block.notes.map((n, idx) => (
                  <li key={idx}>
                    <MathText text={n} />
                  </li>
                ))}
              </ul>
            )}
          </figure>
        );

      case 'step-flow': {
        const dir = block.direction ?? 'vertical';
        return (
          <section className={`kiseki-step-flow is-${dir} ${accentClass(block.accent)}`}>
            {block.title && (
              <h4 className="kiseki-block-title">
                <MathText text={block.title} />
              </h4>
            )}
            <ol className="kiseki-step-flow-list">
              {block.steps.map((st, idx) => (
                <li key={idx} className="kiseki-step-flow-item">
                  <div className="kiseki-step-flow-node">
                    <span className="kiseki-step-flow-badge">{st.step || `B${idx + 1}`}</span>
                    <div className="kiseki-step-flow-body">
                      <div className="kiseki-step-flow-title">
                        <MathText text={st.title} />
                      </div>
                      {st.detail && (
                        <div className="kiseki-step-flow-detail">
                          <MathText text={st.detail} />
                        </div>
                      )}
                      {st.latex && (
                        <div className="kiseki-step-flow-math">
                          <FormulaDisplay
                            latex={st.latex}
                            recallMode={recallMode}
                            onRevealToggle={onRevealToggle}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  {idx < block.steps.length - 1 && (
                    <span className="kiseki-step-flow-connector" aria-hidden="true">
                      <ArrowRight size={13} />
                    </span>
                  )}
                </li>
              ))}
            </ol>
            {block.footnote && (
              <div className="kiseki-step-flow-foot">
                <MathText text={block.footnote} />
              </div>
            )}
          </section>
        );
      }

      case 'toc-index':
        return (
          <nav className="kiseki-toc-index" aria-label="Mục lục chuyên đề">
            {(block.title || block.subtitle) && (
              <div className="kiseki-toc-head">
                {block.title && <h4 className="kiseki-toc-heading">{block.title}</h4>}
                {block.subtitle && <p className="kiseki-toc-sub">{block.subtitle}</p>}
              </div>
            )}
            <div className="kiseki-toc-list">
              {block.entries.map((entry, idx) => {
                const resolvedChapter = CHAPTER_BY_ID.get(entry.chapterId);
                const targetPage = resolveTocTarget(
                  entry.targetPageId,
                  entry.chapterId,
                  entry.page
                );
                const rangeLabel =
                  entry.pageRange ||
                  (resolvedChapter
                    ? resolvedChapter.endPage > resolvedChapter.startPage
                      ? `${resolvedChapter.startPage}–${resolvedChapter.endPage}`
                      : String(resolvedChapter.startPage)
                    : String(targetPage));

                return (
                  <div
                    key={`${entry.chapterId}-${idx}`}
                    className={`kiseki-toc-entry ${accentClass(
                      entry.accent ?? resolvedChapter?.accent
                    )}`}
                  >
                    <button
                      type="button"
                      className="kiseki-toc-main-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigatePage(targetPage);
                      }}
                    >
                      <span className="kiseki-toc-code">{entry.code}</span>
                      <span className="kiseki-toc-entry-title">{entry.title}</span>
                      <span className="kiseki-toc-dots" aria-hidden="true" />
                      <span className="kiseki-toc-folio">
                        tr. {rangeLabel}
                        <ChevronRight size={12} />
                      </span>
                    </button>
                    {entry.subtopics && entry.subtopics.length > 0 && (
                      <div className="kiseki-toc-subtopics">
                        {entry.subtopics.map((sub, si) => {
                          const subTarget = resolveTocTarget(
                            sub.targetPageId,
                            entry.chapterId,
                            sub.page ?? targetPage
                          );
                          return (
                            <button
                              key={si}
                              type="button"
                              className="kiseki-toc-sub-link"
                              onClick={(e) => {
                                e.stopPropagation();
                                onNavigatePage(subTarget);
                              }}
                            >
                              <span className="kiseki-toc-sub-label">{sub.label}</span>
                              <span className="kiseki-toc-sub-pg">{subTarget}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </nav>
        );

      case 'notes-pad':
        return <NotesPad block={block} onNotesChange={onNotesChange} />;

      default:
        return null;
    }
  }
);

BlockRenderer.displayName = 'BlockRenderer';

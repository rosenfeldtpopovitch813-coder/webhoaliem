import React, { useEffect, useRef } from 'react';
import { Bookmark, CheckCircle2, Maximize2 } from 'lucide-react';
import type { ResolvedBookPage } from '../../types/book';
import { CHAPTER_BY_ID } from '../../data';
import { BlockRenderer } from './BlockRenderer';
import { MathText } from './MathText';

export interface PageRendererProps {
  page: ResolvedBookPage;
  side: 'left' | 'right' | 'single';
  recallMode: boolean;
  isBookmarked: boolean;
  isMastered: boolean;
  onToggleBookmark: (pageNumber: number) => void;
  onToggleMastered: (pageNumber: number) => void;
  onZoomPage?: (page: ResolvedBookPage) => void;
  onNavigatePage: (pageNumber: number) => void;
  onCornerTurn?: (direction: 'prev' | 'next') => void;
  onRevealToggle?: () => void;
  onNotesChange?: (count: number) => void;
  isZoomView?: boolean;
  canTurnPrev?: boolean;
  canTurnNext?: boolean;
}

export const PageRenderer: React.FC<PageRendererProps> = React.memo(
  ({
    page,
    side,
    recallMode,
    isBookmarked,
    isMastered,
    onToggleBookmark,
    onToggleMastered,
    onZoomPage,
    onNavigatePage,
    onCornerTurn,
    onRevealToggle,
    onNotesChange,
    isZoomView = false,
    canTurnPrev = true,
    canTurnNext = true,
  }) => {
    const bodyRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (bodyRef.current) {
        bodyRef.current.scrollTop = 0;
      }
    }, [page.pageNumber]);

    const chapterMeta = CHAPTER_BY_ID.get(page.chapterId);
    const accentHex = chapterMeta?.accentHex ?? '#1D3557';
    const layoutClass = `layout-${page.layout ?? 'standard'}`;

    const showLeftCorner =
      !isZoomView && onCornerTurn && canTurnPrev && (side === 'left' || side === 'single');
    const showRightCorner =
      !isZoomView && onCornerTurn && canTurnNext && (side === 'right' || side === 'single');

    return (
      <article
        className={`kiseki-page book-page side-${side} ${layoutClass} chapter-${page.chapterId} ${
          isZoomView ? 'is-zoom-view' : ''
        }`}
        style={{ '--page-accent': accentHex } as React.CSSProperties}
        data-page={page.pageNumber}
        data-page-id={page.id}
      >
        {/* Subtle inner spine shadow gradient */}
        {!isZoomView && side !== 'single' && (
          <div className={`kiseki-page-spine-shade is-${side}`} aria-hidden="true" />
        )}

        {/* Quiet Editorial Running Header (flat ink, hairline rule, zero pill clutter) */}
        <header className="kiseki-page-header">
          <div className="kiseki-page-header-meta">
            <span className="kiseki-page-chapter-mark" style={{ backgroundColor: accentHex }} />
            <span className="kiseki-page-chapter-name">{page.chapterTitle}</span>
            {page.sectionTag && (
              <>
                <span className="kiseki-page-header-sep" aria-hidden="true">
                  /
                </span>
                <span className="kiseki-page-section-tag">{page.sectionTag}</span>
              </>
            )}
          </div>

          <div className="kiseki-page-header-actions" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={`kiseki-page-mini-btn ${isMastered ? 'is-mastered' : ''}`}
              onClick={() => onToggleMastered(page.pageNumber)}
              title={isMastered ? 'Bỏ đánh dấu đã hiểu' : 'Đánh dấu trang này đã hiểu'}
              aria-label={isMastered ? 'Bỏ đánh dấu đã hiểu' : 'Đánh dấu đã hiểu'}
              aria-pressed={isMastered}
            >
              <CheckCircle2 size={13} />
            </button>

            <button
              type="button"
              className={`kiseki-page-mini-btn ${isBookmarked ? 'is-bookmarked' : ''}`}
              onClick={() => onToggleBookmark(page.pageNumber)}
              title={isBookmarked ? 'Bỏ đánh dấu trang' : 'Đánh dấu trang này'}
              aria-label={isBookmarked ? 'Bỏ đánh dấu trang' : 'Đánh dấu trang'}
              aria-pressed={isBookmarked}
            >
              <Bookmark size={13} fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>

            {!isZoomView && onZoomPage && (
              <button
                type="button"
                className="kiseki-page-mini-btn"
                onClick={() => onZoomPage(page)}
                title="Đọc phóng to trang này"
                aria-label="Phóng to trang"
              >
                <Maximize2 size={12} />
              </button>
            )}
          </div>
        </header>

        {/* Bookmark Ribbon indicator */}
        {isBookmarked && <div className="kiseki-page-ribbon-flag" aria-hidden="true" />}

        {/* Zero-Scroll Editorial Page Body (overflow: hidden on desktop >= 1024px) */}
        <div ref={bodyRef} className="kiseki-page-body">
          {page.title && (
            <div className="kiseki-page-title-block">
              <h2 className="kiseki-page-title">
                <MathText text={page.title} />
              </h2>
            </div>
          )}

          <div className={`kiseki-page-blocks ${page.layout === 'two-col' ? 'is-two-col' : ''}`}>
            {page.blocks.map((block, idx) => (
              <BlockRenderer
                key={`${page.id}-b-${idx}`}
                block={block}
                recallMode={recallMode}
                onNavigatePage={onNavigatePage}
                onRevealToggle={onRevealToggle}
                onNotesChange={onNotesChange}
              />
            ))}
          </div>
        </div>

        {/* Running Folio Footer */}
        <footer className="kiseki-page-footer">
          <span className="kiseki-page-footer-brand">KISEKI · Quỹ Tích Toán Học</span>
          <span className="kiseki-page-number" aria-label={`Trang ${page.pageNumber}`}>
            {page.pageNumber}
          </span>
        </footer>

        {/* Interactive Corner-Curl Hot-Zones */}
        {showLeftCorner && (
          <button
            type="button"
            className="kiseki-corner-zone is-left"
            onClick={(e) => {
              e.stopPropagation();
              onCornerTurn('prev');
            }}
            aria-label="Lật về trang trước"
            title="← Trang trước"
          >
            <span className="kiseki-corner-curl" aria-hidden="true" />
          </button>
        )}

        {showRightCorner && (
          <button
            type="button"
            className="kiseki-corner-zone is-right"
            onClick={(e) => {
              e.stopPropagation();
              onCornerTurn('next');
            }}
            aria-label="Lật sang trang sau"
            title="Trang sau →"
          >
            <span className="kiseki-corner-curl" aria-hidden="true" />
          </button>
        )}
      </article>
    );
  }
);

PageRenderer.displayName = 'PageRenderer';

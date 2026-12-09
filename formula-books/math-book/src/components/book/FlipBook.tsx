import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import type { ChapterId, ResolvedBookPage } from '../../types/book';
import {
  MIN_PAGE,
  MAX_PAGE,
  TOTAL_SPREADS,
  BACK_COVER_SPREAD,
  BACK_COVER_PAGE,
  TOC_PAGE_NUMBER,
  RESOLVED_CHAPTERS,
} from '../../data';
import { PageRenderer } from './PageRenderer';
import { FrontCover, BackCover } from './BookCover';
import { ChapterTabs } from '../chrome/ChapterTabs';

const FLIP_DURATION_MS = 480;

export function pageToSpread(page: number): number {
  if (page <= 0) return 0;
  if (page >= BACK_COVER_PAGE) return BACK_COVER_SPREAD;
  const clamped = Math.max(MIN_PAGE, Math.min(MAX_PAGE, page));
  return Math.floor(clamped / 2);
}

export function spreadToLeftPage(spread: number): number {
  if (spread <= 0) return 0;
  if (spread >= BACK_COVER_SPREAD) return BACK_COVER_PAGE;
  return spread * 2;
}

interface FlipAnim {
  direction: 'next' | 'prev';
  fromPos: number;
  toPos: number;
  phase: 'start' | 'turning';
}

export interface FlipBookProps {
  pagesByNumber: Map<number, ResolvedBookPage>;
  currentPage: number;
  isSpreadMode: boolean;
  recallMode: boolean;
  bookmarks: Set<number>;
  mastered: Set<number>;
  lastSavedPage: number;
  notesCount: number;
  activeChapterId: ChapterId | null;
  audioEnabled: boolean;
  onPageChange: (nextPage: number, direction?: 'next' | 'prev') => void;
  onToggleBookmark: (pageNumber: number) => void;
  onToggleMastered: (pageNumber: number) => void;
  onZoomPage: (page: ResolvedBookPage) => void;
  onRevealToggle?: () => void;
  onNotesChange?: (count: number) => void;
  disableKeyboard?: boolean;
}

export const FlipBook: React.FC<FlipBookProps> = ({
  pagesByNumber,
  currentPage,
  isSpreadMode,
  recallMode,
  bookmarks,
  mastered,
  lastSavedPage,
  notesCount,
  activeChapterId,
  onPageChange,
  onToggleBookmark,
  onToggleMastered,
  onZoomPage,
  onRevealToggle,
  onNotesChange,
  disableKeyboard = false,
}) => {
  const [flipAnim, setFlipAnim] = useState<FlipAnim | null>(null);
  const [coverTransition, setCoverTransition] = useState<'opening' | 'closing' | null>(null);
  const [jumpValue, setJumpValue] = useState('');
  const [isJumping, setIsJumping] = useState(false);

  const flipTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const totalPages = pagesByNumber.size || MAX_PAGE - MIN_PAGE + 1;
  const currentSpread = pageToSpread(currentPage);

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }, []);

  const clearTimers = useCallback(() => {
    if (flipTimerRef.current !== null) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    clearTimers();
    setFlipAnim(null);
    setCoverTransition(null);
  }, [isSpreadMode, clearTimers]);

  const navigateTo = useCallback(
    (targetPage: number, opts?: { instant?: boolean }) => {
      const normalizedTarget =
        targetPage <= 0
          ? 0
          : targetPage >= BACK_COVER_PAGE
            ? BACK_COVER_PAGE
            : Math.max(MIN_PAGE, Math.min(MAX_PAGE, targetPage));

      const fromPos = isSpreadMode ? currentSpread : currentPage;
      const toPos = isSpreadMode ? pageToSpread(normalizedTarget) : normalizedTarget;

      if (fromPos === toPos) return;

      const direction: 'next' | 'prev' = toPos > fromPos ? 'next' : 'prev';

      clearTimers();

      // Instant navigation for keyboard actions, reduced motion, or scrubber drags (emil-design-eng)
      if (opts?.instant || prefersReducedMotion) {
        setFlipAnim(null);
        setCoverTransition(null);
        onPageChange(normalizedTarget, direction);
        return;
      }

      // Desktop 2-page spread: physical 3D turning leaf between open spreads
      if (isSpreadMode) {
        const bothOpen =
          fromPos >= 1 && fromPos <= TOTAL_SPREADS && toPos >= 1 && toPos <= TOTAL_SPREADS;

        if (bothOpen) {
          setCoverTransition(null);
          setFlipAnim({ direction, fromPos, toPos, phase: 'start' });
          onPageChange(normalizedTarget, direction);

          rafRef.current = window.requestAnimationFrame(() => {
            rafRef.current = window.requestAnimationFrame(() => {
              setFlipAnim((prev) => (prev ? { ...prev, phase: 'turning' } : null));
            });
          });

          flipTimerRef.current = window.setTimeout(() => {
            setFlipAnim(null);
            flipTimerRef.current = null;
          }, FLIP_DURATION_MS);
          return;
        }

        setFlipAnim(null);
        setCoverTransition(fromPos === 0 || fromPos === BACK_COVER_SPREAD ? 'opening' : 'closing');
        onPageChange(normalizedTarget, direction);
        flipTimerRef.current = window.setTimeout(() => {
          setCoverTransition(null);
          flipTimerRef.current = null;
        }, 320);
        return;
      }

      // Single-page mode: crisp 3D sheet turn
      const bothInside =
        fromPos >= MIN_PAGE &&
        fromPos <= MAX_PAGE &&
        toPos >= MIN_PAGE &&
        toPos <= MAX_PAGE;

      if (bothInside) {
        setFlipAnim({ direction, fromPos, toPos, phase: 'start' });
        onPageChange(normalizedTarget, direction);

        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = window.requestAnimationFrame(() => {
            setFlipAnim((prev) => (prev ? { ...prev, phase: 'turning' } : null));
          });
        });

        flipTimerRef.current = window.setTimeout(() => {
          setFlipAnim(null);
          flipTimerRef.current = null;
        }, 360);
        return;
      }

      setFlipAnim(null);
      onPageChange(normalizedTarget, direction);
    },
    [isSpreadMode, currentSpread, currentPage, prefersReducedMotion, clearTimers, onPageChange]
  );

  const canGoPrev = isSpreadMode ? currentSpread > 0 : currentPage > 0;
  const canGoNext = isSpreadMode
    ? currentSpread < BACK_COVER_SPREAD
    : currentPage < BACK_COVER_PAGE;

  const goPrev = useCallback(
    (instant = false) => {
      if (!canGoPrev) return;
      if (isSpreadMode) {
        navigateTo(spreadToLeftPage(currentSpread - 1), { instant });
      } else {
        if (currentPage === BACK_COVER_PAGE) navigateTo(MAX_PAGE, { instant });
        else if (currentPage <= MIN_PAGE) navigateTo(0, { instant });
        else navigateTo(currentPage - 1, { instant });
      }
    },
    [canGoPrev, isSpreadMode, currentSpread, currentPage, navigateTo]
  );

  const goNext = useCallback(
    (instant = false) => {
      if (!canGoNext) return;
      if (isSpreadMode) {
        navigateTo(spreadToLeftPage(currentSpread + 1), { instant });
      } else {
        if (currentPage === 0) navigateTo(MIN_PAGE, { instant });
        else if (currentPage >= MAX_PAGE) navigateTo(BACK_COVER_PAGE, { instant });
        else navigateTo(currentPage + 1, { instant });
      }
    },
    [canGoNext, isSpreadMode, currentSpread, currentPage, navigateTo]
  );

  // Keyboard navigation: instant, non-sluggish response (emil-design-eng)
  useEffect(() => {
    if (disableKeyboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext(true);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev(true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        navigateTo(0, { instant: true });
      } else if (e.key === 'End') {
        e.preventDefault();
        navigateTo(BACK_COVER_PAGE, { instant: true });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disableKeyboard, goNext, goPrev, navigateTo]);

  // Velocity-aware horizontal pointer/touch swipe
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        'button, a, input, textarea, select, .kiseki-recall-formula, .kiseki-notes-pad, .kiseki-table-scroll, .kiseki-bbt-scroll'
      )
    ) {
      return;
    }
    pointerStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const elapsed = Math.max(1, Date.now() - start.time);
    const velocity = Math.abs(dx) / elapsed;

    if (
      elapsed < 700 &&
      Math.abs(dx) > Math.abs(dy) * 1.35 &&
      (Math.abs(dx) >= 56 || (Math.abs(dx) >= 28 && velocity > 0.28))
    ) {
      if (dx < 0) goNext(false);
      else goPrev(false);
    }
  };

  const progressRatio = useMemo(() => {
    if (currentPage <= 0) return 0;
    if (currentPage >= BACK_COVER_PAGE) return 1;
    const span = Math.max(1, MAX_PAGE - MIN_PAGE);
    return (currentPage - MIN_PAGE) / span;
  }, [currentPage]);

  const leftStackPx = Math.round(3 + progressRatio * 12);
  const rightStackPx = Math.round(3 + (1 - progressRatio) * 12);

  const renderPageSlot = (pageNum: number | null, side: 'left' | 'right' | 'single') => {
    if (!pageNum) {
      return <div className={`kiseki-page-blank side-${side}`} />;
    }
    const page = pagesByNumber.get(pageNum);
    if (!page) {
      return (
        <div className={`kiseki-page-blank side-${side}`}>
          <span>Trang {pageNum}</span>
        </div>
      );
    }
    return (
      <PageRenderer
        page={page}
        side={side}
        recallMode={recallMode}
        isBookmarked={bookmarks.has(page.pageNumber)}
        isMastered={mastered.has(page.pageNumber)}
        onToggleBookmark={onToggleBookmark}
        onToggleMastered={onToggleMastered}
        onZoomPage={onZoomPage}
        onNavigatePage={(pg) => navigateTo(pg)}
        onCornerTurn={(dir) => (dir === 'next' ? goNext(false) : goPrev(false))}
        onRevealToggle={onRevealToggle}
        onNotesChange={onNotesChange}
        canTurnPrev={canGoPrev}
        canTurnNext={canGoNext}
      />
    );
  };

  const spreadView = useMemo(() => {
    if (!isSpreadMode) return null;

    if (flipAnim) {
      const { direction, fromPos, toPos, phase } = flipAnim;
      if (direction === 'next') {
        return {
          staticLeft: fromPos * 2,
          staticRight: toPos * 2 + 1,
          leafFront: fromPos * 2 + 1,
          leafBack: toPos * 2,
          leafDirection: 'next' as const,
          isTurning: phase === 'turning',
        };
      }
      return {
        staticLeft: toPos * 2,
        staticRight: fromPos * 2 + 1,
        leafFront: fromPos * 2,
        leafBack: toPos * 2 + 1,
        leafDirection: 'prev' as const,
        isTurning: phase === 'turning',
      };
    }

    if (currentSpread >= 1 && currentSpread <= TOTAL_SPREADS) {
      return {
        staticLeft: currentSpread * 2,
        staticRight: currentSpread * 2 + 1,
        leafFront: null,
        leafBack: null,
        leafDirection: null,
        isTurning: false,
      };
    }

    return null;
  }, [isSpreadMode, flipAnim, currentSpread]);

  const isFrontCover = isSpreadMode ? currentSpread === 0 : currentPage === 0;
  const isBackCover = isSpreadMode
    ? currentSpread === BACK_COVER_SPREAD
    : currentPage === BACK_COVER_PAGE;
  const isOpenBook = !isFrontCover && !isBackCover;

  // Dynamic scrubber range
  const singleSliderMax = totalPages + 1;
  const sliderMax = isSpreadMode ? BACK_COVER_SPREAD : singleSliderMax;
  const sliderVal = isSpreadMode
    ? currentSpread
    : currentPage === 0
      ? 0
      : currentPage >= BACK_COVER_PAGE
        ? singleSliderMax
        : currentPage - 1;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (isSpreadMode) {
      navigateTo(spreadToLeftPage(val), { instant: true });
    } else {
      if (val <= 0) navigateTo(0, { instant: true });
      else if (val >= singleSliderMax) navigateTo(BACK_COVER_PAGE, { instant: true });
      else navigateTo(val + 1, { instant: true });
    }
  };

  const handleDirectJump = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(jumpValue.trim(), 10);
    setIsJumping(false);
    setJumpValue('');
    if (!Number.isNaN(parsed)) {
      if (parsed <= 1) navigateTo(0);
      else if (parsed > MAX_PAGE) navigateTo(BACK_COVER_PAGE);
      else navigateTo(parsed);
    }
  };

  const pageReadout = isFrontCover
    ? 'Bìa trước'
    : isBackCover
      ? 'Bìa sau'
      : isSpreadMode
        ? `tr. ${currentSpread * 2}–${Math.min(MAX_PAGE, currentSpread * 2 + 1)}`
        : `tr. ${currentPage}`;

  return (
    <div className="kiseki-workspace">
      {/* Mobile / Single-page horizontal chapter strip */}
      {!isSpreadMode && (
        <ChapterTabs
          variant="strip"
          activeChapterId={activeChapterId}
          onSelectChapter={(pg) => navigateTo(pg)}
        />
      )}

      {/* Main 3D Stage */}
      <div
        className={`kiseki-stage ${isOpenBook ? 'is-open' : 'is-cover'} ${
          isSpreadMode ? 'mode-spread' : 'mode-single'
        }`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <button
          type="button"
          className="kiseki-nav-arrow is-prev"
          onClick={() => goPrev(false)}
          disabled={!canGoPrev}
          aria-label="Lật trang trước"
          title="Trang trước (←)"
        >
          <ChevronLeft size={20} />
        </button>

        <div
          className={`kiseki-book-shell flipbook-stage ${
            coverTransition ? `is-${coverTransition}` : ''
          }`}
          style={
            {
              '--left-stack': `${leftStackPx}px`,
              '--right-stack': `${rightStackPx}px`,
            } as React.CSSProperties
          }
        >
          {isFrontCover && (
            <div className="kiseki-cover-frame">
              <FrontCover
                onOpenBook={() =>
                  navigateTo(
                    lastSavedPage >= MIN_PAGE && lastSavedPage <= MAX_PAGE
                      ? lastSavedPage
                      : MIN_PAGE
                  )
                }
                onOpenToc={() => navigateTo(TOC_PAGE_NUMBER)}
                lastSavedPage={lastSavedPage}
                masteredCount={mastered.size}
                totalPages={totalPages}
              />
            </div>
          )}

          {isBackCover && (
            <div className="kiseki-cover-frame">
              <BackCover
                masteredPages={Array.from(mastered)}
                bookmarks={Array.from(bookmarks)}
                notesCount={notesCount}
                totalPages={totalPages}
                onJumpToPage={(pg) => navigateTo(pg)}
                onReturnFront={() => navigateTo(0)}
              />
            </div>
          )}

          {/* Desktop 2-Page Open Spread */}
          {isOpenBook && isSpreadMode && spreadView && (
            <div className="kiseki-open-book-wrap">
              <div className="kiseki-book-spread book-spread">
                <div className="kiseki-paper-stack is-left" aria-hidden="true" />
                <div className="kiseki-paper-stack is-right" aria-hidden="true" />
                <div className="kiseki-book-spine-crease book-spine" aria-hidden="true" />

                <div className="kiseki-spread-slot is-left">
                  {renderPageSlot(spreadView.staticLeft, 'left')}
                </div>

                <div className="kiseki-spread-slot is-right">
                  {renderPageSlot(spreadView.staticRight, 'right')}
                </div>

                {spreadView.leafDirection && spreadView.leafFront && spreadView.leafBack && (
                  <div
                    className={`kiseki-turning-leaf dir-${spreadView.leafDirection} ${
                      spreadView.isTurning ? 'is-turning' : ''
                    }`}
                    aria-hidden="true"
                  >
                    <div className="kiseki-leaf-face is-front">
                      {renderPageSlot(
                        spreadView.leafFront,
                        spreadView.leafDirection === 'next' ? 'right' : 'left'
                      )}
                      <div className="kiseki-leaf-sheen" />
                    </div>
                    <div className="kiseki-leaf-face is-back">
                      {renderPageSlot(
                        spreadView.leafBack,
                        spreadView.leafDirection === 'next' ? 'left' : 'right'
                      )}
                      <div className="kiseki-leaf-sheen is-back" />
                    </div>
                  </div>
                )}

                {spreadView.leafDirection && (
                  <div
                    className={`kiseki-flip-cast-shadow dir-${spreadView.leafDirection} ${
                      spreadView.isTurning ? 'is-turning' : ''
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>

              {/* Understated die-cut Japanese paper index tabs */}
              <ChapterTabs
                variant="rail"
                activeChapterId={activeChapterId}
                onSelectChapter={(pg) => navigateTo(pg)}
              />
            </div>
          )}

          {/* Tablet / Mobile Single-Page Mode */}
          {isOpenBook && !isSpreadMode && (
            <div className="kiseki-single-book-wrap">
              <div className="kiseki-single-page-frame">
                <div className="kiseki-single-base">
                  {renderPageSlot(
                    flipAnim
                      ? flipAnim.direction === 'next'
                        ? flipAnim.toPos
                        : flipAnim.fromPos
                      : currentPage,
                    'single'
                  )}
                </div>

                {flipAnim && (
                  <div
                    className={`kiseki-single-turning-leaf dir-${flipAnim.direction} ${
                      flipAnim.phase === 'turning' ? 'is-turning' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {renderPageSlot(
                      flipAnim.direction === 'next' ? flipAnim.fromPos : flipAnim.toPos,
                      'single'
                    )}
                    <div className="kiseki-leaf-sheen" />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="kiseki-nav-arrow is-next"
          onClick={() => goNext(false)}
          disabled={!canGoNext}
          aria-label="Lật trang sau"
          title="Trang sau (→)"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Slim Bottom Editorial Folio Rail */}
      <footer className="kiseki-scrubber-bar" aria-label="Điều hướng trang sách">
        <div className="kiseki-scrubber-btns">
          <button
            type="button"
            className="kiseki-scrub-icon-btn"
            onClick={() => navigateTo(0)}
            disabled={!canGoPrev}
            title="Về bìa trước (Home)"
            aria-label="Về bìa trước"
          >
            <ChevronsLeft size={14} />
          </button>
          <button
            type="button"
            className="kiseki-scrub-icon-btn"
            onClick={() => goPrev(false)}
            disabled={!canGoPrev}
            title="Trang trước (←)"
            aria-label="Trang trước"
          >
            <ChevronLeft size={14} />
          </button>
        </div>

        <div className="kiseki-scrubber-track-wrap">
          <input
            type="range"
            className="kiseki-scrubber-range"
            min={0}
            max={sliderMax}
            value={sliderVal}
            onChange={handleSliderChange}
            aria-label="Thanh trượt chuyển trang"
          />
          <div className="kiseki-scrubber-ticks" aria-hidden="true">
            {RESOLVED_CHAPTERS.map((ch) => {
              const pos = isSpreadMode
                ? (pageToSpread(ch.startPage) / BACK_COVER_SPREAD) * 100
                : ((ch.startPage - 1) / singleSliderMax) * 100;
              return (
                <span
                  key={ch.id}
                  className="kiseki-scrubber-tick"
                  style={{ left: `${pos}%`, backgroundColor: ch.accentHex }}
                />
              );
            })}
          </div>
        </div>

        <div className="kiseki-scrubber-jump">
          {isJumping ? (
            <form onSubmit={handleDirectJump} className="kiseki-jump-form">
              <input
                type="number"
                min={MIN_PAGE}
                max={MAX_PAGE}
                autoFocus
                className="kiseki-jump-input"
                placeholder={`${MIN_PAGE}–${MAX_PAGE}`}
                value={jumpValue}
                onChange={(e) => setJumpValue(e.target.value)}
                onBlur={() => {
                  setIsJumping(false);
                  setJumpValue('');
                }}
                aria-label="Nhập số trang muốn tới"
              />
            </form>
          ) : (
            <button
              type="button"
              className="kiseki-page-readout-btn"
              onClick={() => {
                setJumpValue(isOpenBook ? String(currentPage) : '');
                setIsJumping(true);
              }}
              title="Nhấn để nhập số trang muốn chuyển nhanh"
            >
              <span>{pageReadout}</span>
              <span className="kiseki-readout-total">/ {MAX_PAGE}</span>
            </button>
          )}
        </div>

        <div className="kiseki-scrubber-btns">
          <button
            type="button"
            className="kiseki-scrub-icon-btn"
            onClick={() => goNext(false)}
            disabled={!canGoNext}
            title="Trang sau (→)"
            aria-label="Trang sau"
          >
            <ChevronRight size={14} />
          </button>
          <button
            type="button"
            className="kiseki-scrub-icon-btn"
            onClick={() => navigateTo(BACK_COVER_PAGE)}
            disabled={!canGoNext}
            title="Đến bìa sau (End)"
            aria-label="Đến bìa sau"
          >
            <ChevronsRight size={14} />
          </button>
        </div>
      </footer>
    </div>
  );
};

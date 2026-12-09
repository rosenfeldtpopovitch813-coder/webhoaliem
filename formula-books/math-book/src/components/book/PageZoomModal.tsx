import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ResolvedBookPage } from '../../types/book';
import { MAX_PAGE } from '../../data';
import { PageRenderer } from './PageRenderer';

export interface PageZoomModalProps {
  page: ResolvedBookPage | null;
  allPages: ResolvedBookPage[];
  recallMode: boolean;
  bookmarks: Set<number>;
  mastered: Set<number>;
  onClose: () => void;
  onSelectPage: (page: ResolvedBookPage) => void;
  onToggleBookmark: (pageNumber: number) => void;
  onToggleMastered: (pageNumber: number) => void;
  onNavigatePage: (pageNumber: number) => void;
  onRevealToggle?: () => void;
  onNotesChange?: (count: number) => void;
}

export const PageZoomModal: React.FC<PageZoomModalProps> = ({
  page,
  allPages,
  recallMode,
  bookmarks,
  mastered,
  onClose,
  onSelectPage,
  onToggleBookmark,
  onToggleMastered,
  onNavigatePage,
  onRevealToggle,
  onNotesChange,
}) => {
  const currentIndex = page ? allPages.findIndex((p) => p.pageNumber === page.pageNumber) : -1;
  const prevPage = currentIndex > 0 ? allPages[currentIndex - 1] : null;
  const nextPage =
    currentIndex >= 0 && currentIndex < allPages.length - 1 ? allPages[currentIndex + 1] : null;

  useEffect(() => {
    if (!page) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft' && prevPage) {
        e.preventDefault();
        onSelectPage(prevPage);
      } else if (e.key === 'ArrowRight' && nextPage) {
        e.preventDefault();
        onSelectPage(nextPage);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [page, prevPage, nextPage, onClose, onSelectPage]);

  if (!page) return null;

  return (
    <div
      className="kiseki-modal-backdrop kiseki-zoom-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Đọc phóng to — Trang ${page.pageNumber}`}
      onClick={onClose}
    >
      <div className="kiseki-zoom-shell" onClick={(e) => e.stopPropagation()}>
        <div className="kiseki-zoom-toolbar">
          <div className="kiseki-zoom-nav">
            <button
              type="button"
              className="kiseki-zoom-btn"
              disabled={!prevPage}
              onClick={() => prevPage && onSelectPage(prevPage)}
              aria-label="Trang trước"
            >
              <ChevronLeft size={15} />
              <span>tr. {prevPage?.pageNumber ?? '—'}</span>
            </button>
            <span className="kiseki-zoom-indicator">
              Trang <strong>{page.pageNumber}</strong> / {MAX_PAGE}
            </span>
            <button
              type="button"
              className="kiseki-zoom-btn"
              disabled={!nextPage}
              onClick={() => nextPage && onSelectPage(nextPage)}
              aria-label="Trang sau"
            >
              <span>tr. {nextPage?.pageNumber ?? '—'}</span>
              <ChevronRight size={15} />
            </button>
          </div>
          <button
            type="button"
            className="kiseki-zoom-close"
            onClick={onClose}
            aria-label="Đóng chế độ phóng to"
          >
            <X size={16} />
          </button>
        </div>

        <div className="kiseki-zoom-page-wrap">
          <PageRenderer
            page={page}
            side="single"
            isZoomView
            recallMode={recallMode}
            isBookmarked={bookmarks.has(page.pageNumber)}
            isMastered={mastered.has(page.pageNumber)}
            onToggleBookmark={onToggleBookmark}
            onToggleMastered={onToggleMastered}
            onNavigatePage={(pg) => {
              onClose();
              onNavigatePage(pg);
            }}
            onRevealToggle={onRevealToggle}
            onNotesChange={onNotesChange}
          />
        </div>
      </div>
    </div>
  );
};

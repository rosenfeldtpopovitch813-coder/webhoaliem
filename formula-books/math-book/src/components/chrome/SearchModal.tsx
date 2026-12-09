import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, Bookmark, BookOpen, CheckCircle2, ArrowRight } from 'lucide-react';
import type { ContentBlock, ResolvedBookPage } from '../../types/book';
import { CHAPTER_BY_ID, RESOLVED_CHAPTERS } from '../../data';

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

function extractSearchableText(blocks: ContentBlock[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    switch (b.type) {
      case 'section-header':
        parts.push(b.title, b.subtitle ?? '', b.badge ?? '');
        break;
      case 'anime-banner':
        parts.push(b.alt ?? '');
        break;
      case 'formula-grid':
        parts.push(b.title ?? '', b.subtitle ?? '');
        for (const item of b.items) {
          parts.push(item.label ?? '', item.note ?? '', item.condition ?? '', item.tag ?? '');
        }
        break;
      case 'concept-card':
        parts.push(b.title ?? '', b.body ?? '', b.note ?? '', ...(b.bullets ?? []));
        break;
      case 'tip-box':
        parts.push(b.title ?? '', b.content ?? '', ...(b.lines ?? []));
        break;
      case 'example-box':
        parts.push(b.title ?? '', b.problem, b.answer ?? '', b.tip ?? '');
        break;
      case 'casio-guide':
        parts.push(b.title, b.purpose ?? '', b.note ?? '');
        break;
      case 'comparison-table':
        parts.push(b.title ?? '', ...b.headers);
        break;
      case 'variation-table':
        parts.push(b.title ?? '', b.conclusion ?? '');
        break;
      case 'diagram':
        parts.push(b.title ?? '', b.caption ?? '', ...(b.notes ?? []));
        break;
      case 'step-flow':
        parts.push(b.title ?? '', ...b.steps.map((s) => `${s.title} ${s.detail ?? ''}`));
        break;
      case 'toc-index':
        parts.push(b.title ?? '', ...b.entries.map((e) => e.title));
        break;
      case 'notes-pad':
        parts.push(b.title ?? '', b.subtitle ?? '');
        break;
    }
  }
  return parts.join(' ');
}

export interface SearchModalProps {
  isOpen: boolean;
  initialTab: 'search' | 'toc' | 'bookmarks';
  pages: ResolvedBookPage[];
  bookmarks: Set<number>;
  mastered: Set<number>;
  onClose: () => void;
  onSelectPage: (pageNumber: number) => void;
}

const SUGGESTED_QUERIES = [
  'Casio',
  'Lượng giác',
  'Cấp số nhân',
  'Tiệm cận',
  'Bảng biến thiên',
  'Nguyên hàm',
  'Thể tích',
  'Tích có hướng',
  'Tứ phân vị',
  'Bayes',
];

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  initialTab,
  pages,
  bookmarks,
  mastered,
  onClose,
  onSelectPage,
}) => {
  const [tab, setTab] = useState<'search' | 'toc' | 'bookmarks'>(initialTab);
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setSelectedIdx(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen, initialTab]);

  const indexedPages = useMemo(() => {
    return pages.map((p) => {
      const title = p.title || p.sectionTag || p.chapterTitle;
      const bodySnippet = extractSearchableText(p.blocks);
      const haystack = normalizeVietnamese(
        `${p.pageNumber} ${p.chapterTitle} ${p.sectionTag ?? ''} ${p.title ?? ''} ${p.keywords.join(
          ' '
        )} ${bodySnippet}`
      );
      const titleNorm = normalizeVietnamese(
        `${p.title ?? ''} ${p.sectionTag ?? ''} ${p.chapterTitle} ${p.keywords.join(' ')}`
      );
      return {
        page: p,
        displayTitle: title,
        accentHex: CHAPTER_BY_ID.get(p.chapterId)?.accentHex ?? '#1D3557',
        haystack,
        titleNorm,
      };
    });
  }, [pages]);

  const searchResults = useMemo(() => {
    const q = normalizeVietnamese(query.trim());
    if (!q) return indexedPages.slice(0, 14);
    const terms = q.split(/\s+/).filter(Boolean);

    const scored = indexedPages
      .map((item) => {
        if (!terms.every((t) => item.haystack.includes(t))) return null;
        let score = 1;
        if (String(item.page.pageNumber) === q) score += 20;
        for (const t of terms) {
          if (item.titleNorm.includes(t)) score += 6;
        }
        return { item, score };
      })
      .filter((x): x is { item: (typeof indexedPages)[number]; score: number } => x !== null)
      .sort((a, b) => b.score - a.score || a.item.page.pageNumber - b.item.page.pageNumber);

    return scored.slice(0, 24).map((s) => s.item);
  }, [indexedPages, query]);

  const bookmarkedItems = useMemo(
    () => indexedPages.filter((item) => bookmarks.has(item.page.pageNumber)),
    [indexedPages, bookmarks]
  );

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, tab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (tab === 'search' && searchResults.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIdx((prev) => (prev + 1) % searchResults.length);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIdx((prev) => (prev - 1 + searchResults.length) % searchResults.length);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const chosen = searchResults[selectedIdx];
          if (chosen) {
            onSelectPage(chosen.page.pageNumber);
            onClose();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, tab, searchResults, selectedIdx, onClose, onSelectPage]);

  if (!isOpen) return null;

  const jump = (pageNumber: number) => {
    onSelectPage(pageNumber);
    onClose();
  };

  return (
    <div
      className="kiseki-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm, Mục lục chuyên đề và Đánh dấu"
      onClick={onClose}
    >
      <div className="kiseki-search-modal search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="kiseki-search-top">
          <div className="kiseki-search-input-wrap">
            <Search size={16} className="kiseki-search-icon" />
            <input
              ref={inputRef}
              type="text"
              className="kiseki-search-input"
              placeholder="Tìm công thức, chuyên đề, từ khóa (VD: Bayes, tiệm cận, Casio, đạo hàm)..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (tab !== 'search') setTab('search');
              }}
            />
            {query && (
              <button
                type="button"
                className="kiseki-search-clear"
                onClick={() => setQuery('')}
                aria-label="Xóa từ khóa"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            type="button"
            className="kiseki-search-close"
            onClick={onClose}
            aria-label="Đóng hộp tìm kiếm"
          >
            <X size={16} />
          </button>
        </div>

        <div className="kiseki-search-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'search'}
            className={`kiseki-search-tab ${tab === 'search' ? 'is-active' : ''}`}
            onClick={() => setTab('search')}
          >
            <Search size={13} />
            <span>Tìm nhanh ({searchResults.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'toc'}
            className={`kiseki-search-tab ${tab === 'toc' ? 'is-active' : ''}`}
            onClick={() => setTab('toc')}
          >
            <BookOpen size={13} />
            <span>Mục lục ({RESOLVED_CHAPTERS.length} phần)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'bookmarks'}
            className={`kiseki-search-tab ${tab === 'bookmarks' ? 'is-active' : ''}`}
            onClick={() => setTab('bookmarks')}
          >
            <Bookmark size={13} />
            <span>Đánh dấu ({bookmarkedItems.length})</span>
          </button>
        </div>

        <div className="kiseki-search-body">
          {tab === 'search' && (
            <>
              {!query && (
                <div className="kiseki-search-chips">
                  <span className="kiseki-search-chips-label">Gợi ý:</span>
                  {SUGGESTED_QUERIES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="kiseki-search-chip"
                      onClick={() => setQuery(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {searchResults.length === 0 ? (
                <div className="kiseki-search-empty">
                  Không tìm thấy kết quả cho <strong>"{query}"</strong>. Thử tìm theo tên chương
                  hoặc từ khóa ngắn như "tích phân", "Oxyz", "Bayes".
                </div>
              ) : (
                <ul className="kiseki-search-results">
                  {searchResults.map((item, idx) => {
                    const isMastered = mastered.has(item.page.pageNumber);
                    const isBookmarked = bookmarks.has(item.page.pageNumber);
                    return (
                      <li key={item.page.id}>
                        <button
                          type="button"
                          className={`kiseki-search-result-row ${
                            idx === selectedIdx ? 'is-selected' : ''
                          }`}
                          onMouseEnter={() => setSelectedIdx(idx)}
                          onClick={() => jump(item.page.pageNumber)}
                        >
                          <span
                            className="kiseki-res-page-badge"
                            style={{ '--res-accent': item.accentHex } as React.CSSProperties}
                          >
                            tr. {item.page.pageNumber}
                          </span>
                          <div className="kiseki-res-main">
                            <div className="kiseki-res-title">{item.displayTitle}</div>
                            <div className="kiseki-res-meta">
                              <span>{item.page.chapterTitle}</span>
                              {item.page.keywords.slice(0, 3).map((kw, ki) => (
                                <span key={ki} className="kiseki-res-kw">
                                  #{kw}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="kiseki-res-flags">
                            {isMastered && (
                              <CheckCircle2
                                size={13}
                                className="kiseki-res-flag-ok"
                                aria-label="Đã hiểu"
                              />
                            )}
                            {isBookmarked && (
                              <Bookmark
                                size={13}
                                className="kiseki-res-flag-bm"
                                fill="currentColor"
                                aria-label="Đã đánh dấu"
                              />
                            )}
                            <ArrowRight size={13} className="kiseki-res-arrow" />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}

          {tab === 'toc' && (
            <div className="kiseki-toc-modal-grid">
              {RESOLVED_CHAPTERS.map((ch) => {
                const count = Math.max(1, ch.endPage - ch.startPage + 1);
                let done = 0;
                for (let p = ch.startPage; p <= ch.endPage; p++) {
                  if (mastered.has(p)) done++;
                }
                return (
                  <button
                    key={ch.id}
                    type="button"
                    className="kiseki-toc-modal-card"
                    style={{ '--ch-accent': ch.accentHex } as React.CSSProperties}
                    onClick={() => jump(ch.startPage)}
                  >
                    <div className="kiseki-toc-card-top">
                      <span className="kiseki-toc-card-code">{ch.shortLabel}</span>
                      <span className="kiseki-toc-card-range">
                        tr. {ch.startPage}
                        {ch.endPage > ch.startPage ? `–${ch.endPage}` : ''}
                      </span>
                    </div>
                    <div className="kiseki-toc-card-title">{ch.title}</div>
                    {ch.subtitle && <div className="kiseki-toc-card-sub">{ch.subtitle}</div>}
                    <div className="kiseki-toc-card-prog">
                      <span>
                        Đã nắm {done}/{count}
                      </span>
                      <ArrowRight size={12} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'bookmarks' && (
            <>
              {bookmarkedItems.length === 0 ? (
                <div className="kiseki-search-empty">
                  Chưa có trang nào được đánh dấu. Nhấn biểu tượng <Bookmark size={13} /> trên đầu
                  mỗi trang để lưu công thức cần ôn lại.
                </div>
              ) : (
                <ul className="kiseki-search-results">
                  {bookmarkedItems.map((item) => (
                    <li key={item.page.id}>
                      <button
                        type="button"
                        className="kiseki-search-result-row"
                        onClick={() => jump(item.page.pageNumber)}
                      >
                        <span
                          className="kiseki-res-page-badge"
                          style={{ '--res-accent': item.accentHex } as React.CSSProperties}
                        >
                          tr. {item.page.pageNumber}
                        </span>
                        <div className="kiseki-res-main">
                          <div className="kiseki-res-title">{item.displayTitle}</div>
                          <div className="kiseki-res-meta">{item.page.chapterTitle}</div>
                        </div>
                        <ArrowRight size={13} className="kiseki-res-arrow" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        <div className="kiseki-search-footer">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> chọn · <kbd>Enter</kbd> mở trang · <kbd>Esc</kbd> đóng
          </span>
          <span>{pages.length} trang · Tìm kiếm tiếng Việt không dấu</span>
        </div>
      </div>
    </div>
  );
};

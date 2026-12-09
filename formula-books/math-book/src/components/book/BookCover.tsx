import React, { useState } from 'react';
import { BookOpen, RotateCcw, Bookmark, PenLine, ChevronRight } from 'lucide-react';
import { RESOLVED_CHAPTERS, NOTES_PAGE_NUMBER, MIN_PAGE, MAX_PAGE } from '../../data';

export interface FrontCoverProps {
  onOpenBook: () => void;
  onOpenToc: () => void;
  lastSavedPage: number;
  masteredCount: number;
  totalPages: number;
}

/**
 * Authentic Japanese Tankōbon / Print Editorial Hardcover with Obi Belly-Band.
 * Crisp print inks, minimal chrome, clean unobstructed center artwork.
 */
export const FrontCover: React.FC<FrontCoverProps> = ({
  onOpenBook,
  onOpenToc,
  lastSavedPage,
  masteredCount,
  totalPages,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const canResume = lastSavedPage >= MIN_PAGE && lastSavedPage <= MAX_PAGE;

  return (
    <div className="kiseki-cover kiseki-front-cover book-cover">
      <div className="kiseki-cover-spine" aria-hidden="true" />
      <div className="kiseki-cover-edge-right" aria-hidden="true" />

      {/* Unobstructed full-bleed anime illustration */}
      <div className="kiseki-cover-artwork">
        {!imgFailed ? (
          <img
            src="./images/cover.png"
            alt="KISEKI — Quỹ Tích Toán Học THPT"
            className="kiseki-cover-img"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="kiseki-cover-fallback-bg" aria-hidden="true" />
        )}
        <div className="kiseki-cover-scrim-top" aria-hidden="true" />
      </div>

      {/* Upper Editorial Title Typography */}
      <div className="kiseki-cover-layout">
        <header className="kiseki-cover-header">
          <span className="kiseki-cover-eyebrow">SỔ TAY TOÁN HỌC THPT</span>
          <h1 className="kiseki-cover-title">KISEKI</h1>
          <p className="kiseki-cover-subtitle">Quỹ Tích Toán Học</p>
        </header>

        {/* Traditional Japanese Obi Belly-Band */}
        <section className="kiseki-cover-obi" aria-label="Bắt đầu đọc sách">
          <div className="kiseki-obi-rule" aria-hidden="true" />
          <div className="kiseki-obi-body">
            <div className="kiseki-obi-copy">
              <p className="kiseki-obi-lead">
                Hệ thống hóa trọn bộ Toán THPT qua hình vẽ trực quan, Casio fx-580VN X và 8 chuyên đề trọng tâm.
              </p>
              <p className="kiseki-obi-meta">
                {totalPages} trang · 56 hình vẽ chuẩn xác · Chế độ Che công thức
                {masteredCount > 0 ? ` · Đã nắm ${masteredCount}/${totalPages}` : ''}
              </p>
            </div>
            <div className="kiseki-obi-actions">
              <button type="button" className="kiseki-cover-cta-primary" onClick={onOpenBook}>
                <BookOpen size={15} />
                <span>{canResume ? `Đọc tiếp · tr. ${lastSavedPage}` : 'Mở sách'}</span>
              </button>
              <button type="button" className="kiseki-cover-cta-secondary" onClick={onOpenToc}>
                <span>Mục lục</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export interface BackCoverProps {
  masteredPages: number[];
  bookmarks: number[];
  notesCount: number;
  totalPages: number;
  onJumpToPage: (pageNumber: number) => void;
  onReturnFront: () => void;
}

export const BackCover: React.FC<BackCoverProps> = ({
  masteredPages,
  bookmarks,
  notesCount,
  totalPages,
  onJumpToPage,
  onReturnFront,
}) => {
  const masteredSet = new Set(masteredPages);
  const pct = totalPages > 0 ? Math.round((masteredPages.length / totalPages) * 100) : 0;

  return (
    <div className="kiseki-cover kiseki-back-cover book-cover">
      <div className="kiseki-cover-spine is-back" aria-hidden="true" />

      <div className="kiseki-back-inner">
        <header className="kiseki-back-header">
          <span className="kiseki-back-eyebrow">KISEKI · QUỸ TÍCH TOÁN HỌC</span>
          <h2 className="kiseki-back-title">Tiến độ ôn tập</h2>
          <p className="kiseki-back-sub">
            Theo dõi mức độ nắm vững từng chuyên đề và quay lại các trang đã đánh dấu.
          </p>
        </header>

        <div className="kiseki-back-stats-grid">
          <div className="kiseki-back-stat is-primary">
            <span className="kiseki-back-stat-val">
              {masteredPages.length}/{totalPages}
            </span>
            <span className="kiseki-back-stat-label">Đã nắm ({pct}%)</span>
          </div>
          <div className="kiseki-back-stat">
            <span className="kiseki-back-stat-val">
              <Bookmark size={14} /> {bookmarks.length}
            </span>
            <span className="kiseki-back-stat-label">Đánh dấu</span>
          </div>
          <div className="kiseki-back-stat">
            <span className="kiseki-back-stat-val">
              <PenLine size={14} /> {notesCount}
            </span>
            <span className="kiseki-back-stat-label">Ghi chú</span>
          </div>
        </div>

        <div className="kiseki-back-chapters">
          {RESOLVED_CHAPTERS.map((ch) => {
            const chTotal = Math.max(1, ch.endPage - ch.startPage + 1);
            let chDone = 0;
            for (let p = ch.startPage; p <= ch.endPage; p++) {
              if (masteredSet.has(p)) chDone++;
            }
            const chPct = Math.round((chDone / chTotal) * 100);
            return (
              <button
                key={ch.id}
                type="button"
                className="kiseki-back-chapter-row"
                onClick={() => onJumpToPage(ch.startPage)}
              >
                <span className="kiseki-back-ch-dot" style={{ backgroundColor: ch.accentHex }} />
                <span className="kiseki-back-ch-name">{ch.title}</span>
                <span className="kiseki-back-ch-bar">
                  <span
                    className="kiseki-back-ch-fill"
                    style={{ width: `${chPct}%`, backgroundColor: ch.accentHex }}
                  />
                </span>
                <span className="kiseki-back-ch-count">
                  {chDone}/{chTotal}
                </span>
                <ChevronRight size={12} className="kiseki-back-ch-arrow" />
              </button>
            );
          })}
        </div>

        <div className="kiseki-back-actions">
          <button type="button" className="kiseki-cover-cta-primary" onClick={onReturnFront}>
            <RotateCcw size={14} />
            <span>Về bìa trước</span>
          </button>
          <button
            type="button"
            className="kiseki-cover-cta-secondary is-dark-surface"
            onClick={() => onJumpToPage(NOTES_PAGE_NUMBER)}
          >
            <PenLine size={14} />
            <span>Trang ghi chú (tr. {NOTES_PAGE_NUMBER})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

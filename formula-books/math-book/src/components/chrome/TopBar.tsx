import React from 'react';
import {
  Search,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Columns2,
  FileText,
  Bookmark,
  CheckCircle2,
} from 'lucide-react';
import type { ResolvedChapterMeta } from '../../types/book';
import { MIN_PAGE, MAX_PAGE, BACK_COVER_PAGE } from '../../data';
import type { ThemeMode } from '../../utils/storage';

export interface TopBarProps {
  currentPage: number;
  activeChapter: ResolvedChapterMeta | null;
  masteredCount: number;
  totalPages: number;
  recallMode: boolean;
  theme: ThemeMode;
  audioEnabled: boolean;
  isSpreadMode: boolean;
  isDesktop: boolean;
  currentSpreadBookmarked: boolean;
  currentSpreadMastered: boolean;
  onGoCover: () => void;
  onOpenSearch: (initialTab?: 'search' | 'toc' | 'bookmarks') => void;
  onToggleRecall: () => void;
  onToggleTheme: () => void;
  onToggleAudio: () => void;
  onToggleViewMode: () => void;
  onToggleCurrentBookmark: () => void;
  onToggleCurrentMastered: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentPage,
  activeChapter,
  masteredCount,
  totalPages,
  recallMode,
  theme,
  audioEnabled,
  isSpreadMode,
  isDesktop,
  currentSpreadBookmarked,
  currentSpreadMastered,
  onGoCover,
  onOpenSearch,
  onToggleRecall,
  onToggleTheme,
  onToggleAudio,
  onToggleViewMode,
  onToggleCurrentBookmark,
  onToggleCurrentMastered,
}) => {
  const isOnBookPage = currentPage >= MIN_PAGE && currentPage <= MAX_PAGE;

  return (
    <header className="kiseki-topbar top-bar" role="banner">
      {/* Left: Quiet Japanese Editorial Masthead & Chapter Breadcrumb */}
      <div className="kiseki-topbar-left">
        <button
          type="button"
          className="kiseki-brand-btn"
          onClick={onGoCover}
          title="Về bìa sách KISEKI"
        >
          <span className="kiseki-brand-seal" aria-hidden="true">
            K
          </span>
          <span className="kiseki-brand-text">
            <strong>KISEKI</strong>
            <span className="kiseki-brand-sub">Quỹ Tích Toán Học</span>
          </span>
        </button>

        <div className="kiseki-topbar-divider" aria-hidden="true" />

        <div className="kiseki-breadcrumb">
          {activeChapter ? (
            <>
              <span
                className="kiseki-breadcrumb-mark"
                style={{ backgroundColor: activeChapter.accentHex }}
              />
              <span className="kiseki-breadcrumb-title">{activeChapter.title}</span>
            </>
          ) : currentPage >= BACK_COVER_PAGE ? (
            <span className="kiseki-breadcrumb-title">Bìa sau · Tiến độ ôn tập</span>
          ) : (
            <span className="kiseki-breadcrumb-title">Sổ tay Toán học THPT</span>
          )}
        </div>
      </div>

      {/* Right: Clean Study Controls */}
      <div className="kiseki-topbar-actions">
        <span
          className="kiseki-mastery-stat"
          title={`Đã nắm ${masteredCount}/${totalPages} trang`}
        >
          Đã nắm <strong>{masteredCount}</strong>/{totalPages}
        </span>

        <button
          type="button"
          className="kiseki-tool-btn is-search"
          onClick={() => onOpenSearch('search')}
          title="Tìm kiếm công thức, mục lục & đánh dấu (Ctrl+K)"
          aria-label="Tìm kiếm (Ctrl+K)"
        >
          <Search size={14} />
          <span className="kiseki-tool-label">Tìm</span>
          <kbd className="kiseki-kbd">Ctrl K</kbd>
        </button>

        <button
          type="button"
          className={`kiseki-tool-btn is-recall ${recallMode ? 'is-active' : ''}`}
          onClick={onToggleRecall}
          aria-pressed={recallMode}
          title={
            recallMode
              ? 'Đang bật chế độ Che công thức — nhấn vào từng công thức để kiểm tra'
              : 'Bật chế độ Che công thức để tự kiểm tra trí nhớ'
          }
        >
          {recallMode ? <EyeOff size={14} /> : <Eye size={14} />}
          <span className="kiseki-tool-label">Che công thức</span>
        </button>

        {isOnBookPage && (
          <div className="kiseki-tool-group">
            <button
              type="button"
              className={`kiseki-icon-btn ${currentSpreadMastered ? 'is-mastered' : ''}`}
              onClick={onToggleCurrentMastered}
              aria-pressed={currentSpreadMastered}
              title={
                currentSpreadMastered
                  ? 'Bỏ đánh dấu Đã hiểu cho trang đang mở'
                  : 'Đánh dấu Đã hiểu cho trang đang mở'
              }
              aria-label="Đánh dấu đã hiểu"
            >
              <CheckCircle2 size={14} />
            </button>

            <button
              type="button"
              className={`kiseki-icon-btn ${currentSpreadBookmarked ? 'is-bookmarked' : ''}`}
              onClick={onToggleCurrentBookmark}
              aria-pressed={currentSpreadBookmarked}
              title={
                currentSpreadBookmarked ? 'Bỏ đánh dấu trang đang mở' : 'Đánh dấu trang đang mở'
              }
              aria-label="Đánh dấu trang"
            >
              <Bookmark size={14} fill={currentSpreadBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        )}

        {isDesktop && (
          <button
            type="button"
            className="kiseki-icon-btn"
            onClick={onToggleViewMode}
            title={isSpreadMode ? 'Chuyển sang chế độ 1 trang' : 'Chuyển sang chế độ 2 trang mở'}
            aria-label={isSpreadMode ? 'Chế độ 1 trang' : 'Chế độ 2 trang'}
          >
            {isSpreadMode ? <FileText size={14} /> : <Columns2 size={14} />}
          </button>
        )}

        <button
          type="button"
          className={`kiseki-icon-btn ${audioEnabled ? 'is-subtle-on' : ''}`}
          onClick={onToggleAudio}
          aria-pressed={audioEnabled}
          title={audioEnabled ? 'Tắt âm thanh lật trang' : 'Bật âm thanh lật trang'}
          aria-label={audioEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
        >
          {audioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </button>

        <button
          type="button"
          className="kiseki-icon-btn"
          onClick={onToggleTheme}
          title={
            theme === 'light'
              ? 'Chuyển sang giao diện Đêm học bài (Dark Mode)'
              : 'Chuyển sang giao diện Giấy Kinari (Light Mode)'
          }
          aria-label={theme === 'light' ? 'Bật chế độ tối' : 'Bật chế độ sáng'}
        >
          {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
        </button>
      </div>
    </header>
  );
};

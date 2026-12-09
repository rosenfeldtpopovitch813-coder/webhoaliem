import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BOOK_PAGES,
  PAGES_BY_NUMBER,
  MIN_PAGE,
  MAX_PAGE,
  BACK_COVER_PAGE,
  getChapterForPage,
} from './data';
import type { ResolvedBookPage } from './types/book';
import { storage, type ThemeMode, type ViewModePref } from './utils/storage';
import { playPageFlipSound, playSoftTickSound } from './utils/audio';
import { TopBar } from './components/chrome/TopBar';
import { SearchModal } from './components/chrome/SearchModal';
import { FlipBook, pageToSpread } from './components/book/FlipBook';
import { PageZoomModal } from './components/book/PageZoomModal';

function getInitialPageFromHash(): number {
  if (typeof window === 'undefined') return 0;
  const match = window.location.hash.match(/^#page=(\d+)$/);
  if (!match) return 0;
  const num = parseInt(match[1], 10);
  if (num >= MIN_PAGE && num <= BACK_COVER_PAGE) return num;
  return 0;
}

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<number>(() => getInitialPageFromHash());
  const [lastSavedPage, setLastSavedPage] = useState<number>(() => storage.getLastPage(MAX_PAGE));
  const [theme, setTheme] = useState<ThemeMode>(() => storage.getTheme());
  const [audioEnabled, setAudioEnabled] = useState<boolean>(() => storage.getAudioEnabled());
  const [viewModePref, setViewModePref] = useState<ViewModePref>(() => storage.getViewMode());
  const [recallMode, setRecallMode] = useState<boolean>(false);

  const [bookmarks, setBookmarks] = useState<Set<number>>(
    () => new Set(storage.getBookmarks(MAX_PAGE))
  );
  const [mastered, setMastered] = useState<Set<number>>(
    () => new Set(storage.getMasteredPages(MAX_PAGE))
  );
  const [notesCount, setNotesCount] = useState<number>(() => storage.getNotes().length);

  const [searchState, setSearchState] = useState<{
    open: boolean;
    tab: 'search' | 'toc' | 'bookmarks';
  }>({ open: false, tab: 'search' });

  const [zoomedPage, setZoomedPage] = useState<ResolvedBookPage | null>(null);

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isSpreadMode = isDesktop && viewModePref !== 'single';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    storage.setTheme(theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#141312' : '#EAE5DC');
    }
  }, [theme]);

  useEffect(() => {
    storage.setAudioEnabled(audioEnabled);
  }, [audioEnabled]);

  useEffect(() => {
    storage.setViewMode(viewModePref);
  }, [viewModePref]);

  // Global Ctrl+K / Cmd+K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchState((prev) =>
          prev.open ? { ...prev, open: false } : { open: true, tab: 'search' }
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handlePageChange = useCallback(
    (nextPage: number, direction: 'next' | 'prev' = 'next') => {
      setCurrentPage(nextPage);
      if (nextPage >= MIN_PAGE && nextPage <= MAX_PAGE) {
        storage.setLastPage(nextPage);
        setLastSavedPage(nextPage);
      }
      playPageFlipSound(audioEnabled, direction);
    },
    [audioEnabled]
  );

  const toggleBookmark = useCallback(
    (pageNumber: number) => {
      setBookmarks((prev) => {
        const next = new Set(prev);
        if (next.has(pageNumber)) next.delete(pageNumber);
        else next.add(pageNumber);
        storage.setBookmarks(Array.from(next));
        return next;
      });
      playSoftTickSound(audioEnabled);
    },
    [audioEnabled]
  );

  const toggleMastered = useCallback(
    (pageNumber: number) => {
      setMastered((prev) => {
        const next = new Set(prev);
        if (next.has(pageNumber)) next.delete(pageNumber);
        else next.add(pageNumber);
        storage.setMasteredPages(Array.from(next));
        return next;
      });
      playSoftTickSound(audioEnabled);
    },
    [audioEnabled]
  );

  const visiblePageNumbers = useMemo(() => {
    if (currentPage < MIN_PAGE || currentPage > MAX_PAGE) return [];
    if (isSpreadMode) {
      const s = pageToSpread(currentPage);
      return [s * 2, s * 2 + 1].filter((p) => p >= MIN_PAGE && p <= MAX_PAGE);
    }
    return [currentPage];
  }, [currentPage, isSpreadMode]);

  const currentSpreadBookmarked = useMemo(
    () => visiblePageNumbers.length > 0 && visiblePageNumbers.some((p) => bookmarks.has(p)),
    [visiblePageNumbers, bookmarks]
  );

  const currentSpreadMastered = useMemo(
    () => visiblePageNumbers.length > 0 && visiblePageNumbers.every((p) => mastered.has(p)),
    [visiblePageNumbers, mastered]
  );

  const handleToggleCurrentBookmark = useCallback(() => {
    if (visiblePageNumbers.length === 0) return;
    setBookmarks((prev) => {
      const next = new Set(prev);
      const anyBookmarked = visiblePageNumbers.some((p) => next.has(p));
      for (const p of visiblePageNumbers) {
        if (anyBookmarked) next.delete(p);
        else next.add(p);
      }
      storage.setBookmarks(Array.from(next));
      return next;
    });
    playSoftTickSound(audioEnabled);
  }, [visiblePageNumbers, audioEnabled]);

  const handleToggleCurrentMastered = useCallback(() => {
    if (visiblePageNumbers.length === 0) return;
    setMastered((prev) => {
      const next = new Set(prev);
      const allDone = visiblePageNumbers.every((p) => next.has(p));
      for (const p of visiblePageNumbers) {
        if (allDone) next.delete(p);
        else next.add(p);
      }
      storage.setMasteredPages(Array.from(next));
      return next;
    });
    playSoftTickSound(audioEnabled);
  }, [visiblePageNumbers, audioEnabled]);

  const activeChapter = useMemo(() => getChapterForPage(currentPage), [currentPage]);

  const handleToggleRecall = useCallback(() => {
    setRecallMode((prev) => !prev);
    playSoftTickSound(audioEnabled);
  }, [audioEnabled]);

  const handleToggleViewMode = useCallback(() => {
    setViewModePref((prev) => (prev === 'single' ? 'spread' : 'single'));
    playSoftTickSound(audioEnabled);
  }, [audioEnabled]);

  return (
    <div className={`kiseki-app ${recallMode ? 'is-recall-active' : ''}`}>
      <div className="kiseki-desk-bg" aria-hidden="true" />

      <TopBar
        currentPage={currentPage}
        activeChapter={activeChapter}
        masteredCount={mastered.size}
        totalPages={BOOK_PAGES.length}
        recallMode={recallMode}
        theme={theme}
        audioEnabled={audioEnabled}
        isSpreadMode={isSpreadMode}
        isDesktop={isDesktop}
        currentSpreadBookmarked={currentSpreadBookmarked}
        currentSpreadMastered={currentSpreadMastered}
        onGoCover={() => handlePageChange(0, 'prev')}
        onOpenSearch={(tab = 'search') => setSearchState({ open: true, tab })}
        onToggleRecall={handleToggleRecall}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onToggleAudio={() => setAudioEnabled((a) => !a)}
        onToggleViewMode={handleToggleViewMode}
        onToggleCurrentBookmark={handleToggleCurrentBookmark}
        onToggleCurrentMastered={handleToggleCurrentMastered}
      />

      {recallMode && (
        <div className="kiseki-recall-banner" role="status">
          <span>
            <strong>Chế độ Che công thức</strong> — Chạm vào từng khung che để tự kiểm tra trước khi xem đáp án.
          </span>
          <button type="button" onClick={handleToggleRecall}>
            Tắt
          </button>
        </div>
      )}

      <main className="kiseki-main" role="main">
        <FlipBook
          pagesByNumber={PAGES_BY_NUMBER}
          currentPage={currentPage}
          isSpreadMode={isSpreadMode}
          recallMode={recallMode}
          bookmarks={bookmarks}
          mastered={mastered}
          lastSavedPage={lastSavedPage}
          notesCount={notesCount}
          activeChapterId={activeChapter?.id ?? null}
          audioEnabled={audioEnabled}
          onPageChange={handlePageChange}
          onToggleBookmark={toggleBookmark}
          onToggleMastered={toggleMastered}
          onZoomPage={(pg) => setZoomedPage(pg)}
          onRevealToggle={() => playSoftTickSound(audioEnabled)}
          onNotesChange={setNotesCount}
          disableKeyboard={searchState.open || zoomedPage !== null}
        />
      </main>

      <SearchModal
        isOpen={searchState.open}
        initialTab={searchState.tab}
        pages={BOOK_PAGES}
        bookmarks={bookmarks}
        mastered={mastered}
        onClose={() => setSearchState((prev) => ({ ...prev, open: false }))}
        onSelectPage={(pg) =>
          handlePageChange(pg, pg >= currentPage ? 'next' : 'prev')
        }
      />

      <PageZoomModal
        page={zoomedPage}
        allPages={BOOK_PAGES}
        recallMode={recallMode}
        bookmarks={bookmarks}
        mastered={mastered}
        onClose={() => setZoomedPage(null)}
        onSelectPage={(pg) => setZoomedPage(pg)}
        onToggleBookmark={toggleBookmark}
        onToggleMastered={toggleMastered}
        onNavigatePage={(pg) =>
          handlePageChange(pg, pg >= currentPage ? 'next' : 'prev')
        }
        onRevealToggle={() => playSoftTickSound(audioEnabled)}
        onNotesChange={setNotesCount}
      />
    </div>
  );
};

export default App;

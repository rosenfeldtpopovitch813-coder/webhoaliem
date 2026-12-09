export type ThemeMode = 'light' | 'dark';
export type ViewModePref = 'auto' | 'spread' | 'single';

export interface PersonalNote {
  id: string;
  title: string;
  content: string;
  tag: string;
  updatedAt: number;
}

const KEYS = {
  theme: 'kiseki:theme:v2',
  mastered: 'kiseki:mastered:v2',
  bookmarks: 'kiseki:bookmarks:v2',
  audio: 'kiseki:audio:v2',
  viewMode: 'kiseki:viewMode:v2',
  lastPage: 'kiseki:lastPage:v2',
  notes: 'kiseki:notes:v2',
} as const;

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export const storage = {
  getTheme(): ThemeMode {
    const saved = safeGet<ThemeMode | null>(KEYS.theme, null);
    if (saved === 'light' || saved === 'dark') return saved;
    return 'light';
  },
  setTheme(mode: ThemeMode): void {
    safeSet(KEYS.theme, mode);
  },

  getMasteredPages(maxPage = 400): number[] {
    const arr = safeGet<unknown>(KEYS.mastered, []);
    if (!Array.isArray(arr)) return [];
    return arr.filter((n): n is number => typeof n === 'number' && n >= 2 && n <= maxPage);
  },
  setMasteredPages(pages: number[]): void {
    safeSet(KEYS.mastered, Array.from(new Set(pages)).sort((a, b) => a - b));
  },

  getBookmarks(maxPage = 400): number[] {
    const arr = safeGet<unknown>(KEYS.bookmarks, []);
    if (!Array.isArray(arr)) return [];
    return arr.filter((n): n is number => typeof n === 'number' && n >= 2 && n <= maxPage);
  },
  setBookmarks(pages: number[]): void {
    safeSet(KEYS.bookmarks, Array.from(new Set(pages)).sort((a, b) => a - b));
  },

  getAudioEnabled(): boolean {
    return safeGet<boolean>(KEYS.audio, true);
  },
  setAudioEnabled(enabled: boolean): void {
    safeSet(KEYS.audio, enabled);
  },

  getViewMode(): ViewModePref {
    const v = safeGet<string>(KEYS.viewMode, 'auto');
    if (v === 'auto' || v === 'spread' || v === 'single') return v;
    return 'auto';
  },
  setViewMode(mode: ViewModePref): void {
    safeSet(KEYS.viewMode, mode);
  },

  getLastPage(maxPage = 400): number {
    const p = safeGet<number>(KEYS.lastPage, 0);
    if (typeof p === 'number' && p >= 0 && p <= maxPage + 1) return p;
    return 0;
  },
  setLastPage(page: number): void {
    safeSet(KEYS.lastPage, page);
  },

  getNotes(): PersonalNote[] {
    const raw = safeGet<unknown>(KEYS.notes, null);
    if (Array.isArray(raw)) {
      return raw.filter(
        (item): item is PersonalNote =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as PersonalNote).id === 'string' &&
          typeof (item as PersonalNote).content === 'string'
      );
    }
    return [
      {
        id: 'starter-1',
        title: 'Thứ tự đặt u trong tích phân từng phần',
        content:
          'Ưu tiên đặt $u$: **Nhất lô — Nhì đa — Tam lượng — Tứ mũ**. Công thức: $$\\int u\\,dv = u\\cdot v - \\int v\\,du$$',
        tag: 'Tích phân',
        updatedAt: Date.now(),
      },
    ];
  },
  setNotes(notes: PersonalNote[]): void {
    safeSet(KEYS.notes, notes);
  },
};

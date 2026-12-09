import {
  CHAPTER_META,
  type BookPageData,
  type ChapterId,
  type ResolvedBookPage,
  type ResolvedChapterMeta,
} from '../types/book';
import { PART1_PAGES } from './part1-casio-ch1-ch2';
import { PART2_PAGES } from './part2-ch3-ch4';
import { PART3_PAGES } from './part3-ch5-ch8';

const COLOPHON_PAGE: BookPageData = {
  id: 'kiseki-colophon',
  chapterId: 'notes',
  chapterTitle: 'Sổ tay công thức cá nhân',
  sectionTag: 'LỜI NHẮN ÔN THI',
  title: 'Giữ nhịp ôn tập trước ngày thi',
  layout: 'standard',
  keywords: ['ôn tập', 'tổng kết', 'kế hoạch', 'luyện đề', 'kiseki', 'mẹo ôn thi'],
  blocks: [
    {
      type: 'section-header',
      badge: 'TỔNG KẾT',
      title: 'Ba nguyên tắc vàng trong tuần nước rút',
      subtitle: 'Tối ưu độ chính xác và tốc độ xử lý bài toán THPT',
      level: 2,
      accent: 'aizome',
    },
    {
      type: 'step-flow',
      direction: 'vertical',
      accent: 'aizome',
      steps: [
        {
          step: '01',
          title: 'Ôn ngược từ trang đã đánh dấu',
          detail:
            'Mở mục **Đánh dấu** trong hộp tìm kiếm (`Ctrl+K`) mỗi tối 15 phút để rà lại đúng các công thức dễ nhầm dấu hoặc hay quên điều kiện xác định.',
        },
        {
          step: '02',
          title: 'Luyện phản xạ với chế độ Che công thức',
          detail:
            'Bật **Che công thức** trên thanh công cụ, tự đọc nhẩm vế phải của công thức trước khi chạm mở để củng cố trí nhớ chủ động.',
        },
        {
          step: '03',
          title: 'Kết hợp tư duy hình học và Casio kiểm chứng',
          detail:
            'Dùng hình vẽ trực quan để định hướng lời giải, sau đó dùng **CALC / SOLVE / TABLE / VERIFY** để kiểm soát sai số tính toán.',
        },
      ],
    },
    {
      type: 'tip-box',
      kind: 'note',
      title: 'KISEKI — Quỹ Tích Toán Học THPT',
      content:
        'Trang bên phải là không gian ghi chép tự do có hỗ trợ công thức KaTeX. Hãy lưu lại những công thức giải nhanh hoặc lỗi sai cá nhân bạn vừa rút ra sau mỗi đề thi thử.',
    },
  ],
};

function assembleBookPages(): ResolvedBookPage[] {
  const combined: BookPageData[] = [...PART1_PAGES, ...PART2_PAGES, ...PART3_PAGES];

  // Ensure an exact even number of interior pages so every 2-page desktop spread is complete
  // (page 2 on left ... last odd page on right, placing the Notes pad cleanly on the final right page).
  if (combined.length % 2 === 1) {
    const lastIdx = combined.length - 1;
    const lastPage = combined[lastIdx];
    const hasNotesPad = lastPage?.blocks.some((b) => b.type === 'notes-pad');
    if (hasNotesPad) {
      combined.splice(lastIdx, 0, COLOPHON_PAGE);
    } else {
      combined.push(COLOPHON_PAGE);
    }
  }

  return combined.map((page, index) => ({
    ...page,
    pageNumber: index + 2,
  }));
}

export const BOOK_PAGES: ResolvedBookPage[] = assembleBookPages();
export const ALL_PAGES: ResolvedBookPage[] = BOOK_PAGES;

export const MIN_PAGE = 2;
export const MAX_PAGE = BOOK_PAGES.length > 0 ? BOOK_PAGES[BOOK_PAGES.length - 1].pageNumber : 2;
export const TOTAL_INTERIOR_PAGES = BOOK_PAGES.length;
export const TOTAL_SPREADS = Math.ceil(BOOK_PAGES.length / 2);
export const BACK_COVER_SPREAD = TOTAL_SPREADS + 1;
export const BACK_COVER_PAGE = MAX_PAGE + 1;

export const PAGES_BY_NUMBER: Map<number, ResolvedBookPage> = new Map(
  BOOK_PAGES.map((page) => [page.pageNumber, page])
);

export const PAGES_BY_ID: Map<string, ResolvedBookPage> = new Map(
  BOOK_PAGES.map((page) => [page.id, page])
);

export const RESOLVED_CHAPTERS: ResolvedChapterMeta[] = CHAPTER_META.map((meta) => {
  const matching = BOOK_PAGES.filter((p) => p.chapterId === meta.id);
  const startPage = matching[0]?.pageNumber ?? meta.startPage ?? MIN_PAGE;
  const endPage = matching[matching.length - 1]?.pageNumber ?? meta.endPage ?? startPage;
  return {
    ...meta,
    startPage,
    endPage,
  };
});

export const CHAPTER_BY_ID: Map<ChapterId, ResolvedChapterMeta> = new Map(
  RESOLVED_CHAPTERS.map((ch) => [ch.id, ch])
);

export const CHAPTER_START_PAGES: Record<ChapterId, number> = RESOLVED_CHAPTERS.reduce(
  (acc, ch) => {
    acc[ch.id] = ch.startPage;
    return acc;
  },
  {} as Record<ChapterId, number>
);

export const TOC_PAGE_NUMBER: number =
  BOOK_PAGES.find((p) => p.blocks.some((b) => b.type === 'toc-index'))?.pageNumber ?? 4;

export const NOTES_PAGE_NUMBER: number =
  BOOK_PAGES.find((p) => p.blocks.some((b) => b.type === 'notes-pad'))?.pageNumber ?? MAX_PAGE;

export function getChapterForPage(pageNumber: number): ResolvedChapterMeta | null {
  if (pageNumber < MIN_PAGE || pageNumber > MAX_PAGE) return null;
  const page = PAGES_BY_NUMBER.get(pageNumber);
  if (page) {
    const byId = CHAPTER_BY_ID.get(page.chapterId);
    if (byId) return byId;
  }
  return (
    RESOLVED_CHAPTERS.find((c) => pageNumber >= c.startPage && pageNumber <= c.endPage) ?? null
  );
}

export function resolveTocTarget(
  targetPageId?: string,
  chapterId?: ChapterId,
  fallbackPage?: number
): number {
  if (targetPageId) {
    const byId = PAGES_BY_ID.get(targetPageId);
    if (byId) return byId.pageNumber;
  }
  if (chapterId) {
    const ch = CHAPTER_BY_ID.get(chapterId);
    if (ch) return ch.startPage;
  }
  if (typeof fallbackPage === 'number' && !Number.isNaN(fallbackPage)) {
    return Math.max(MIN_PAGE, Math.min(MAX_PAGE, fallbackPage));
  }
  return MIN_PAGE;
}

export { CHAPTER_META };

/**
 * KISEKI — Quỹ Tích Toán Học (Sổ Tay Toán THPT)
 * Canonical TypeScript contract shared across content data, SVG diagrams, and flipbook engine.
 */

export type ChapterId =
  | 'intro'
  | 'casio'
  | 'ch1'
  | 'ch2'
  | 'ch3'
  | 'ch4'
  | 'ch5'
  | 'ch6'
  | 'ch7'
  | 'ch8'
  | 'notes';

/** Authentic Japanese print editorial 4-ink palette (Aizome, Vermilion, Pine, Ochre, Sumi). */
export type AccentColor = 'aizome' | 'vermilion' | 'pine' | 'ochre' | 'sumi';

export const ALL_DIAGRAM_IDS = [
  // Trig & Exp (7)
  'trig-opposite',
  'trig-complementary',
  'trig-supplementary',
  'trig-plus-pi',
  'trig-special-circle',
  'pendulum-harmonic',
  'exp-decay-curve',
  // Limits, Derivatives & Graphs (17)
  'continuity-graph',
  'tangent-line',
  'monotonicity-curve',
  'extrema-curve',
  'minmax-segment',
  'asymptotes-horizontal',
  'asymptotes-vertical',
  'asymptotes-oblique',
  'cubic-shapes',
  'rational-1-1',
  'rational-2-1',
  'transform-translate',
  'transform-reflect',
  'transform-abs-fx',
  'transform-f-absx',
  'open-box-3d',
  'epidemic-curve',
  // Integrals & Volumes (9)
  'physics-sva-cycle',
  'integral-area-basic',
  'integral-odd-even',
  'integral-area-cases',
  'quick-parabola-ellipse',
  'volume-slice-sx',
  'volume-revolution-ox-oy',
  'special-volumes-6',
  'ellipse-garden',
  // 3D Geometry (10)
  'space-angle-lines',
  'space-angle-line-plane',
  'space-angle-planes',
  'space-perp-relations',
  'space-distances',
  'pyramid-angles-dist',
  'plane-areas-shapes',
  'polyhedra-volumes',
  'coord-method-intro',
  'coord-6-shapes',
  // Vectors & Oxyz (8)
  'vector-rules',
  'vector-oxyz-axes',
  'cross-product-areas-vols',
  'plane-equation-intercept',
  'plane-dist-rel',
  'line-3d-relations',
  'line-positions-angles',
  'sphere-positions',
  // Stats & Prob (5)
  'stats-quartiles-range',
  'comb-rules-flow',
  'prob-venn-events',
  'prob-tree-diagram',
  'prob-total-bayes-venn',
] as const;

export type DiagramId = (typeof ALL_DIAGRAM_IDS)[number];

export interface FormulaItem {
  label?: string;
  /** Pure KaTeX LaTeX expression (without surrounding $ delimiters). */
  latex: string;
  /** Domain or validity condition; supports Vietnamese + inline $...$. */
  condition?: string;
  /** Concise explanation; supports Vietnamese + inline $...$. */
  note?: string;
  /** Emphasize high-yield exam formula with crisp ink rule. */
  highlight?: boolean;
  /** Short editorial marker such as "Trọng tâm", "Mở rộng". */
  tag?: string;
  /** Optional hint shown when Flashcard Recall Mode masks the RHS. */
  recallHint?: string;
}

export interface MistakePair {
  /** Incorrect formula or common misconception (supports inline $...$). */
  wrong: string;
  /** Corrected formula or rule (supports inline $...$). */
  right: string;
  /** Brief reason why the mistake happens. */
  explanation?: string;
}

export interface CasioStep {
  label?: string;
  /** Physical Casio fx-580VN X keycap sequence, e.g. ["SHIFT", "STO", "A"]. */
  keys: string[];
  /** Step explanation (supports inline $...$). */
  description?: string;
  /** Optional single-line LCD screen preview for this step. */
  screen?: string;
  /** Optional multi-line monochrome LCD readout lines. */
  screenLines?: string[];
}

export interface VariationYCell {
  /** KaTeX expression at this point, e.g. "-\\infty", "3", "-1". */
  value?: string;
  /** Vertical placement for point values to form authentic slopes. */
  position?: 'top' | 'middle' | 'bottom';
  /** Diagonal monotonicity arrow inside an interval column. */
  arrow?: 'up' | 'down' | 'none';
  /** Draws the double vertical bar || at a discontinuity point. */
  discontinuity?: boolean;
  /** Value/limit on the left side of a discontinuity bar. */
  leftLimit?: string;
  /** Value/limit on the right side of a discontinuity bar. */
  rightLimit?: string;
  /** Optional short marker such as "CĐ", "CT", "Max", "Min". */
  label?: string;
}

export interface FlowStep {
  step?: string;
  title: string;
  detail?: string;
  latex?: string;
}

export interface TocIndexSubItem {
  label: string;
  /** Optional target page id resolved dynamically from assembled BOOK_PAGES. */
  targetPageId?: string;
  /** Optional fallback page number if targetPageId is not specified. */
  page?: number;
}

export interface TocIndexEntry {
  chapterId: ChapterId;
  code: string;
  title: string;
  subtitle?: string;
  /** Optional target page id; defaults dynamically to the chapter's first page. */
  targetPageId?: string;
  /** Optional explicit page / range; computed dynamically when omitted. */
  page?: number;
  pageRange?: string;
  accent?: AccentColor;
  subtopics?: TocIndexSubItem[];
}

export interface SectionHeaderBlock {
  type: 'section-header';
  badge?: string;
  title: string;
  subtitle?: string;
  level?: 1 | 2 | 3;
  accent?: AccentColor;
}

/**
 * Clean, border-matted Japanese print art plate.
 * Strictly renders unobstructed artwork with ZERO overlaid text, badges, or captions.
 */
export interface AnimeBannerBlock {
  type: 'anime-banner';
  /** Asset path under public/, e.g. "./images/ch1-trig-log.png". */
  image: string;
  alt: string;
  variant?: 'plate' | 'compact' | 'opener';
}

export interface FormulaGridBlock {
  type: 'formula-grid';
  title?: string;
  subtitle?: string;
  columns?: 1 | 2 | 3;
  accent?: AccentColor;
  items: FormulaItem[];
}

export interface ConceptCardBlock {
  type: 'concept-card';
  title?: string;
  badge?: string;
  accent?: AccentColor;
  /** Main prose explanation; supports Vietnamese + inline $...$ / display $$...$$. */
  body?: string;
  /** Scannable bullet points; each supports inline $...$. */
  bullets?: string[];
  /** Optional single highlighted pure-KaTeX formula. */
  formula?: string;
  /** Optional list of structured formulas inside the block. */
  formulas?: FormulaItem[];
  note?: string;
  diagramId?: DiagramId;
  diagramCaption?: string;
}

export interface TipBoxBlock {
  type: 'tip-box';
  kind: 'meo' | 'chuy' | 'poem' | 'mistake' | 'senpai' | 'note';
  title?: string;
  /** Prose or verse text (supports \n line breaks and inline $...$). */
  content?: string;
  /** Optional stanza lines or bulleted quick tips. */
  lines?: string[];
  /** Optional featured pure-KaTeX formula. */
  formula?: string;
  /** Wrong-vs-right pairs used when kind === 'mistake'. */
  pairs?: MistakePair[];
}

export interface ExampleBoxBlock {
  type: 'example-box';
  badge?: string;
  title?: string;
  /** Problem prompt (supports Vietnamese + inline $...$). */
  problem: string;
  given?: string[];
  /** Ordered worked-solution steps (supports inline $...$ & display $$...$$). */
  steps?: string[];
  /** Optional prose solution when not broken into numbered steps. */
  solution?: string;
  /** Highlighted final answer (supports inline $...$). */
  answer?: string;
  diagramId?: DiagramId;
  diagramCaption?: string;
  tip?: string;
}

export interface CasioGuideBlock {
  type: 'casio-guide';
  title: string;
  badge?: string;
  purpose?: string;
  /** Quick summary keycap combo. */
  keys?: string[];
  steps: CasioStep[];
  lcdDisplay?: {
    mode?: string;
    expression?: string;
    result?: string;
    lines?: string[];
  };
  example?: {
    problem: string;
    steps?: CasioStep[];
    result?: string;
  };
  note?: string;
}

export interface ComparisonTableBlock {
  type: 'comparison-table';
  title?: string;
  subtitle?: string;
  headers: string[];
  rows: string[][];
  highlightCol?: number;
  compact?: boolean;
  footnote?: string;
  accent?: AccentColor;
}

export interface VariationTableBlock {
  type: 'variation-table';
  title?: string;
  /** Defaults to "x". */
  xLabel?: string;
  /** Defaults to "y'". */
  derivativeLabel?: string;
  /** Defaults to "y". */
  functionLabel?: string;
  /** Alternating point & interval columns, e.g. ["-\\infty", "", "1", "", "+\\infty"]. */
  xValues: string[];
  /** Sign/zero/discontinuity ("||") aligned 1:1 with xValues. */
  derivativeRow: string[];
  /** Values/arrows aligned 1:1 with xValues. */
  functionRow: VariationYCell[];
  conclusion?: string;
}

export interface DiagramBlock {
  type: 'diagram';
  diagramId: DiagramId;
  title?: string;
  caption?: string;
  height?: number;
  compact?: boolean;
  notes?: string[];
}

export interface StepFlowBlock {
  type: 'step-flow';
  title?: string;
  direction?: 'vertical' | 'horizontal';
  accent?: AccentColor;
  steps: FlowStep[];
  footnote?: string;
}

export interface TocIndexBlock {
  type: 'toc-index';
  title?: string;
  subtitle?: string;
  entries: TocIndexEntry[];
}

export interface NotesPadBlock {
  type: 'notes-pad';
  title?: string;
  subtitle?: string;
  placeholder?: string;
  prompts?: string[];
}

export type ContentBlock =
  | SectionHeaderBlock
  | AnimeBannerBlock
  | FormulaGridBlock
  | ConceptCardBlock
  | TipBoxBlock
  | ExampleBoxBlock
  | CasioGuideBlock
  | ComparisonTableBlock
  | VariationTableBlock
  | DiagramBlock
  | StepFlowBlock
  | TocIndexBlock
  | NotesPadBlock;

export type PageLayout = 'standard' | 'two-col' | 'opener' | 'toc' | 'notes';

export interface BookPageData {
  /** Stable unique identifier for dynamic TOC links and pagination. */
  id: string;
  /** Dynamically assigned (2..N) by src/data/index.ts after assembling all pages. */
  pageNumber?: number;
  chapterId: ChapterId;
  chapterTitle: string;
  sectionTag?: string;
  title?: string;
  layout?: PageLayout;
  blocks: ContentBlock[];
  keywords: string[];
}

export interface ResolvedBookPage extends BookPageData {
  pageNumber: number;
}

export interface ChapterMeta {
  id: ChapterId;
  shortLabel: string;
  title: string;
  subtitle?: string;
  /** Dynamically populated by src/data/index.ts from assembled BOOK_PAGES. */
  startPage?: number;
  endPage?: number;
  accent: AccentColor;
  accentHex: string;
  bannerImage?: string;
}

export interface ResolvedChapterMeta extends ChapterMeta {
  startPage: number;
  endPage: number;
}

export const CHAPTER_META: ChapterMeta[] = [
  {
    id: 'intro',
    shortLabel: 'Mở đầu',
    title: 'Mở đầu & Mục lục chuyên đề',
    subtitle: 'Phương pháp học & hướng dẫn sử dụng',
    accent: 'aizome',
    accentHex: '#1D3557',
    bannerImage: './images/intro-study.png',
  },
  {
    id: 'casio',
    shortLabel: 'Casio',
    title: 'Phần 1: Kĩ năng CASIO fx-580VN X',
    subtitle: 'STO · CALC · SOLVE · TABLE · VERIFY · VECTƠ',
    accent: 'pine',
    accentHex: '#2A624B',
    bannerImage: './images/ch-casio.png',
  },
  {
    id: 'ch1',
    shortLabel: 'C1',
    title: 'Chủ đề 1: Lượng giác, Mũ & Lôgarit',
    subtitle: 'Phương trình & Bất phương trình',
    accent: 'vermilion',
    accentHex: '#B8332A',
    bannerImage: './images/ch1-trig-log.png',
  },
  {
    id: 'ch2',
    shortLabel: 'C2',
    title: 'Chủ đề 2: Dãy số, CSC & CSN',
    subtitle: 'Cấp số cộng · Cấp số nhân · Bài toán thực tế',
    accent: 'ochre',
    accentHex: '#A16218',
    bannerImage: './images/ch2-sequences.png',
  },
  {
    id: 'ch3',
    shortLabel: 'C3',
    title: 'Chủ đề 3: Giới hạn, Hàm số & Đồ thị',
    subtitle: 'Đạo hàm · Đơn điệu · Cực trị · Tiệm cận · Biến đổi',
    accent: 'aizome',
    accentHex: '#1D3557',
    bannerImage: './images/ch3-calculus-graphs.png',
  },
  {
    id: 'ch4',
    shortLabel: 'C4',
    title: 'Chủ đề 4: Nguyên hàm & Tích phân',
    subtitle: 'Diện tích hình phẳng · Thể tích khối tròn xoay',
    accent: 'pine',
    accentHex: '#2A624B',
    bannerImage: './images/ch4-integrals.png',
  },
  {
    id: 'ch5',
    shortLabel: 'C5',
    title: 'Chủ đề 5: Hình học không gian',
    subtitle: 'Góc · Khoảng cách · Thể tích · Tọa độ hóa',
    accent: 'ochre',
    accentHex: '#A16218',
    bannerImage: './images/ch5-3d-geometry.png',
  },
  {
    id: 'ch6',
    shortLabel: 'C6',
    title: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    subtitle: 'Tích có hướng · Mặt phẳng · Đường thẳng · Mặt cầu',
    accent: 'aizome',
    accentHex: '#1D3557',
    bannerImage: './images/ch6-vectors.png',
  },
  {
    id: 'ch7',
    shortLabel: 'C7',
    title: 'Chủ đề 7: Một số yếu tố thống kê',
    subtitle: 'Mẫu số liệu ghép nhóm · Tứ phân vị · Độ lệch chuẩn',
    accent: 'pine',
    accentHex: '#2A624B',
    bannerImage: './images/ch78-stats-prob.png',
  },
  {
    id: 'ch8',
    shortLabel: 'C8',
    title: 'Chủ đề 8: Một số yếu tố xác suất',
    subtitle: 'Tổ hợp · Xác suất có điều kiện · Toàn phần · Bayes',
    accent: 'vermilion',
    accentHex: '#B8332A',
    bannerImage: './images/ch78-stats-prob.png',
  },
  {
    id: 'notes',
    shortLabel: 'Ghi chú',
    title: 'Sổ tay công thức cá nhân',
    subtitle: 'Ghi chú tự do có xem trước KaTeX',
    accent: 'sumi',
    accentHex: '#5C574F',
  },
];

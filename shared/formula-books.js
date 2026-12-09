// Registry of standalone Formula Books for Sổ tay -> Công thức & Persistent Lookup Popup.
// 0 DOM dependencies — shared across Handbook UI, Floating Popup, and Node verification suite.

export const FORMULA_BOOKS = Object.freeze([
  Object.freeze({
    id: 'math',
    subject: 'Toán học',
    shortLabel: 'Toán',
    title: 'KISEKI — Quỹ Tích Toán Học THPT',
    edition: 'Sách lật trang 3D · 8 chuyên đề + Casio fx-580VN X',
    status: 'ready',
    src: '/formula-books/math/index.html',
    coverImage: '/formula-books/math/images/cover.png',
    accent: '#1D3557',
    accentSoft: '#B8332A',
    summary: 'Trọn bộ công thức Toán THPT trình bày như quyển sách giấy Nhật Bản: 56 hình vẽ vector, hướng dẫn bấm máy Casio fx-580VN X, tìm kiếm Ctrl+K, đánh dấu trang và chế độ Che công thức để tự dò bài.',
    chapters: Object.freeze([
      'Casio fx-580VN X',
      'Lượng giác & Mũ – Log',
      'Dãy số & Giới hạn',
      'Khảo sát hàm số',
      'Nguyên hàm – Tích phân',
      'Hình học không gian & Oxyz',
      'Xác suất – Thống kê'
    ]),
    features: Object.freeze(['Lật trang 3D', '56 hình vẽ', 'Che công thức', 'Tìm kiếm Ctrl+K'])
  }),
  Object.freeze({
    id: 'physics',
    subject: 'Vật lý',
    shortLabel: 'Lý',
    title: 'Sổ tay Công thức Vật lý THPT',
    edition: 'Chuẩn GDPT 2018 · Đang biên soạn',
    status: 'coming-soon',
    src: '',
    coverImage: '',
    accent: '#0284c7',
    accentSoft: '#38bdf8',
    summary: 'Bộ công thức giải nhanh Vật lý 10–12: Vật lý nhiệt, Khí lí tưởng, Từ trường, Vật lý hạt nhân, Dao động điều hòa, Sóng cơ & Điện xoay chiều kèm sơ đồ trực quan.',
    chapters: Object.freeze([
      'Vật lý nhiệt & Khí lí tưởng',
      'Từ trường & Cảm ứng điện từ',
      'Vật lý hạt nhân',
      'Dao động & Sóng'
    ]),
    features: Object.freeze(['Sắp ra mắt'])
  }),
  Object.freeze({
    id: 'chemistry',
    subject: 'Hóa học',
    shortLabel: 'Hóa',
    title: 'Sổ tay Công thức Hóa học THPT · IUPAC',
    edition: 'Chuẩn GDPT 2018 · Danh pháp IUPAC · Đang biên soạn',
    status: 'coming-soon',
    src: '',
    coverImage: '',
    accent: '#0d9488',
    accentSoft: '#2dd4bf',
    summary: 'Tổng hợp phản ứng trọng tâm, công thức tính nhanh theo chuẩn IUPAC (acid, base, ester, lipid, carbohydrate, amine, peptide, pin điện hóa & điện phân, 24,79 L/mol ở đkc).',
    chapters: Object.freeze([
      'Ester – Lipid & Carbohydrate',
      'Amine – Amino acid – Peptide',
      'Pin điện hóa & Điện phân',
      'Kim loại & Phức chất'
    ]),
    features: Object.freeze(['Sắp ra mắt'])
  }),
  Object.freeze({
    id: 'biology',
    subject: 'Sinh học',
    shortLabel: 'Sinh',
    title: 'Sổ tay Công thức Sinh học THPT',
    edition: 'Chuẩn GDPT 2018 · Đang biên soạn',
    status: 'coming-soon',
    src: '',
    coverImage: '',
    accent: '#15803d',
    accentSoft: '#4ade80',
    summary: 'Hệ thống công thức giải nhanh cơ chế di truyền phân tử (DNA, RNA, phiên mã, dịch mã), quy luật di truyền Mendel, liên kết – hoán vị gen, di truyền quần thể Hardy–Weinberg & sinh thái học.',
    chapters: Object.freeze([
      'DNA – Phiên mã – Dịch mã',
      'Quy luật di truyền & Phả hệ',
      'Di truyền quần thể',
      'Tiến hóa & Sinh thái học'
    ]),
    features: Object.freeze(['Sắp ra mắt'])
  }),
  Object.freeze({
    id: 'english',
    subject: 'Tiếng Anh',
    shortLabel: 'Anh',
    title: 'Sổ tay Ngữ pháp & Collocations THPT',
    edition: 'Luyện thi THPT Quốc gia · Đang biên soạn',
    status: 'coming-soon',
    src: '',
    coverImage: '',
    accent: '#7c3aed',
    accentSoft: '#a78bfa',
    summary: 'Bản đồ công thức 12 thì, câu bị động, mệnh đề quan hệ, câu điều kiện – giả định, đảo ngữ, cụm động từ (Phrasal Verbs), Idioms và Collocations tần suất cao trong đề thi.',
    chapters: Object.freeze([
      '12 thì & Sự phối thì',
      'Mệnh đề & Câu điều kiện',
      'Đảo ngữ & So sánh',
      'Phrasal Verbs & Collocations'
    ]),
    features: Object.freeze(['Sắp ra mắt'])
  })
]);

export function getFormulaBookById(id) {
  return FORMULA_BOOKS.find((b) => b.id === id) || null;
}

export function getReadyFormulaBooks() {
  return FORMULA_BOOKS.filter((b) => b.status === 'ready' && Boolean(b.src));
}

export function clampPopupGeometry({ x, y, w, h }, viewportW = 1280, viewportH = 800) {
  const vw = Math.max(320, Number(viewportW) || 1280);
  const vh = Math.max(360, Number(viewportH) || 800);
  const minW = Math.min(360, vw - 16);
  const minH = Math.min(400, vh - 16);
  const maxW = Math.max(minW, vw - 16);
  const maxH = Math.max(minH, vh - 16);

  const cw = Math.round(Math.max(minW, Math.min(maxW, Number(w) || 540)));
  const ch = Math.round(Math.max(minH, Math.min(maxH, Number(h) || 680)));
  const maxX = Math.max(8, vw - cw - 8);
  const maxY = Math.max(8, vh - ch - 8);
  const cx = Math.round(Math.max(8, Math.min(maxX, Number.isFinite(Number(x)) ? Number(x) : maxX - 16)));
  const cy = Math.round(Math.max(8, Math.min(maxY, Number.isFinite(Number(y)) ? Number(y) : Math.max(12, Math.round((vh - ch) / 2)))));

  return { x: cx, y: cy, w: cw, h: ch };
}

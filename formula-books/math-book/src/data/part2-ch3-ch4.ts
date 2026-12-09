import type { BookPageData } from '../types/book';

export const PART2_PAGES: BookPageData[] = [
  // =========================================================================
  // CHỦ ĐỀ 3: GIỚI HẠN, HÀM SỐ VÀ ĐỒ THỊ
  // =========================================================================

  // -------------------------------------------------------------------------
  // Mở đầu Chủ đề 3 & Giới hạn cơ bản của dãy số
  // -------------------------------------------------------------------------
  {
    id: 'ch3-limits-seq',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'I. Giới hạn · 1. Dãy số',
    title: 'Giới hạn của dãy số',
    layout: 'opener',
    blocks: [
      {
        type: 'anime-banner',
        image: './images/ch3-calculus-graphs.png',
        alt: 'Minh họa Chủ đề 3 Giới hạn, Hàm số và Đồ thị',
        variant: 'opener',
      },
      {
        type: 'section-header',
        badge: 'Chủ đề 3 · I. Giới hạn',
        title: '1. Giới hạn của dãy số',
        subtitle: 'Các giới hạn hữu hạn và vô cực nền tảng của dãy số',
        level: 1,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        title: 'Một số giới hạn thường dùng',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Nghịch đảo lũy thừa',
            latex: "\\lim_{n \\to +\\infty} \\frac{1}{n^k} = 0",
            condition: "$\\forall k \\in \\mathbb{N}^*$",
            highlight: true,
          },
          {
            label: 'Lũy thừa cơ số bé hơn 1',
            latex: "\\lim_{n \\to +\\infty} q^n = 0",
            condition: "$\\forall |q| < 1$",
            highlight: true,
          },
          {
            label: 'Giới hạn hằng số',
            latex: "\\lim_{n \\to +\\infty} c = c",
            note: '$c$ là hằng số',
          },
          {
            label: 'Nguyên lí kẹp về 0',
            latex: "\\begin{cases} |u_n| \\le v_n \\\\ \\lim v_n = 0 \\end{cases} \\Rightarrow \\lim u_n = 0",
            condition: "$\\forall n \\ge 1$",
          },
        ],
      },
      {
        type: 'formula-grid',
        title: 'Giới hạn vô cực của dãy số',
        columns: 2,
        accent: 'vermilion',
        items: [
          {
            latex: "\\lim_{n \\to +\\infty} n^k = +\\infty",
            condition: '$k$ nguyên dương',
          },
          {
            latex: "\\lim_{n \\to +\\infty} q^n = +\\infty",
            condition: '$q > 1$',
          },
        ],
      },
    ],
    keywords: [
      'giới hạn',
      'dãy số',
      'giới hạn vô cực',
      'nguyên lí kẹp',
      'chủ đề 3',
    ],
  },

  // -------------------------------------------------------------------------
  // Quy tắc tính giới hạn dãy số & Tổng CSN lùi vô hạn
  // -------------------------------------------------------------------------
  {
    id: 'ch3-limits-seq-rules',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'I. Giới hạn · 1. Dãy số',
    title: 'Quy tắc tính giới hạn dãy số',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: '1. Dãy số',
        title: 'Một số quy tắc tính giới hạn dãy số',
        subtitle: 'Nếu $\\lim_{n \\to +\\infty} u_n = a$ và $\\lim_{n \\to +\\infty} v_n = b$ thì:',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          { latex: "\\lim_{n \\to +\\infty} (u_n \\pm v_n) = a \\pm b" },
          { latex: "\\lim_{n \\to +\\infty} (u_n \\cdot v_n) = a \\cdot b" },
          { latex: "\\lim_{n \\to +\\infty} \\frac{u_n}{v_n} = \\frac{a}{b}", condition: '$b \\ne 0$' },
          { latex: "\\lim_{n \\to +\\infty} (c \\cdot u_n) = c \\cdot a", note: '$c$ là hằng số' },
          { latex: "\\lim_{n \\to +\\infty} \\sqrt{u_n} = \\sqrt{a}", condition: '$a \\ge 0$' },
          { latex: "\\lim_{n \\to +\\infty} |u_n| = |a|" },
        ],
      },
      {
        type: 'concept-card',
        title: 'Tổng cấp số nhân lùi vô hạn',
        badge: 'Trọng tâm',
        accent: 'ochre',
        formula: "S = u_1 + u_1 q + \\dots + u_1 q^n + \\dots = \\frac{u_1}{1 - q} \\quad (|q| < 1)",
        note: 'Điều kiện hội tụ bắt buộc: công bội thỏa mãn $|q| < 1$.',
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Kĩ thuật chia bậc cao nhất',
        content: 'Với phân thức đa thức bậc $n$ hoặc hàm mũ $a^n$, chia cả tử và mẫu cho lũy thừa $n^k$ (hoặc cơ số lớn nhất $a^n$) để khử dạng vô định $\\frac{\\infty}{\\infty}$.',
      },
    ],
    keywords: [
      'quy tắc tính giới hạn dãy số',
      'cấp số nhân lùi vô hạn',
      'tổng vô hạn',
      'dạng vô định',
    ],
  },

  // -------------------------------------------------------------------------
  // Quy tắc tính giới hạn hàm số
  // -------------------------------------------------------------------------
  {
    id: 'ch3-limits-func-rules',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'I. Giới hạn · 2. Hàm số',
    title: 'Quy tắc tính giới hạn hàm số',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: '2. Hàm số',
        title: 'Một số quy tắc tính giới hạn hàm số',
        subtitle: 'Giả sử $\\lim_{x \\to x_0} f(x) = L$ và $\\lim_{x \\to x_0} g(x) = M$ ($L, M \\in \\mathbb{R}$):',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          { latex: "\\lim_{x \\to x_0} [f(x) \\pm g(x)] = L \\pm M" },
          { latex: "\\lim_{x \\to x_0} [f(x) \\cdot g(x)] = L \\cdot M" },
          { latex: "\\lim_{x \\to x_0} \\frac{f(x)}{g(x)} = \\frac{L}{M}", condition: '$M \\ne 0$' },
          { latex: "\\lim_{x \\to x_0} |f(x)| = |L|" },
          { latex: "\\lim_{x \\to x_0} \\sqrt[3]{f(x)} = \\sqrt[3]{L}" },
          { latex: "\\lim_{x \\to x_0} \\sqrt{f(x)} = \\sqrt{L}", condition: '$L \\ge 0$' },
          { latex: "\\lim_{x \\to x_0} [c \\cdot f(x)] = cL", note: '$c$ là hằng số' },
        ],
      },
      {
        type: 'tip-box',
        kind: 'chuy',
        title: 'Chú ý mở rộng miền tiến tới',
        content: 'Toàn bộ các quy tắc trên vẫn giữ nguyên tính đúng đắn khi thay $x \\to x_0$ bởi $x \\to +\\infty$ hoặc $x \\to -\\infty$.',
      },
    ],
    keywords: [
      'giới hạn hàm số',
      'quy tắc tính giới hạn',
      'x tiến tới vô cực',
    ],
  },

  // -------------------------------------------------------------------------
  // Giới hạn đặc biệt & Giới hạn một bên
  // -------------------------------------------------------------------------
  {
    id: 'ch3-limits-special',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'I. Giới hạn · 2. Hàm số',
    title: 'Giới hạn đặc biệt & Giới hạn một bên',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: '2. Hàm số',
        title: 'Một vài giới hạn đặc biệt',
        subtitle: 'Với hằng số $c$ và mọi số nguyên dương $n, k$:',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 3,
        accent: 'aizome',
        items: [
          { latex: "\\lim_{x \\to x_0} c = c" },
          { latex: "\\lim_{x \\to x_0} x = x_0" },
          { latex: "\\lim_{x \\to 0^-} \\frac{1}{x} = -\\infty" },
          { latex: "\\lim_{x \\to 0^+} \\frac{1}{x} = +\\infty" },
          { latex: "\\lim_{x \\to \\pm\\infty} \\frac{c}{x^k} = 0", highlight: true },
          { latex: "\\lim_{x \\to +\\infty} x^k = +\\infty" },
        ],
      },
      {
        type: 'formula-grid',
        title: 'Dấu lũy thừa khi $x \\to -\\infty$ & Giới hạn một bên',
        columns: 1,
        accent: 'vermilion',
        items: [
          {
            label: 'Lũy thừa bậc chẵn / lẻ khi $x \\to -\\infty$',
            latex: "\\lim_{x \\to -\\infty} x^k = \\begin{cases} +\\infty, & \\forall k = 2n \\\\ -\\infty, & \\forall k = 2n + 1 \\end{cases}",
          },
          {
            label: 'Điều kiện tồn tại giới hạn hữu hạn tại $x_0$',
            latex: "\\lim_{x \\to x_0} f(x) = L \\iff \\lim_{x \\to x_0^-} f(x) = \\lim_{x \\to x_0^+} f(x) = L",
            highlight: true,
            tag: 'Trọng tâm',
          },
        ],
      },
    ],
    keywords: [
      'giới hạn đặc biệt',
      'giới hạn một bên',
      'giới hạn trái',
      'giới hạn phải',
    ],
  },

  // -------------------------------------------------------------------------
  // Sự liên tục của hàm số
  // -------------------------------------------------------------------------
  {
    id: 'ch3-continuity',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'I. Giới hạn · Sự liên tục',
    title: 'Sự liên tục của hàm số',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Sự liên tục',
        title: 'Sự liên tục của hàm số tại $x = x_0$',
        subtitle: 'Giả sử $y = f(x)$ xác định trên $(a; b)$ và $x_0 \\in (a; b)$',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'concept-card',
        title: 'Tiêu chuẩn liên tục tại điểm $x_0$',
        accent: 'pine',
        formula: "y = f(x) \\text{ liên tục tại } x = x_0 \\iff \\lim_{x \\to x_0} f(x) = f(x_0)",
        note: 'Khi hàm cho bởi nhiều công thức, cần tách giới hạn trái $\\lim_{x \\to x_0^-} f(x)$ và giới hạn phải $\\lim_{x \\to x_0^+} f(x)$.',
        diagramId: 'continuity-graph',
        diagramCaption: 'Minh họa đồ thị hàm số bị gián đoạn tại điểm $x_0$',
      },
      {
        type: 'step-flow',
        title: 'Quy trình 3 bước xét tính liên tục',
        direction: 'horizontal',
        accent: 'pine',
        steps: [
          { step: 'Bước 1', title: 'Tính $f(x_0)$', detail: 'Kiểm tra $x_0 \\in D$ và tính $f(x_0)$.' },
          { step: 'Bước 2', title: 'Tính giới hạn', detail: 'Tính $\\lim_{x \\to x_0} f(x)$ (tách trái/phải nếu cần).' },
          { step: 'Bước 3', title: 'So sánh', detail: 'So sánh $\\lim_{x \\to x_0} f(x)$ với $f(x_0)$ để kết luận.' },
        ],
      },
    ],
    keywords: [
      'sự liên tục',
      'hàm số liên tục',
      'gián đoạn',
      'giới hạn trái phải',
    ],
  },

  // -------------------------------------------------------------------------
  // Đạo hàm: Ý nghĩa vật lí & hình học
  // -------------------------------------------------------------------------
  {
    id: 'ch3-derivative-meaning',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'II. Đạo hàm',
    title: 'Ý nghĩa vật lí và hình học của đạo hàm',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II. Đạo hàm',
        title: "Ý nghĩa của đạo hàm $y' = f'(x)$",
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        title: '1. Ý nghĩa vật lí (chuyển động theo thời gian $t$)',
        columns: 3,
        accent: 'ochre',
        items: [
          { label: 'Quãng đường', latex: "s(t)" },
          { label: 'Vận tốc tức thời', latex: "v(t) = s'(t)", highlight: true },
          { label: 'Gia tốc tức thời', latex: "a(t) = v'(t) = s''(t)", highlight: true },
        ],
      },
      {
        type: 'concept-card',
        title: '2. Ý nghĩa hình học — Phương trình tiếp tuyến',
        badge: 'Hình học',
        accent: 'aizome',
        body: 'Phương trình tiếp tuyến của đồ thị $(C): y = f(x)$ tại điểm $M_0(x_0; f(x_0))$:',
        formula: "y = f'(x_0)\\cdot (x - x_0) + f(x_0)",
        note: "Hệ số góc của tiếp tuyến tại $M_0$ là $k = f'(x_0)$.",
        diagramId: 'tangent-line',
        diagramCaption: 'Tiếp tuyến $M_0T$ của đồ thị $(C)$ tại tiếp điểm $M_0(x_0; f(x_0))$',
      },
    ],
    keywords: [
      'đạo hàm',
      'ý nghĩa vật lí',
      'ý nghĩa hình học',
      'phương trình tiếp tuyến',
      'hệ số góc tiếp tuyến',
      'vận tốc',
      'gia tốc',
    ],
  },

  // -------------------------------------------------------------------------
  // Bảng công thức đạo hàm — Hàm sơ cấp
  // -------------------------------------------------------------------------
  {
    id: 'ch3-derivative-basic',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'II. Đạo hàm · Bảng công thức',
    title: 'Bảng đạo hàm — Hàm sơ cấp',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Bảng công thức',
        title: 'Đạo hàm các hàm sơ cấp (theo biến $x$)',
        subtitle: '13 công thức gốc cần nắm chắc trước khi áp dụng cho hàm hợp',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          { latex: "(c)' = 0", note: '$c$ là hằng số' },
          { latex: "(x)' = 1" },
          { latex: "(x^n)' = n \\cdot x^{n-1}", highlight: true },
          { latex: "\\left(\\frac{1}{x}\\right)' = -\\frac{1}{x^2}" },
          { latex: "(\\sqrt{x})' = \\frac{1}{2\\sqrt{x}}", highlight: true },
          { latex: "(\\sin x)' = \\cos x" },
          { latex: "(\\cos x)' = -\\sin x" },
          { latex: "(\\tan x)' = \\frac{1}{\\cos^2 x}" },
          { latex: "(\\cot x)' = -\\frac{1}{\\sin^2 x}" },
          { latex: "(e^x)' = e^x" },
          { latex: "(a^x)' = a^x \\cdot \\ln a" },
          { latex: "(\\ln x)' = \\frac{1}{x}", highlight: true },
          { latex: "(\\log_a x)' = \\frac{1}{x \\ln a}" },
        ],
      },
    ],
    keywords: [
      'bảng công thức đạo hàm',
      'hàm sơ cấp',
      'đạo hàm lượng giác',
      'đạo hàm mũ',
      'đạo hàm logarit',
    ],
  },

  // -------------------------------------------------------------------------
  // Bảng công thức đạo hàm — Hàm hợp
  // -------------------------------------------------------------------------
  {
    id: 'ch3-derivative-composite',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'II. Đạo hàm · Hàm hợp',
    title: 'Đạo hàm của hàm hợp',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Hàm hợp',
        title: "Quy tắc & Bảng đạo hàm hàm hợp $u = g(x)$",
        subtitle: "Với $y = f(u)$ và $u = g(x)$ ta có công thức dây chuyền: $y'_x = f'_u \\cdot u'_x$",
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'vermilion',
        items: [
          { latex: "(u^n)' = n \\cdot u' \\cdot u^{n-1}", highlight: true },
          { latex: "\\left(\\frac{1}{u}\\right)' = -\\frac{u'}{u^2}" },
          { latex: "(\\sqrt{u})' = \\frac{u'}{2\\sqrt{u}}", highlight: true },
          { latex: "(\\sin u)' = u' \\cdot \\cos u" },
          { latex: "(\\cos u)' = -u' \\cdot \\sin u" },
          { latex: "(\\tan u)' = \\frac{u'}{\\cos^2 u}" },
          { latex: "(\\cot u)' = -\\frac{u'}{\\sin^2 u}" },
          { latex: "(e^u)' = u' \\cdot e^u" },
          { latex: "(a^u)' = u' \\cdot a^u \\cdot \\ln a" },
          { latex: "(\\ln u)' = \\frac{u'}{u}", highlight: true },
          { latex: "(\\log_a u)' = \\frac{u'}{u \\ln a}" },
        ],
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Mẹo nhớ nhanh',
        content: "Từ bảng sơ cấp sang hàm hợp chỉ khác đúng một thao tác: thay $x \\to u$ và **nhân thêm $u'$**. Các hàm có chữ **co** ($\\cos, \\cot$) luôn mang dấu trừ $(-)$.",
      },
    ],
    keywords: [
      'đạo hàm hàm hợp',
      'quy tắc dây chuyền',
      'ln u',
      'log_a u',
      'nhân thêm u phẩy',
    ],
  },

  // -------------------------------------------------------------------------
  // Tính đơn điệu của hàm số
  // -------------------------------------------------------------------------
  {
    id: 'ch3-monotonicity',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'III. Tính đơn điệu',
    title: 'Tính đơn điệu của hàm số',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III. Tính đơn điệu',
        title: 'Tính đơn điệu của hàm số',
        subtitle: 'Cho $y = f(x)$ có đạo hàm trên tập $K \\subset \\mathbb{R}$ ($K$ là khoảng, đoạn hoặc nửa khoảng).',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'diagram',
        diagramId: 'monotonicity-curve',
        height: 145,
        caption: "Từ trái sang phải: đi lên ($f'(x) \\ge 0$), đi xuống ($f'(x) \\le 0$), nằm ngang ($f'(x) = 0$)",
      },
      {
        type: 'comparison-table',
        title: 'Tiêu chuẩn xét đơn điệu trên tập $K$',
        headers: ['Tiêu chí', 'Đồng biến', 'Nghịch biến', 'Không đổi'],
        compact: true,
        accent: 'aizome',
        rows: [
          ['Đồ thị (trái $\\to$ phải)', 'Đi lên', 'Đi xuống', 'Nằm ngang'],
          ["Dấu của $f'(x)$", "$f'(x) \\ge 0,\\; \\forall x \\in K$", "$f'(x) \\le 0,\\; \\forall x \\in K$", "$f'(x) = 0,\\; \\forall x \\in K$"],
          ["Dấu bằng $f'(x) = 0$", 'Chỉ tại hữu hạn điểm', 'Chỉ tại hữu hạn điểm', 'Trên toàn bộ $K$'],
        ],
      },
      {
        type: 'tip-box',
        kind: 'chuy',
        title: 'Hai điểm dễ mất điểm nhất',
        lines: [
          'Nếu đề không nêu rõ tập $K$, mặc định xét trên **tập xác định** của hàm số.',
          "Điều kiện **$f'(x) = 0$ chỉ tại một số hữu hạn điểm** rất quan trọng khi tìm tham số $m$ (tránh hàm hằng).",
        ],
      },
    ],
    keywords: [
      'tính đơn điệu',
      'đồng biến',
      'nghịch biến',
      'hàm không đổi',
      'hữu hạn điểm',
    ],
  },

  // -------------------------------------------------------------------------
  // Cực trị của hàm số — Khái niệm & Thuật ngữ
  // -------------------------------------------------------------------------
  {
    id: 'ch3-extrema-def',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'IV. Cực trị của hàm số',
    title: 'Cực đại và cực tiểu của hàm số',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'IV. Cực trị',
        title: 'Phân biệt Cực đại và Cực tiểu',
        subtitle: '$y = f(x)$ liên tục trên $(a; b)$ chứa $x_0$ và có đạo hàm trên $(a; x_0)$, $(x_0; b)$.',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'diagram',
        diagramId: 'extrema-curve',
        height: 155,
        caption: 'Hàm số có thể đạt cực đại và cực tiểu tại nhiều điểm khác nhau',
      },
      {
        type: 'comparison-table',
        title: 'Phân biệt chính xác 3 thuật ngữ cực trị',
        headers: ['Nội dung', 'Cực đại', 'Cực tiểu'],
        compact: true,
        accent: 'vermilion',
        rows: [
          ['Tại $x_0$', "$f'(x_0) = 0$ hoặc không xác định", "$f'(x_0) = 0$ hoặc không xác định"],
          ["Đổi dấu $f'(x)$", "$f'>0$ trên $(a;x_0)$ $\\to$ $f'<0$ trên $(x_0;b)$", "$f'<0$ trên $(a;x_0)$ $\\to$ $f'>0$ trên $(x_0;b)$"],
          ['Điểm cực trị hàm số', '$x_0$', '$x_0$'],
          ['Giá trị cực trị', '$f(x_0)$ ($f_{\\text{CĐ}}$)', '$f(x_0)$ ($f_{\\text{CT}}$)'],
          ['Điểm cực trị đồ thị', '$(x_0;\\; f(x_0))$', '$(x_0;\\; f(x_0))$'],
        ],
      },
    ],
    keywords: [
      'cực trị',
      'cực đại',
      'cực tiểu',
      'điểm cực trị của hàm số',
      'giá trị cực trị',
      'điểm cực trị của đồ thị',
    ],
  },

  // -------------------------------------------------------------------------
  // Cực trị — Dạng bảng biến thiên chuẩn
  // -------------------------------------------------------------------------
  {
    id: 'ch3-extrema-bbt',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'IV. Cực trị · Bảng biến thiên',
    title: 'Dạng bảng biến thiên đạt cực trị',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Bảng biến thiên',
        title: 'Nhận diện cực trị qua sự đổi dấu của $f\'(x)$',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'variation-table',
        title: 'Đạt Cực đại tại $x_0$ (đạo hàm đổi dấu $+$ sang $-$)',
        xLabel: 'x',
        derivativeLabel: "f'(x)",
        functionLabel: 'f(x)',
        xValues: ['a', '', 'x_0', '', 'b'],
        derivativeRow: ['', '+', '0', '-', ''],
        functionRow: [
          { position: 'bottom' },
          { arrow: 'up' },
          { value: 'f_{\\text{CĐ}}', position: 'top', label: 'CĐ' },
          { arrow: 'down' },
          { position: 'bottom' },
        ],
      },
      {
        type: 'variation-table',
        title: 'Đạt Cực tiểu tại $x_0$ (đạo hàm đổi dấu $-$ sang $+$)',
        xLabel: 'x',
        derivativeLabel: "f'(x)",
        functionLabel: 'f(x)',
        xValues: ['a', '', 'x_0', '', 'b'],
        derivativeRow: ['', '-', '0', '+', ''],
        functionRow: [
          { position: 'top' },
          { arrow: 'down' },
          { value: 'f_{\\text{CT}}', position: 'bottom', label: 'CT' },
          { arrow: 'up' },
          { position: 'top' },
        ],
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Dấu hiệu nhận biết cực trị',
        content: "Nếu $f'(x)$ **đổi dấu** khi đi qua $x_i$ và hàm số liên tục tại $x_i$ thì hàm số đạt cực trị tại $x_i$ (kể cả khi $f'(x_i)$ không xác định).",
      },
    ],
    keywords: [
      'bảng biến thiên',
      'đổi dấu đạo hàm',
      'cực đại',
      'cực tiểu',
    ],
  },

  // -------------------------------------------------------------------------
  // Cách tìm cực trị — Ví dụ minh họa
  // -------------------------------------------------------------------------
  {
    id: 'ch3-extrema-steps',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'IV. Cực trị · Cách tìm',
    title: 'Quy trình 4 bước tìm cực trị',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Cách tìm cực trị',
        title: 'Ví dụ chuẩn: $y = x^3 - 6x^2 + 9x - 1$',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'step-flow',
        title: 'Quy trình 4 bước chuẩn mực',
        direction: 'vertical',
        accent: 'aizome',
        steps: [
          {
            step: 'Bước 1',
            title: "Tìm tập xác định $D$ và tính $f'(x)$",
            latex: "D = \\mathbb{R},\\quad y' = 3x^2 - 12x + 9",
          },
          {
            step: 'Bước 2',
            title: "Tìm $x_i \\in D$ để $f'(x)=0$ hoặc không có đạo hàm",
            latex: "y' = 0 \\iff x = 1 \\text{ hoặc } x = 3",
          },
          {
            step: 'Bước 3',
            title: "Lập bảng biến thiên của $f(x)$ (hoặc bảng xét dấu $f'(x)$)",
          },
          {
            step: 'Bước 4',
            title: 'Từ bảng biến thiên suy ra các điểm cực trị và giá trị cực trị',
          },
        ],
      },
      {
        type: 'variation-table',
        title: 'Bảng biến thiên của $y = x^3 - 6x^2 + 9x - 1$',
        xLabel: 'x',
        derivativeLabel: "y'",
        functionLabel: 'y',
        xValues: ['-\\infty', '', '1', '', '3', '', '+\\infty'],
        derivativeRow: ['', '+', '0', '-', '0', '+', ''],
        functionRow: [
          { value: '-\\infty', position: 'bottom' },
          { arrow: 'up' },
          { value: '3', position: 'top', label: 'CĐ' },
          { arrow: 'down' },
          { value: '-1', position: 'bottom', label: 'CT' },
          { arrow: 'up' },
          { value: '+\\infty', position: 'top' },
        ],
        conclusion: 'Điểm cực đại $x = 1$ (giá trị cực đại $3$); Điểm cực tiểu $x = 3$ (giá trị cực tiểu $-1$).',
      },
    ],
    keywords: [
      'cách tìm cực trị',
      'ví dụ cực trị',
      'bảng biến thiên',
      'x^3 - 6x^2 + 9x - 1',
    ],
  },

  // -------------------------------------------------------------------------
  // Giá trị lớn nhất, giá trị nhỏ nhất của hàm số
  // -------------------------------------------------------------------------
  {
    id: 'ch3-minmax',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'V. GTLN & GTNN',
    title: 'Giá trị lớn nhất, giá trị nhỏ nhất',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'V. GTLN & GTNN',
        title: 'Giá trị lớn nhất, giá trị nhỏ nhất trên $D$',
        subtitle: 'Giả sử hàm số $y = f(x)$ xác định trên tập $D$.',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'comparison-table',
        headers: ['Mục', 'Giá trị lớn nhất ($M$)', 'Giá trị nhỏ nhất ($m$)'],
        compact: true,
        accent: 'vermilion',
        rows: [
          ['Ký hiệu', '$M = \\max_{D} f(x)$', '$m = \\min_{D} f(x)$'],
          [
            'Điều kiện',
            '$f(x) \\le M\\;(\\forall x \\in D)$ và $\\exists x_0 \\in D: f(x_0) = M$',
            '$f(x) \\ge m\\;(\\forall x \\in D)$ và $\\exists x_1 \\in D: f(x_1) = m$',
          ],
        ],
      },
      {
        type: 'diagram',
        diagramId: 'minmax-segment',
        height: 135,
        caption: 'Hàm liên tục trên $[a; b]$ đạt giá trị $\\max_{[a;b]} f(x)$ và $\\min_{[a;b]} f(x)$ duy nhất',
      },
      {
        type: 'step-flow',
        title: 'Cách tìm GTLN, GTNN trên đoạn $[a; b]$',
        direction: 'horizontal',
        accent: 'aizome',
        steps: [
          {
            step: 'Bước 1',
            title: 'Tìm $x_i \\in (a; b)$',
            detail: "Giải $f'(x) = 0$ hoặc tìm điểm $f'(x)$ không xác định trên $(a; b)$.",
          },
          {
            step: 'Bước 2',
            title: 'Tính giá trị',
            detail: 'Tính $f(a),\\; f(x_1),\\; \\dots,\\; f(x_n),\\; f(b)$.',
          },
          {
            step: 'Bước 3',
            title: 'So sánh chọn $M, m$',
            detail: 'Lớn nhất là $M = \\max_{[a;b]} f(x)$, nhỏ nhất là $m = \\min_{[a;b]} f(x)$.',
          },
        ],
      },
    ],
    keywords: [
      'giá trị lớn nhất',
      'giá trị nhỏ nhất',
      'GTLN',
      'GTNN',
      'max',
      'min',
      'trên đoạn',
    ],
  },

  // -------------------------------------------------------------------------
  // Tiệm cận ngang
  // -------------------------------------------------------------------------
  {
    id: 'ch3-asymptotes-h',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'VI. Tiệm cận · Ngang',
    title: 'Đường tiệm cận ngang',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VI. Tiệm cận',
        title: '1. Đường tiệm cận ngang ($y = y_0$)',
        subtitle: 'Đồ thị hàm số tiến sát đường thẳng ngang $y = y_0$ khi $x$ ra vô cực',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        title: 'Điều kiện tồn tại tiệm cận ngang $y = y_0$',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Nhánh tiến tới $+\\infty$',
            latex: "\\lim_{x \\to +\\infty} f(x) = y_0",
            highlight: true,
          },
          {
            label: 'Nhánh tiến tới $-\\infty$',
            latex: "\\lim_{x \\to -\\infty} f(x) = y_0",
            highlight: true,
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'asymptotes-horizontal',
        height: 165,
        caption: 'Minh họa hai dáng đồ thị có đường tiệm cận ngang $y = y_0$',
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Nhận diện nhanh với hàm phân thức hữu tỉ',
        content: 'Một đồ thị có tối đa **2 đường tiệm cận ngang** (tại $+\\infty$ và $-\\infty$). Nếu bậc tử $<$ bậc mẫu thì $y = 0$ là TCN; bậc tử $=$ bậc mẫu thì $y =$ tỉ số hệ số bậc cao nhất.',
      },
    ],
    keywords: [
      'tiệm cận ngang',
      'đường tiệm cận',
      'giới hạn vô cực',
    ],
  },

  // -------------------------------------------------------------------------
  // Tiệm cận đứng
  // -------------------------------------------------------------------------
  {
    id: 'ch3-asymptotes-v',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'VI. Tiệm cận · Đứng',
    title: 'Đường tiệm cận đứng',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VI. Tiệm cận',
        title: '2. Đường tiệm cận đứng ($x = x_0$)',
        subtitle: 'Thỏa mãn ít nhất một trong bốn giới hạn một bên bằng vô cực sau:',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'vermilion',
        items: [
          { latex: "\\lim_{x \\to x_0^+} f(x) = +\\infty" },
          { latex: "\\lim_{x \\to x_0^-} f(x) = +\\infty" },
          { latex: "\\lim_{x \\to x_0^+} f(x) = -\\infty" },
          { latex: "\\lim_{x \\to x_0^-} f(x) = -\\infty" },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'asymptotes-vertical',
        height: 165,
        caption: '4 trường hợp nhánh đồ thị tiến về đường tiệm cận đứng $x = x_0$',
      },
      {
        type: 'tip-box',
        kind: 'chuy',
        title: 'Cẩn thận nghiệm trùng ở tử và mẫu',
        content: 'Nghiệm $x_0$ của mẫu số chỉ tạo tiệm cận đứng khi **không bị rút gọn hoàn toàn** bởi nhân tử ở tử số và $x_0$ phải là điểm tụ của tập xác định.',
      },
    ],
    keywords: [
      'tiệm cận đứng',
      'giới hạn một bên',
      'nghiệm mẫu',
    ],
  },

  // -------------------------------------------------------------------------
  // Tiệm cận xiên
  // -------------------------------------------------------------------------
  {
    id: 'ch3-asymptotes-oblique',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'VI. Tiệm cận · Xiên',
    title: 'Đường tiệm cận xiên',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VI. Tiệm cận',
        title: '3. Đường tiệm cận xiên ($y = ax + b,\\; a \\ne 0$)',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'pine',
        items: [
          {
            label: 'Định nghĩa tiệm cận xiên',
            latex: "\\lim_{x \\to -\\infty} [f(x) - (ax + b)] = 0 \\quad \\text{hoặc} \\quad \\lim_{x \\to +\\infty} [f(x) - (ax + b)] = 0",
          },
          {
            label: 'Công thức xác định $a, b$ (nhánh $+\\infty$)',
            latex: "a = \\lim_{x \\to +\\infty} \\frac{f(x)}{x}, \\quad b = \\lim_{x \\to +\\infty} [f(x) - ax]",
            highlight: true,
          },
          {
            label: 'Hoặc trên nhánh $-\\infty$',
            latex: "a = \\lim_{x \\to -\\infty} \\frac{f(x)}{x}, \\quad b = \\lim_{x \\to -\\infty} [f(x) - ax]",
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'asymptotes-oblique',
        height: 160,
        caption: 'Đồ thị $y = f(x)$ bám sát đường tiệm cận xiên $y = ax + b$',
      },
    ],
    keywords: [
      'tiệm cận xiên',
      'ax + b',
      'đồ thị hàm số',
    ],
  },

  // -------------------------------------------------------------------------
  // Đồ thị hàm số bậc ba
  // -------------------------------------------------------------------------
  {
    id: 'ch3-graphs-cubic',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'VII. Đồ thị thường gặp',
    title: 'Đồ thị hàm số bậc ba',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VII. Đồ thị thường gặp',
        title: '1. Hàm bậc ba $y = ax^3 + bx^2 + cx + d$ ($a \\ne 0$)',
        subtitle: "Phân loại 6 dáng đồ thị theo nghiệm của $y' = 0$ và dấu của $a$",
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'diagram',
        diagramId: 'cubic-shapes',
        height: 185,
        caption: "Hàng 1: $y'=0$ vô nghiệm · Hàng 2: nghiệm kép · Hàng 3: 2 nghiệm phân biệt (Trái $a>0$, phải $a<0$)",
      },
      {
        type: 'formula-grid',
        title: 'Tính chất đặc trưng & Công thức giải nhanh',
        columns: 1,
        accent: 'vermilion',
        items: [
          {
            label: 'Điểm uốn $I$ (luôn là tâm đối xứng của đồ thị)',
            latex: "I\\left(-\\frac{b}{3a};\\; f\\left(-\\frac{b}{3a}\\right)\\right)",
            highlight: true,
          },
          {
            label: 'Phương trình đường thẳng đi qua 2 điểm cực trị',
            latex: "y = -\\frac{2}{9a}\\Delta'_{f'(x)}\\cdot x + d - \\frac{bc}{9a}",
            condition: "$\\Delta'_{f'(x)} = b^2 - 3ac > 0$",
            highlight: true,
            tag: 'Giải nhanh',
          },
        ],
      },
    ],
    keywords: [
      'đồ thị hàm bậc ba',
      'hàm bậc 3',
      'điểm uốn',
      'tâm đối xứng',
      'đường thẳng đi qua hai cực trị',
    ],
  },

  // -------------------------------------------------------------------------
  // Đồ thị hàm phân thức bậc 1/1
  // -------------------------------------------------------------------------
  {
    id: 'ch3-graphs-rat1',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'VII. Đồ thị thường gặp',
    title: 'Đồ thị hàm phân thức bậc 1 / bậc 1',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VII. Đồ thị thường gặp',
        title: '2. Hàm số $y = \\dfrac{ax + b}{cx + d}$ ($c \\ne 0,\\; ad - bc \\ne 0$)',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          { label: 'Tiệm cận đứng', latex: "x = -\\frac{d}{c}" },
          { label: 'Tiệm cận ngang', latex: "y = \\frac{a}{c}" },
          {
            label: 'Tâm đối xứng (giao 2 tiệm cận)',
            latex: "I\\left(-\\frac{d}{c};\\; \\frac{a}{c}\\right)",
            highlight: true,
          },
          {
            label: 'Chiều biến thiên',
            latex: "ad - bc > 0 \\text{ (tăng)} \\;\\big|\\; ad - bc < 0 \\text{ (giảm)}",
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'rational-1-1',
        height: 175,
        caption: 'Hai dáng đồ thị hàm phân thức bậc nhất trên bậc nhất ($ad - bc < 0$ và $ad - bc > 0$)',
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Đọc nhanh hệ số từ đồ thị',
        content: 'Nhìn hai đường tiệm cận để xác định $-\\frac{d}{c}$ và $\\frac{a}{c}$; kiểm tra giao với $Oy$ ($x=0 \\Rightarrow y=\\frac{b}{d}$) và $Ox$ ($y=0 \\Rightarrow x=-\\frac{b}{a}$).',
      },
    ],
    keywords: [
      'hàm phân thức',
      'bậc nhất trên bậc nhất',
      'tâm đối xứng',
      'ad - bc',
    ],
  },

  // -------------------------------------------------------------------------
  // Đồ thị hàm phân thức bậc 2/1
  // -------------------------------------------------------------------------
  {
    id: 'ch3-graphs-rat2',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'VII. Đồ thị thường gặp',
    title: 'Đồ thị hàm phân thức bậc 2 / bậc 1',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VII. Đồ thị thường gặp',
        title: '3. Hàm số $y = \\dfrac{ax^2 + bx + c}{px + q}$ ($a \\ne 0,\\; p \\ne 0$)',
        subtitle: 'Đa thức tử không chia hết cho đa thức mẫu',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'diagram',
        diagramId: 'rational-2-1',
        height: 150,
        caption: '4 dáng đồ thị chuẩn của hàm phân thức bậc 2 trên bậc 1',
      },
      {
        type: 'concept-card',
        title: 'Chia đa thức, Tiệm cận & Tính đối xứng',
        accent: 'ochre',
        formulas: [
          {
            label: 'Phép chia tử cho mẫu ($mx+n$: thương, $k$: dư)',
            latex: "f(x) = mx + n + \\frac{k}{px + q} \\quad (m \\ne 0)",
          },
          { label: 'Tiệm cận xiên', latex: "y = mx + n", highlight: true },
          { label: 'Tiệm cận đứng', latex: "x = -\\frac{q}{p}", highlight: true },
        ],
        bullets: [
          '**Tâm đối xứng**: Giao điểm của tiệm cận đứng và tiệm cận xiên.',
          '**Trục đối xứng**: Hai đường phân giác của các góc tạo bởi hai đường tiệm cận.',
        ],
      },
    ],
    keywords: [
      'bậc hai trên bậc nhất',
      'tiệm cận xiên',
      'phép chia đa thức',
      'trục đối xứng',
    ],
  },

  // -------------------------------------------------------------------------
  // Biến đổi đồ thị 1: Phép tịnh tiến
  // -------------------------------------------------------------------------
  {
    id: 'ch3-transforms-translate',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'VIII. Biến đổi đồ thị',
    title: 'Phép tịnh tiến đồ thị',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VIII. Biến đổi đồ thị',
        title: '1. Phép tịnh tiến từ $(C): y = f(x)$',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'pine',
        items: [
          {
            label: 'Tịnh tiến dọc (theo $Oy$)',
            latex: "y = f(x) + m",
            note: '$m>0$: lên trên $m$ đv · $m<0$: xuống dưới $|m|$ đv.',
            highlight: true,
          },
          {
            label: 'Tịnh tiến ngang (theo $Ox$)',
            latex: "y = f(x + m)",
            note: '$m>0$: sang trái $m$ đv · $m<0$: sang phải $|m|$ đv.',
            highlight: true,
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'transform-translate',
        height: 170,
        caption: 'Minh họa phép tịnh tiến $y = f(x) + m$ (trái) và $y = f(x + m)$ (phải)',
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Mẹo nhớ chiều dịch chuyển',
        content: 'Cộng **ngoài hàm** ($f(x) + m$) giữ đúng chiều dấu ($+$ lên, $-$ xuống). Cộng **trong ngoặc** ($f(x + m)$) ngược chiều dấu ($+$ trái, $-$ phải).',
      },
    ],
    keywords: [
      'biến đổi đồ thị',
      'tịnh tiến đồ thị',
      'f(x) + m',
      'f(x + m)',
    ],
  },

  // -------------------------------------------------------------------------
  // Biến đổi đồ thị 2: Phép đối xứng
  // -------------------------------------------------------------------------
  {
    id: 'ch3-transforms-reflect',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'VIII. Biến đổi đồ thị',
    title: 'Phép lấy đối xứng đồ thị',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VIII. Biến đổi đồ thị',
        title: '2. Phép lấy đối xứng từ $(C): y = f(x)$',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Đối xứng qua trục hoành $Ox$',
            latex: "y = -f(x)",
            note: 'Đổi dấu tung độ $y \\mapsto -y$, giữ nguyên hoành độ $x$.',
            highlight: true,
          },
          {
            label: 'Đối xứng qua trục tung $Oy$',
            latex: "y = f(-x)",
            note: 'Đổi dấu hoành độ $x \\mapsto -x$, giữ nguyên tung độ $y$.',
            highlight: true,
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'transform-reflect',
        height: 175,
        caption: 'Đồ thị $y = -f(x)$ (lật qua $Ox$) và đồ thị $y = f(-x)$ (lật qua $Oy$)',
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Hệ quả nhanh về cực trị',
        content: 'Cả hai phép đối xứng $y = -f(x)$ và $y = f(-x)$ đều **bảo toàn số điểm cực trị** của đồ thị $(C)$ (riêng $-f(x)$ hoán đổi cực đại thành cực tiểu và ngược lại).',
      },
    ],
    keywords: [
      'đối xứng đồ thị',
      '-f(x)',
      'f(-x)',
      'đối xứng qua Ox',
      'đối xứng qua Oy',
    ],
  },

  // -------------------------------------------------------------------------
  // Biến đổi đồ thị 3: y = |f(x)|
  // -------------------------------------------------------------------------
  {
    id: 'ch3-transforms-abs',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'VIII. Biến đổi đồ thị · Trị tuyệt đối',
    title: 'Đồ thị hàm số $y = |f(x)|$',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Giá trị tuyệt đối',
        title: '3. Dựng đồ thị hàm số $y = |f(x)|$',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'step-flow',
        title: 'Quy tắc 3 bước từ đồ thị $(C): y = f(x)$',
        direction: 'horizontal',
        accent: 'vermilion',
        steps: [
          { step: 'Bước 1', title: 'Giữ phần trên', detail: 'Giữ nguyên phần đồ thị $(C)$ không nằm phía dưới trục $Ox$.' },
          { step: 'Bước 2', title: 'Lật phần dưới', detail: 'Lấy đối xứng qua trục $Ox$ phần đồ thị $(C)$ nằm dưới $Ox$.' },
          { step: 'Bước 3', title: 'Xóa phần dưới', detail: 'Bỏ đi phần đồ thị $(C)$ nằm phía dưới trục $Ox$.' },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'transform-abs-fx',
        height: 175,
        caption: 'Minh họa quy trình dựng đồ thị $y = |f(x)|$ từ $(C)$',
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Đếm nhanh số điểm cực trị của $y = |f(x)|$',
        content: 'Số điểm cực trị của $y = |f(x)|$ bằng **tổng số cực trị của $f(x)$ cộng với số nghiệm đơn (bội lẻ) của $f(x) = 0$**.',
      },
    ],
    keywords: [
      'giá trị tuyệt đối',
      '|f(x)|',
      'lật đồ thị qua Ox',
      'số cực trị',
    ],
  },

  // -------------------------------------------------------------------------
  // Biến đổi đồ thị 4: y = f(|x|) và y = |f(|x|)|
  // -------------------------------------------------------------------------
  {
    id: 'ch3-transforms-fabs',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'VIII. Biến đổi đồ thị · Trị tuyệt đối',
    title: 'Đồ thị $y = f(|x|)$ và $y = |f(|x|)|$',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Giá trị tuyệt đối',
        title: '4. Đồ thị $y = f(|x|)$ và $y = |f(|x|)|$',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'concept-card',
        title: 'Cách dựng đồ thị hàm chẵn $y = f(|x|)$',
        accent: 'aizome',
        bullets: [
          '**Bỏ đi** toàn bộ phần đồ thị $(C)$ nằm bên trái trục tung $Oy$.',
          '**Giữ nguyên** phần bên phải $Oy$ và **lấy đối xứng** phần đó qua trục $Oy$.',
        ],
      },
      {
        type: 'step-flow',
        title: 'Cách dựng đồ thị kép $y = |f(|x|)|$',
        direction: 'horizontal',
        accent: 'ochre',
        steps: [
          { step: 'Bước 1', title: 'Suy ra $(L)$', detail: 'Từ $(C)$ dựng đồ thị $(L):\\; y = f(|x|)$.' },
          { step: 'Bước 2', title: 'Lật qua $Ox$', detail: 'Từ $(L)$ dựng đồ thị $y = |f(|x|)|$.' },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'transform-f-absx',
        height: 165,
        caption: 'Chuyển đổi tuần tự $(C) \\to y = f(|x|) \\to y = |f(|x|)|$',
      },
    ],
    keywords: [
      'f(|x|)',
      '|f(|x|)|',
      'hàm chẵn',
      'đối xứng qua Oy',
    ],
  },

  // -------------------------------------------------------------------------
  // Bài toán thực tế Ch.3 — Dạng 1: Tối ưu GTLN / GTNN
  // -------------------------------------------------------------------------
  {
    id: 'ch3-applied-max',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'IX. Bài toán thực tế · Dạng 1',
    title: 'Xác định GTLN / GTNN thực tế',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'IX. Bài toán thực tế',
        title: '1. Xác định giá trị lớn nhất / nhỏ nhất',
        subtitle: 'Áp dụng cho thể tích, quãng đường, vận tốc, doanh thu, chi phí, lợi nhuận...',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'step-flow',
        direction: 'horizontal',
        accent: 'aizome',
        steps: [
          { step: 'Bước 1', title: 'Đặt ẩn', detail: 'Kí hiệu các đại lượng đã biết, chưa biết và tìm ĐKXĐ.' },
          { step: 'Bước 2', title: 'Lập hàm số', detail: 'Biểu diễn đại lượng cần tối ưu theo một biến duy nhất.' },
          { step: 'Bước 3', title: 'Khảo sát', detail: 'Lập bảng biến thiên trên miền xác định để tìm Max/Min.' },
        ],
      },
      {
        type: 'example-box',
        badge: 'Ví dụ tối ưu',
        title: 'Thể tích lớn nhất của chiếc hộp không nắp',
        problem: 'Chiếc hộp hình hộp chữ nhật không nắp, đáy vuông cạnh $x\\text{ (cm)}$, cao $h\\text{ (cm)}$, tổng diện tích mặt ngoài bằng $243\\text{ cm}^2$. Tìm $x$ để thể tích hộp lớn nhất?',
        steps: [
          'Diện tích mặt ngoài: $x^2 + 4xh = 243 \\Rightarrow h = \\dfrac{243 - x^2}{4x}$ ($0 < x < \\sqrt{243}$).',
          'Thể tích hộp: $V(x) = \\dfrac{x^2(243 - x^2)}{4x} = \\dfrac{243x - x^3}{4}$.',
          "Giải $V'(x) = \\dfrac{243 - 3x^2}{4} = 0 \\iff x = 9$ (do $x > 0$). Lập bảng biến thiên của $V(x)$.",
        ],
        answer: 'Tại $x = 9\\text{ cm}$, thể tích $V$ đạt cực đại lớn nhất là $364{,}5\\text{ cm}^3$.',
        diagramId: 'open-box-3d',
        diagramCaption: 'Hình hộp chữ nhật không nắp đáy vuông cạnh $x$, cao $h$',
      },
    ],
    keywords: [
      'bài toán thực tế',
      'tối ưu thể tích',
      'chiếc hộp không nắp',
      'doanh thu',
      'lợi nhuận',
    ],
  },

  // -------------------------------------------------------------------------
  // Bài toán thực tế Ch.3 — Dạng 2: Khoảng thời gian tăng / giảm
  // -------------------------------------------------------------------------
  {
    id: 'ch3-applied-interval',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'IX. Bài toán thực tế · Dạng 2',
    title: 'Khoảng thời gian tăng / giảm',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'IX. Bài toán thực tế',
        title: '2. Xác định khoảng thời gian tăng / giảm',
        subtitle: 'Tốc độ truyền bệnh, vận tốc, cân nặng, chiều cao...',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'step-flow',
        direction: 'horizontal',
        accent: 'vermilion',
        steps: [
          { step: 'Bước 1', title: 'Lập hàm số', detail: 'Biểu diễn đại lượng (hoặc tốc độ) theo thời gian $t$.' },
          { step: 'Bước 2', title: 'Lập BBT', detail: 'Tính đạo hàm của đại lượng cần xét và lập bảng biến thiên.' },
          { step: 'Bước 3', title: 'Quy đổi', detail: 'Tăng $\\leftrightarrow$ đồng biến; Giảm $\\leftrightarrow$ nghịch biến.' },
        ],
      },
      {
        type: 'example-box',
        badge: 'Ví dụ thực tế',
        title: 'Khoảng thời gian tốc độ truyền bệnh giảm',
        problem: "Số người nhiễm bệnh đến ngày thứ $t$ là $f(t) = 45t^2 - t^3$ ($t \\in [0; 25]$). Đạo hàm $f'(t)$ là tốc độ truyền bệnh (người/ngày). Xác định khoảng thời gian tốc độ truyền bệnh giảm?",
        steps: [
          "Hàm tốc độ truyền bệnh: $v(t) = f'(t) = 90t - 3t^2$ trên $[0; 25]$.",
          "Đạo hàm hàm tốc độ: $v'(t) = f''(t) = 90 - 6t = 0 \\iff t = 15$.",
          "Trên $(15; 25)$ có $f''(t) < 0$ nên $f'(t)$ nghịch biến.",
        ],
        answer: 'Tốc độ truyền bệnh giảm trong khoảng thời gian $t \\in (15; 25)$.',
        diagramId: 'epidemic-curve',
        diagramCaption: 'Khoảng đồng biến (tăng) và nghịch biến (giảm) theo thời gian',
      },
    ],
    keywords: [
      'khoảng thời gian tăng giảm',
      'tốc độ truyền bệnh',
      'đồng biến',
      'nghịch biến',
    ],
  },

  // -------------------------------------------------------------------------
  // Bài toán thực tế Ch.3 — Dạng 3: Thời điểm bắt đầu tăng / giảm
  // -------------------------------------------------------------------------
  {
    id: 'ch3-applied-turning',
    chapterId: 'ch3',
    chapterTitle: 'Chủ đề 3: Giới hạn, Hàm số và Đồ thị',
    sectionTag: 'IX. Bài toán thực tế · Dạng 3',
    title: 'Thời điểm bắt đầu tăng / giảm',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'IX. Bài toán thực tế',
        title: '3. Xác định thời điểm bắt đầu tăng / giảm',
        subtitle: 'Tìm điểm cực trị trên bảng biến thiên của đại lượng phụ thuộc thời gian $t$',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'example-box',
        badge: 'Ví dụ chuyển động',
        title: 'Thời điểm vận tốc chất điểm bắt đầu giảm',
        problem: 'Chất điểm chuyển động theo phương trình $S(t) = -\\dfrac{1}{3}t^3 + 4t^2 + 9t$ ($t \\ge 0\\text{ s}$, $S$ tính bằng mét). Hỏi vận tốc của vật bắt đầu giảm tại thời điểm nào?',
        steps: [
          "Thiết lập hàm vận tốc: $v(t) = S'(t) = -t^2 + 8t + 9$ ($t \\ge 0$).",
          "Xét cực trị của vận tốc: $v'(t) = -2t + 8 = 0 \\iff t = 4$.",
          'Lập bảng biến thiên của $v(t)$ trên $[0; +\\infty)$ để đọc thời điểm đổi chiều.',
        ],
        answer: 'Vận tốc $v$ bắt đầu giảm tại thời điểm $t = 4\\text{ (s)}$.',
      },
      {
        type: 'variation-table',
        title: 'Bảng biến thiên của vận tốc $v(t) = -t^2 + 8t + 9$',
        xLabel: 't',
        derivativeLabel: "v'",
        functionLabel: 'v',
        xValues: ['0', '', '4', '', '+\\infty'],
        derivativeRow: ['', '+', '0', '-', ''],
        functionRow: [
          { value: '9', position: 'bottom' },
          { arrow: 'up' },
          { value: '25', position: 'top', label: 'CĐ' },
          { arrow: 'down' },
          { value: '-\\infty', position: 'bottom' },
        ],
        conclusion: 'Vận tốc tăng trên $(0; 4)$, đạt cực đại $25\\text{ m/s}$ tại $t = 4\\text{ s}$ rồi giảm.',
      },
    ],
    keywords: [
      'thời điểm bắt đầu giảm',
      'chất điểm chuyển động',
      'vận tốc cực đại',
      'bảng biến thiên',
    ],
  },

  // =========================================================================
  // CHỦ ĐỀ 4: NGUYÊN HÀM VÀ TÍCH PHÂN
  // =========================================================================

  // -------------------------------------------------------------------------
  // Mở đầu Chủ đề 4: Định nghĩa & Tính chất nguyên hàm
  // -------------------------------------------------------------------------
  {
    id: 'ch4-antideriv-intro',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'I. Nguyên hàm',
    title: 'Định nghĩa & Tính chất nguyên hàm',
    layout: 'opener',
    blocks: [
      {
        type: 'anime-banner',
        image: './images/ch4-integrals.png',
        alt: 'Minh họa Chủ đề 4 Nguyên hàm và Tích phân',
        variant: 'opener',
      },
      {
        type: 'section-header',
        badge: 'Chủ đề 4 · I. Nguyên hàm',
        title: 'Họ nguyên hàm & Tính chất cơ bản',
        subtitle: '$y = f(x)$ xác định trên khoảng, đoạn hoặc nửa khoảng $K \\subset \\mathbb{R}$',
        level: 1,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'pine',
        items: [
          {
            label: 'Định nghĩa họ nguyên hàm của $f(x)$',
            latex: "\\int f(x)\\,dx = F(x) + C \\iff F'(x) = f(x),\\; \\forall x \\in K",
            highlight: true,
            tag: 'Trọng tâm',
          },
          {
            label: 'Tính chất 1 — Nhân hằng số $k$ ($k \\ne 0$)',
            latex: "\\int k f(x)\\,dx = k \\int f(x)\\,dx",
          },
          {
            label: 'Tính chất 2 — Tổng, hiệu hai hàm số',
            latex: "\\int [f(x) \\pm g(x)]\\,dx = \\int f(x)\\,dx \\pm \\int g(x)\\,dx",
          },
        ],
      },
    ],
    keywords: [
      'nguyên hàm',
      'họ nguyên hàm',
      'tính chất nguyên hàm',
      'chủ đề 4',
    ],
  },

  // -------------------------------------------------------------------------
  // Ý nghĩa vật lí & Cảnh báo tích/thương nguyên hàm
  // -------------------------------------------------------------------------
  {
    id: 'ch4-antideriv-physics',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'I. Nguyên hàm · Ý nghĩa',
    title: 'Ý nghĩa vật lí & Cảnh báo quan trọng',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: '1. Ý nghĩa vật lí',
        title: 'Vòng liên hệ Quãng đường – Vận tốc – Gia tốc',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'diagram',
        diagramId: 'physics-sva-cycle',
        height: 175,
        caption: "Đạo hàm đi thuận $s(t) \\to v(t) \\to a(t)$; Nguyên hàm đi ngược $a(t) \\to v(t) \\to s(t)$",
      },
      {
        type: 'tip-box',
        kind: 'chuy',
        title: 'Tuyệt đối KHÔNG tách tích và thương nguyên hàm!',
        content: 'Nguyên hàm của tích (hoặc thương) hai hàm số **KHÔNG** bằng tích (hoặc thương) các nguyên hàm:',
        formula: "\\int [f(x)\\cdot g(x)]\\,dx \\ne \\int f(x)\\,dx \\cdot \\int g(x)\\,dx \\quad ; \\quad \\int \\frac{f(x)}{g(x)}\\,dx \\ne \\frac{\\int f(x)\\,dx}{\\int g(x)\\,dx} \\;\\big(g(x) \\ne 0\\big)",
      },
    ],
    keywords: [
      'ý nghĩa vật lí nguyên hàm',
      'quãng đường vận tốc gia tốc',
      'cảnh báo tích thương nguyên hàm',
    ],
  },

  // -------------------------------------------------------------------------
  // Bảng nguyên hàm cơ bản
  // -------------------------------------------------------------------------
  {
    id: 'ch4-antideriv-basic',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'I. Nguyên hàm · 3. Bảng nguyên hàm',
    title: 'Bảng nguyên hàm cơ bản',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: '3. Bảng nguyên hàm',
        title: 'Bảng nguyên hàm cơ bản (10 công thức)',
        subtitle: 'Thuộc chắc 10 nguyên hàm sơ cấp để xử lí mọi bài toán tích phân',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'pine',
        items: [
          { latex: "\\int 0\\,dx = C" },
          { latex: "\\int 1\\,dx = x + C" },
          {
            latex: "\\int x^{\\alpha}\\,dx = \\frac{x^{\\alpha + 1}}{\\alpha + 1} + C",
            condition: '$\\alpha \\ne -1$',
            highlight: true,
          },
          {
            latex: "\\int \\frac{1}{x}\\,dx = \\ln|x| + C",
            highlight: true,
            tag: 'Nhớ $|x|$',
          },
          { latex: "\\int e^x\\,dx = e^x + C" },
          {
            latex: "\\int a^x\\,dx = \\frac{a^x}{\\ln a} + C",
            condition: '$0 < a \\ne 1$',
          },
          { latex: "\\int \\cos x\\,dx = \\sin x + C" },
          { latex: "\\int \\sin x\\,dx = -\\cos x + C", highlight: true },
          { latex: "\\int \\frac{1}{\\cos^2 x}\\,dx = \\tan x + C" },
          { latex: "\\int \\frac{1}{\\sin^2 x}\\,dx = -\\cot x + C" },
        ],
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Cách tự kiểm tra tức thì',
        content: 'Lấy đạo hàm kết quả vừa tìm — nếu thu lại đúng biểu thức dưới dấu $\\int$ thì phép lấy nguyên hàm chắc chắn đúng!',
      },
    ],
    keywords: [
      'bảng nguyên hàm',
      'nguyên hàm cơ bản',
      'nguyên hàm lượng giác',
      'nguyên hàm mũ',
      'ln|x|',
    ],
  },

  // -------------------------------------------------------------------------
  // Bảng nguyên hàm mở rộng (hàm hợp bậc nhất ax + b)
  // -------------------------------------------------------------------------
  {
    id: 'ch4-antideriv-ext',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'I. Nguyên hàm · Mở rộng',
    title: 'Bảng nguyên hàm mở rộng ($ax + b$)',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Mở rộng',
        title: 'Nguyên hàm hàm hợp bậc nhất $ax + b$ ($a \\ne 0$)',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'vermilion',
        items: [
          { latex: "\\int e^{ax + b}\\,dx = \\frac{1}{a} e^{ax + b} + C" },
          {
            latex: "\\int (ax + b)^{\\alpha}\\,dx = \\frac{1}{a} \\cdot \\frac{(ax + b)^{\\alpha + 1}}{\\alpha + 1} + C",
            condition: '$\\alpha \\ne -1$',
            highlight: true,
          },
          { latex: "\\int \\cos(ax + b)\\,dx = \\frac{1}{a} \\sin(ax + b) + C" },
          { latex: "\\int \\frac{1}{\\sin^2(ax + b)}\\,dx = -\\frac{1}{a} \\cot(ax + b) + C" },
          { latex: "\\int \\frac{1}{\\cos^2(ax + b)}\\,dx = \\frac{1}{a} \\tan(ax + b) + C" },
        ],
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Quy tắc nhân $\\frac{1}{a}$',
        content: 'Khi biến $x$ được thay bằng biểu thức bậc nhất $ax + b$ ($a \\ne 0$), chỉ cần lấy nguyên hàm theo công thức cơ bản rồi **nhân thêm $\\frac{1}{a}$** ở phía trước.',
      },
    ],
    keywords: [
      'nguyên hàm mở rộng',
      'hàm hợp bậc nhất',
      'ax + b',
    ],
  },

  // -------------------------------------------------------------------------
  // Nguyên hàm mở rộng đặc biệt & Lỗi sai cần tránh
  // -------------------------------------------------------------------------
  {
    id: 'ch4-antideriv-mistakes',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'I. Nguyên hàm · Lỗi sai',
    title: 'Công thức bổ sung & Lỗi sai cần tránh',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Mở rộng & Lưu ý',
        title: 'Hai nguyên hàm hữu tỉ/căn hay dùng',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'aizome',
        items: [
          {
            label: 'Phân thức bậc hai hiệu bình phương ($a \\ne 0$)',
            latex: "\\int \\frac{1}{a^2 - x^2}\\,dx = \\frac{1}{2a} \\ln\\left|\\frac{a + x}{a - x}\\right| + C",
            highlight: true,
          },
          {
            label: 'Nghịch đảo căn bậc hai',
            latex: "\\int \\frac{1}{\\sqrt{x^2 + a^2}}\\,dx = \\ln\\left(x + \\sqrt{x^2 + a^2}\\right) + C",
            highlight: true,
          },
        ],
      },
      {
        type: 'tip-box',
        kind: 'mistake',
        title: 'Lỗi sai cần tránh!!',
        pairs: [
          {
            wrong: '$\\int 3x^2\\,dx = 6x + C$',
            right: '$\\int 3x^2\\,dx = x^3 + C$',
            explanation: 'Nhầm lẫn giữa nguyên hàm và đạo hàm',
          },
          {
            wrong: '$\\int 2x\\,dx = x^2$',
            right: '$\\int 2x\\,dx = x^2 + C$',
            explanation: 'Thiếu hằng số $C$',
          },
          {
            wrong: '$\\int (x^2 + 1)$',
            right: '$\\int (x^2 + 1)\\,dx$',
            explanation: 'Thiếu vi phân $dx$',
          },
        ],
      },
    ],
    keywords: [
      'lỗi sai cần tránh',
      'thiếu hằng số C',
      'thiếu dx',
      'nguyên hàm mở rộng',
    ],
  },

  // -------------------------------------------------------------------------
  // Tích phân: Định nghĩa & Ý nghĩa hình học
  // -------------------------------------------------------------------------
  {
    id: 'ch4-integral-def',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'II. Tích phân',
    title: 'Công thức Newton – Leibniz & Ý nghĩa hình học',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II. Tích phân',
        title: 'Công thức Newton – Leibniz',
        subtitle: '$f(x)$ liên tục trên $[a; b]$ và $F(x)$ là một nguyên hàm của $f(x)$',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'pine',
        items: [
          {
            label: 'Tích phân từ cận dưới $a$ đến cận trên $b$',
            latex: "\\int_a^b f(x)\\,dx = F(x)\\Big|_a^b = F(b) - F(a)",
            highlight: true,
            tag: 'Trọng tâm',
          },
        ],
      },
      {
        type: 'concept-card',
        title: '1. Ý nghĩa hình học',
        badge: 'Hình học',
        accent: 'aizome',
        body: 'Nếu $f(x)$ liên tục và không âm trên $[a; b]$ thì $\\int_a^b f(x)\\,dx$ chính là diện tích $S$ của hình thang cong giới hạn bởi $y = f(x)$, trục $Ox$, $x = a$ và $x = b$:',
        formula: "S = \\int_a^b f(x)\\,dx",
        diagramId: 'integral-area-basic',
        diagramCaption: 'Diện tích $S$ của hình thang cong giới hạn trên $[a; b]$',
      },
    ],
    keywords: [
      'tích phân',
      'Newton Leibniz',
      'ý nghĩa hình học',
      'hình thang cong',
    ],
  },

  // -------------------------------------------------------------------------
  // Tích phân: Ý nghĩa vật lí & Tính chất cơ bản
  // -------------------------------------------------------------------------
  {
    id: 'ch4-integral-props',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'II. Tích phân · Tính chất',
    title: 'Ý nghĩa vật lí & Tính chất của tích phân',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II. Tích phân',
        title: 'Ý nghĩa vật lí & 2. Tính chất tích phân',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Quãng đường đi từ $t=a$ đến $t=b$',
            latex: "s = s(b) - s(a) = \\int_a^b v(t)\\,dt",
            highlight: true,
          },
          {
            label: 'Giá trị trung bình trên $[a; b]$',
            latex: "\\overline{f} = \\frac{1}{b - a} \\int_a^b f(x)\\,dx",
            highlight: true,
          },
        ],
      },
      {
        type: 'formula-grid',
        title: 'Các tính chất cơ bản của tích phân',
        columns: 1,
        accent: 'pine',
        items: [
          {
            label: 'Đổi tên biến · Cận trùng · Đảo cận',
            latex: "\\int_a^b f(x)\\,dx = \\int_a^b f(t)\\,dt \\; ; \\quad \\int_a^a f(x)\\,dx = 0 \\; ; \\quad \\int_a^b f(x)\\,dx = -\\int_b^a f(x)\\,dx",
          },
          {
            label: 'Đưa hằng số $k$ ra ngoài',
            latex: "\\int_a^b k f(x)\\,dx = k \\int_a^b f(x)\\,dx",
          },
          {
            label: 'Tích phân tổng, hiệu',
            latex: "\\int_a^b [f(x) \\pm g(x)]\\,dx = \\int_a^b f(x)\\,dx \\pm \\int_a^b g(x)\\,dx",
          },
          {
            label: 'Chèn cận (cộng đoạn)',
            latex: "\\int_a^b f(x)\\,dx = \\int_a^c f(x)\\,dx + \\int_c^b f(x)\\,dx",
            highlight: true,
          },
        ],
      },
    ],
    keywords: [
      'tính chất tích phân',
      'ý nghĩa vật lí',
      'giá trị trung bình',
      'đảo cận',
      'chèn cận',
    ],
  },

  // -------------------------------------------------------------------------
  // Tích phân hàm chẵn/lẻ & Đổi cận tuyến tính
  // -------------------------------------------------------------------------
  {
    id: 'ch4-integral-oddeven',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'II. Tích phân · Tính nhanh',
    title: 'Hàm số chẵn, lẻ & Đổi cận $f(ax + b)$',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Tính nhanh tích phân',
        title: 'Cận đối xứng $[-a; a]$ & Đổi cận tuyến tính',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'ochre',
        items: [
          {
            label: 'Hàm số LẺ ($f(-x) = -f(x)$)',
            latex: "\\int_{-a}^a f(x)\\,dx = 0",
            highlight: true,
            tag: 'Giải nhanh',
          },
          {
            label: 'Hàm số CHẴN ($f(-x) = f(x)$)',
            latex: "\\int_{-a}^a f(x)\\,dx = 2 \\int_0^a f(x)\\,dx",
            highlight: true,
            tag: 'Giải nhanh',
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'integral-odd-even',
        height: 155,
        caption: 'Hàm lẻ: hai miền đối xứng triệt tiêu ($=0$) · Hàm chẵn: đối xứng qua $Oy$ cộng đôi',
      },
      {
        type: 'concept-card',
        title: 'Đổi biến nhanh cho hàm hợp $f(ax + b)$ ($a \\ne 0$)',
        accent: 'aizome',
        formula: "\\int_{\\alpha}^{\\beta} f(ax + b)\\,dx = \\frac{1}{a} \\int_{a\\alpha + b}^{a\\beta + b} f(x)\\,dx",
        note: 'Đổi hai cận $\\alpha \\mapsto a\\alpha + b$, $\\beta \\mapsto a\\beta + b$ rồi nhân hệ số $\\frac{1}{a}$.',
      },
    ],
    keywords: [
      'hàm số lẻ',
      'hàm số chẵn',
      'cận đối xứng',
      'đổi biến tuyến tính',
      'f(ax+b)',
    ],
  },

  // -------------------------------------------------------------------------
  // Tích phân một số hàm số cơ bản
  // -------------------------------------------------------------------------
  {
    id: 'ch4-integral-table',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'II. Tích phân · 3. Bảng tra nhanh',
    title: 'Tích phân một số hàm số cơ bản',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: '3. Tích phân thường gặp',
        title: 'Bảng tính nhanh tích phân xác định',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'pine',
        items: [
          {
            latex: "\\int_a^b x^{\\alpha}\\,dx = \\frac{b^{\\alpha + 1} - a^{\\alpha + 1}}{\\alpha + 1}",
            condition: '$\\alpha \\ne -1$',
          },
          {
            latex: "\\int_a^b \\frac{1}{x}\\,dx = \\ln|b| - \\ln|a|",
            condition: '$0 \\notin [a; b]$',
          },
          { latex: "\\int_a^b \\sin x\\,dx = \\cos a - \\cos b" },
          { latex: "\\int_a^b \\cos x\\,dx = \\sin b - \\sin a" },
          {
            latex: "\\int_a^b \\frac{1}{\\sin^2 x}\\,dx = \\cot a - \\cot b",
            condition: 'Liên tục trên $[a; b]$',
          },
          {
            latex: "\\int_{\\alpha}^{\\beta} a^x\\,dx = \\frac{a^{\\beta} - a^{\\alpha}}{\\ln a}",
            condition: '$a > 0,\\; a \\ne 1$',
          },
          {
            latex: "\\int_a^b \\frac{1}{\\cos^2 x}\\,dx = \\tan b - \\tan a",
            condition: 'Liên tục trên $[a; b]$',
          },
          { latex: "\\int_a^b e^x\\,dx = e^b - e^a" },
        ],
      },
      {
        type: 'tip-box',
        kind: 'chuy',
        title: 'Kiểm tra dấu và tính liên tục',
        content: 'Nhớ đảo thứ tự cận khi nguyên hàm mang dấu trừ ($\\sin x \\to \\cos a - \\cos b$; $\\frac{1}{\\sin^2 x} \\to \\cot a - \\cot b$) và luôn kiểm tra hàm liên tục trên $[a; b]$.',
      },
    ],
    keywords: [
      'tích phân một số hàm số',
      'tích phân lượng giác',
      'tích phân mũ',
    ],
  },

  // -------------------------------------------------------------------------
  // Ứng dụng hình học: Tính diện tích hình phẳng (3 dạng)
  // -------------------------------------------------------------------------
  {
    id: 'ch4-area-cases',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'II. Tích phân · 4. Diện tích hình phẳng',
    title: 'Tính diện tích hình phẳng (3 dạng)',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: '4. Ứng dụng hình học',
        title: 'Tính diện tích hình phẳng',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'vermilion',
        items: [
          {
            label: 'Dạng 1 — Giới hạn bởi $y = f(x)$, $Ox$, $x = a$, $x = b$',
            latex: "S = \\int_a^b |f(x)|\\,dx",
            note: 'Nếu $f(x)$ không đổi dấu trên $[a; b]$: $S = \\left|\\int_a^b f(x)\\,dx\\right|$.',
            highlight: true,
          },
          {
            label: 'Dạng 2 — Giới hạn bởi $y = f(x)$, $y = g(x)$, $x = a$, $x = b$',
            latex: "S = \\int_a^b |f(x) - g(x)|\\,dx",
            note: 'Nếu $f(x) - g(x)$ không đổi dấu trên $[a; b]$: $S = \\left|\\int_a^b [f(x) - g(x)]\\,dx\\right|$.',
            highlight: true,
          },
          {
            label: 'Dạng 3 — Giới hạn chỉ bởi hai đồ thị $y = f(x)$ và $y = g(x)$',
            latex: "S = \\int_a^b |f(x) - g(x)|\\,dx",
            note: 'Giải $f(x) = g(x)$ lấy $a$ là nghiệm bé nhất, $b$ là nghiệm lớn nhất.',
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'integral-area-cases',
        height: 145,
        caption: 'Minh họa 3 dạng hình phẳng $S$: một đường với $Ox$, hai đường trên $[a; b]$, và hai đường cắt nhau',
      },
    ],
    keywords: [
      'diện tích hình phẳng',
      'trị tuyệt đối',
      'hoành độ giao điểm',
      'ứng dụng tích phân',
    ],
  },

  // -------------------------------------------------------------------------
  // Tính nhanh diện tích Parabol & Elip
  // -------------------------------------------------------------------------
  {
    id: 'ch4-quick-area',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'II. Tích phân · Tính nhanh',
    title: 'Tính nhanh diện tích Parabol & Elip',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Tính nhanh',
        title: 'Diện tích cổng Parabol & hình Elip',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'ochre',
        items: [
          {
            label: 'Diện tích cổng Parabol',
            latex: "S = \\frac{4}{3} R \\cdot h",
            note: 'nửa bề rộng đáy $R$, chiều cao $h$',
            highlight: true,
            tag: 'Giải nhanh',
          },
          {
            label: 'Diện tích hình Elip',
            latex: "S = \\pi \\cdot a \\cdot b",
            note: 'hai bán trục $a, b$',
            highlight: true,
            tag: 'Giải nhanh',
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'quick-parabola-ellipse',
        height: 170,
        caption: 'Kích thước $(R, h)$ của cổng Parabol và hai bán trục $(a, b)$ của hình Elip',
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Mẹo nhớ cực nhanh',
        content: 'Cổng Parabol có diện tích bằng **$\\frac{2}{3}$ hình chữ nhật bao quanh** ($2R \\times h \\Rightarrow \\frac{2}{3}\\cdot 2Rh = \\frac{4}{3}Rh$). Hình Elip là đường tròn kéo giãn theo hai bán trục $a, b$ nên $S = \\pi ab$.',
      },
    ],
    keywords: [
      'diện tích cổng parabol',
      'diện tích elip',
      'tính nhanh',
    ],
  },

  // -------------------------------------------------------------------------
  // Thể tích vật thể theo thiết diện S(x)
  // -------------------------------------------------------------------------
  {
    id: 'ch4-volume-slice',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'II. Tích phân · Thể tích vật thể',
    title: 'Tính thể tích vật thể theo mặt cắt $S(x)$',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Thể tích vật thể',
        title: 'Thể tích vật thể bằng tích phân diện tích thiết diện',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'concept-card',
        title: 'Công thức tổng quát theo mặt cắt vuông góc $Ox$',
        accent: 'aizome',
        body: 'Vật thể giới hạn bởi hai mặt phẳng vuông góc với trục $Ox$ tại $x = a$ và $x = b$. Mặt phẳng vuông góc $Ox$ tại điểm có hoành độ $x \\in [a; b]$ cắt vật thể theo thiết diện có diện tích $S(x)$ (liên tục trên $[a; b]$):',
        formula: "V = \\int_a^b S(x)\\,dx",
      },
      {
        type: 'diagram',
        diagramId: 'volume-slice-sx',
        height: 185,
        caption: 'Thiết diện $S(x)$ vuông góc trục $Ox$ quét liên tục từ $x = a$ đến $x = b$',
      },
      {
        type: 'tip-box',
        kind: 'chuy',
        title: 'Phân biệt với khối tròn xoay',
        content: 'Công thức $V = \\int_a^b S(x)\\,dx$ **KHÔNG** có chữ $\\pi$ phía trước (vì $\\pi$ chỉ xuất hiện khi bản thân thiết diện $S(x)$ là hình tròn $\\pi R^2$).',
      },
    ],
    keywords: [
      'thể tích vật thể',
      'thiết diện S(x)',
      'mặt cắt',
    ],
  },

  // -------------------------------------------------------------------------
  // Thể tích khối tròn xoay (quanh Ox & mở rộng quanh Oy)
  // -------------------------------------------------------------------------
  {
    id: 'ch4-volume-rev',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'II. Tích phân · Khối tròn xoay',
    title: 'Tính thể tích khối tròn xoay',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Khối tròn xoay',
        title: 'Thể tích khối tròn xoay quanh $Ox$ và $Oy$',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'pine',
        items: [
          {
            label: 'Quay quanh trục hoành $Ox$',
            latex: "V = \\pi \\int_a^b f^2(x)\\,dx",
            note: 'Giới hạn bởi $y=f(x)$ liên tục, $Ox$, $x=a$, $x=b$; lát cắt bán kính $f(x_0)$.',
            highlight: true,
          },
          {
            label: 'Mở rộng — Quay quanh trục tung $Oy$',
            latex: "V = \\pi \\int_c^d f^2(y)\\,dy",
            note: 'Giới hạn bởi $x=f(y)$, $Oy$, hai đường thẳng $y=c$, $y=d$.',
            highlight: true,
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'volume-revolution-ox-oy',
        height: 165,
        caption: 'Khối tròn xoay quanh trục $Ox$ (trên) và mở rộng quanh trục $Oy$ (dưới)',
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Hai lỗi sai trắc nghiệm kinh điển',
        content: 'Luôn kiểm tra đủ cả **hệ số $\\pi$ phía trước** lẫn **bình phương $f^2(x)$** trong dấu tích phân!',
      },
    ],
    keywords: [
      'thể tích khối tròn xoay',
      'quay quanh Ox',
      'quay quanh Oy',
      'pi f^2(x)',
    ],
  },

  // -------------------------------------------------------------------------
  // 6 công thức tính thể tích đặc biệt
  // -------------------------------------------------------------------------
  {
    id: 'ch4-volume-special',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'II. Tích phân · Giải nhanh',
    title: '6 công thức tính thể tích đặc biệt',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Công thức nhanh',
        title: 'Một số công thức tính thể tích hay gặp',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'diagram',
        diagramId: 'special-volumes-6',
        height: 165,
        caption: 'Chỏm cầu · Chảo Parabol · Khối hình xuyến · Nón cụt · Hình nêm loại 1 & 2',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'vermilion',
        items: [
          {
            label: 'Chỏm cầu (bán kính $R$, cao $h$)',
            latex: "V = \\frac{1}{3}\\pi h^2 (3R - h)",
            highlight: true,
          },
          {
            label: 'Chảo Parabol (bán kính $R$, cao $h$)',
            latex: "V = \\frac{1}{2}\\pi R^2 h",
            highlight: true,
          },
          {
            label: 'Khối hình xuyến (ngoài $R$, trong $r$)',
            latex: "V = 2\\pi^2 \\left(\\frac{R + r}{2}\\right)\\left(\\frac{R - r}{2}\\right)^2",
          },
          {
            label: 'Khối nón cụt (đáy $R, r$, cao $h$)',
            latex: "V = \\frac{1}{3}\\pi h (R^2 + Rr + r^2)",
            highlight: true,
          },
          {
            label: 'Hình nêm loại 1 ($R$, góc $\\alpha$)',
            latex: "V = \\frac{2}{3} R^3 \\tan\\alpha",
          },
          {
            label: 'Hình nêm loại 2 ($R$, góc $\\alpha$)',
            latex: "V = \\left(\\frac{\\pi}{2} - \\frac{2}{3}\\right) R^3 \\tan\\alpha",
          },
        ],
      },
    ],
    keywords: [
      'chỏm cầu',
      'chảo parabol',
      'hình xuyến',
      'torus',
      'khối nón cụt',
      'hình nêm loại 1',
      'hình nêm loại 2',
    ],
  },

  // -------------------------------------------------------------------------
  // Bài toán thực tế Ch.4 — Dạng 1: Chuyển động
  // -------------------------------------------------------------------------
  {
    id: 'ch4-applied-motion',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'III. Bài toán thực tế · Dạng 1',
    title: 'Bài toán chuyển động',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III. Bài toán thực tế',
        title: '1. Bài toán chuyển động',
        subtitle: 'Suy ngược $a(t) \\to v(t) \\to s(t)$ bằng nguyên hàm và tích phân',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Vận tốc từ gia tốc',
            latex: "v(t) = \\int a(t)\\,dt",
            highlight: true,
          },
          {
            label: 'Quãng đường từ vận tốc',
            latex: "s(t) = \\int v(t)\\,dt",
            highlight: true,
          },
        ],
      },
      {
        type: 'example-box',
        badge: 'Ví dụ chuyển động',
        title: 'Quãng đường ô tô đi được sau khi hãm phanh',
        problem: 'Ô tô đang chạy $18\\text{ m/s}$ thì hãm phanh, chuyển động chậm dần đều với $v(t) = -36t + 18\\text{ (m/s)}$ ($t$ tính bằng giây). Hỏi từ lúc hãm phanh đến khi dừng hẳn, ô tô đi thêm bao nhiêu mét?',
        steps: [
          'Nguyên hàm vận tốc: $s(t) = \\int v(t)\\,dt = -18t^2 + 18t + C$.',
          'Do $s(0) = 0 \\Rightarrow C = 0$, suy ra $s(t) = -18t^2 + 18t$.',
          'Ô tô dừng hẳn khi $v(t) = 0 \\iff -36t + 18 = 0 \\iff t = 0{,}5\\text{ (s)}$.',
          'Tính quãng đường: $s(0{,}5) = -18(0{,}5)^2 + 18(0{,}5) = 4{,}5\\text{ (m)}$.',
        ],
        answer: 'Ô tô còn di chuyển thêm $4{,}5\\text{ m}$ (hoặc bấm trực tiếp $\\int_0^{0{,}5} (-36t + 18)\\,dt = 4{,}5\\text{ m}$).',
      },
    ],
    keywords: [
      'bài toán chuyển động',
      'ô tô hãm phanh',
      'vận tốc',
      'gia tốc',
      'quãng đường',
    ],
  },

  // -------------------------------------------------------------------------
  // Bài toán thực tế Ch.4 — Dạng 2: Diện tích, thể tích (Mảnh vườn Elip)
  // -------------------------------------------------------------------------
  {
    id: 'ch4-applied-area',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'III. Bài toán thực tế · Dạng 2',
    title: 'Bài toán diện tích, thể tích thực tế',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III. Bài toán thực tế',
        title: '2. Bài toán diện tích, thể tích',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'step-flow',
        direction: 'horizontal',
        accent: 'pine',
        steps: [
          { step: 'B1', title: 'Gắn hệ trục', detail: 'Nhận dạng đường biên và chọn hệ trục $Oxy$.' },
          { step: 'B2', title: 'Lập phương trình', detail: 'Tìm tham số đường cong (parabol, elip...).' },
          { step: 'B3', title: 'Tính $S, V$', detail: 'Áp dụng tích phân tính diện tích / thể tích.' },
          { step: 'B4', title: 'Quy đổi', detail: 'Tiền = đơn giá × $S$; Khối lượng = $V$ × KLR.' },
        ],
      },
      {
        type: 'example-box',
        badge: 'Ví dụ thực tế',
        title: 'Trồng hoa trên mảnh vườn hình Elip của bác Tô',
        problem: 'Mảnh vườn elip có trục lớn $16\\text{ m}$, trục bé $10\\text{ m}$. Bác Tô trồng hoa trên dải đất rộng $8\\text{ m}$ nhận trục bé làm trục đối xứng, kinh phí $100\\,000\\text{ đồng/m}^2$. Tính tiền trồng hoa (làm tròn đến hàng nghìn).',
        steps: [
          'Chọn hệ trục tâm $O$: $a = 8, b = 5 \\Rightarrow \\dfrac{x^2}{8^2} + \\dfrac{y^2}{5^2} = 1$.',
          'Xét nhánh trên ở góc phần tư I trên $[0; 4]$: $y = \\dfrac{5}{8}\\sqrt{8^2 - x^2}$.',
        ],
        diagramId: 'ellipse-garden',
        diagramCaption: 'Elip trục lớn $[-8; 8]$, trục bé $[-5; 5]$, dải hoa trên $[-4; 4]$ (xem lời giải tiếp trang bên)',
      },
    ],
    keywords: [
      'bài toán diện tích thể tích',
      'mảnh vườn elip',
      'bác Tô',
      'đơn giá',
      'khối lượng riêng',
    ],
  },

  // -------------------------------------------------------------------------
  // Tiếp ví dụ Elip & Dạng 3: Bài toán giá trị trung bình
  // -------------------------------------------------------------------------
  {
    id: 'ch4-applied-avg',
    chapterId: 'ch4',
    chapterTitle: 'Chủ đề 4: Nguyên hàm và Tích phân',
    sectionTag: 'III. Bài toán thực tế · Dạng 3',
    title: 'Hoàn tất Elip & Bài toán giá trị trung bình',
    layout: 'standard',
    blocks: [
      {
        type: 'formula-grid',
        title: 'Hoàn tất ví dụ mảnh vườn Elip (tiếp trang trước)',
        columns: 2,
        accent: 'pine',
        items: [
          {
            label: 'Diện tích phần trồng hoa (gấp 4 lần góc I)',
            latex: "S = 4 \\int_0^4 \\frac{5}{8}\\sqrt{8^2 - x^2}\\,dx \\approx 76{,}5289\\text{ m}^2",
            highlight: true,
          },
          {
            label: 'Chi phí trồng hoa ($\\text{đơn giá} \\times S$)',
            latex: "100\\,000 \\times 76{,}5289 \\approx 7\\,653\\,000\\text{ đồng}",
          },
        ],
      },
      {
        type: 'section-header',
        badge: 'III. Bài toán thực tế',
        title: '3. Bài toán giá trị trung bình',
        subtitle: 'Tính giá trị trung bình của đại lượng mô tả bởi $f(x)$ trên $[a; b]$',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'ochre',
        items: [
          {
            label: 'Công thức giá trị trung bình',
            latex: "\\text{TB} = \\frac{1}{b - a} \\int_a^b f(x)\\,dx",
            highlight: true,
            tag: 'Hay thi',
          },
        ],
      },
      {
        type: 'example-box',
        badge: 'Ví dụ nhiệt độ',
        title: 'Nhiệt độ trung bình từ 6h sáng đến 6h chiều',
        problem: 'Nhiệt độ theo giờ $t$ là $T(t) = -0{,}1t^2 + 2t + 18$ ($0 \\le t \\le 24$, đơn vị $^\\circ\\text{C}$). Tính nhiệt độ trung bình từ $6$ giờ sáng đến $6$ giờ chiều.',
        steps: [
          'Đổi sang hệ $24$ giờ: $6$ giờ sáng $\\to t = 6$; $6$ giờ chiều $\\to t = 18$.',
          'Áp dụng công thức: $T_{\\text{tb}} = \\dfrac{1}{18 - 6}\\int_6^{18} (-0{,}1t^2 + 2t + 18)\\,dt = 26{,}4\\; (^\\circ\\text{C})$.',
        ],
        answer: 'Nhiệt độ trung bình là $26{,}4\\,^\\circ\\text{C}$.',
        tip: 'Tránh bẫy thời gian: luôn đổi 6 giờ chiều thành 18 giờ trước khi đặt cận!',
      },
    ],
    keywords: [
      'giá trị trung bình',
      'nhiệt độ trung bình',
      'bài toán elip',
      'đổi đơn vị giờ',
    ],
  },
];

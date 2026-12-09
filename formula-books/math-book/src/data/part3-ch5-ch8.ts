import type { BookPageData } from '../types/book';

/**
 * KISEKI — Quỹ Tích Toán Học (Sổ Tay Toán THPT)
 * Part 3: Chủ đề 5 (Hình học không gian),
 *         Chủ đề 6 (Vectơ & Tọa độ Oxyz),
 *         Chủ đề 7 (Một số yếu tố thống kê),
 *         Chủ đề 8 (Một số yếu tố xác suất),
 *         Trang ghi chú công thức cá nhân.
 * Paginated cleanly for zero vertical overflow at both 1440×900 and 1280×800.
 */
export const PART3_PAGES: BookPageData[] = [
  // =========================================================================
  // CHỦ ĐỀ 5: HÌNH HỌC KHÔNG GIAN (13 pages)
  // =========================================================================
  {
    id: 'ch5-angles-lines',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'I. Góc trong không gian',
    title: 'Hình học không gian & Góc giữa hai đường thẳng',
    layout: 'opener',
    blocks: [
      {
        type: 'anime-banner',
        image: './images/ch5-3d-geometry.png',
        alt: 'Minh họa anime hình học không gian với khối chóp, lăng trụ và mặt phẳng phát sáng',
        variant: 'opener',
      },
      {
        type: 'section-header',
        badge: 'Chủ đề 5',
        title: 'Hình học không gian',
        subtitle: 'Góc · Quan hệ vuông góc · Khoảng cách · Thể tích · Tọa độ hóa',
        level: 1,
        accent: 'ochre',
      },
      {
        type: 'concept-card',
        title: 'I.1 · Góc giữa hai đường thẳng',
        accent: 'ochre',
        body: 'Góc giữa hai đường thẳng $a$ và $b$ là góc giữa hai đường thẳng $a\'$ và $b\'$ cùng đi qua một điểm $O$ và lần lượt song song (hoặc trùng) với $a$ và $b$.',
        bullets: [
          '**Cách 1:** Tìm các đường thẳng song song có sẵn trong hình rồi tính theo định nghĩa.',
          '**Cách 2 (Kẻ thêm):** Từ một điểm thuận lợi trên $a$, kẻ $a\' \\parallel b$. Khi đó $(a, b) = (a, a\')$.',
        ],
        formula: '(a, b) = (a\', b\'), \\quad 0^\\circ \\le (a, b) \\le 90^\\circ',
      },
    ],
    keywords: [
      'hình học không gian',
      'góc trong không gian',
      'góc giữa hai đường thẳng',
      'song song',
    ],
  },

  {
    id: 'ch5-angles-line-plane',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'I. Góc trong không gian',
    title: 'Góc giữa đường thẳng và mặt phẳng',
    layout: 'standard',
    blocks: [
      {
        type: 'diagram',
        diagramId: 'space-angle-lines',
        caption: 'Tịnh tiến song song để đưa hai đường thẳng $a, b$ về cùng đi qua điểm $O$',
        height: 130,
        compact: true,
      },
      {
        type: 'section-header',
        badge: 'I · Mục 2',
        title: 'Góc giữa đường thẳng và mặt phẳng',
        subtitle: 'Khi $d \\not\\perp (P)$, góc $(d,(P))$ là góc giữa $d$ và hình chiếu $d\'$ của $d$ lên $(P)$ ($0^\\circ \\to 90^\\circ$)',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'step-flow',
        direction: 'horizontal',
        accent: 'ochre',
        steps: [
          {
            step: 'B1',
            title: 'Tìm giao điểm',
            detail: 'Xác định $O = d \\cap (P)$.',
          },
          {
            step: 'B2',
            title: 'Hạ hình chiếu $H$',
            detail: 'Lấy $A \\in d$, tìm hình chiếu $H$ của $A$ xuống $(P)$.',
          },
          {
            step: 'B3',
            title: 'Kết luận góc',
            latex: '\\bigl(d, (P)\\bigr) = \\widehat{AOH}',
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'space-angle-line-plane',
        caption: 'Tìm giao điểm $O$, hạ $AH \\perp (P)$ để xác định góc $\\widehat{AOH}$',
        height: 140,
        compact: true,
      },
    ],
    keywords: [
      'góc giữa đường thẳng và mặt phẳng',
      'hình chiếu vuông góc',
      'giao điểm',
      'góc AOH',
    ],
  },

  {
    id: 'ch5-angles-planes',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'I. Góc trong không gian',
    title: 'Góc giữa hai mặt phẳng',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'I · Mục 3',
        title: 'Góc giữa hai mặt phẳng',
        subtitle: 'Miền giá trị: $0^\\circ \\le ((P), (Q)) \\le 90^\\circ$',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'concept-card',
        title: 'Cách 1 — Dùng định nghĩa (qua hai pháp tuyến)',
        accent: 'ochre',
        body: 'Góc giữa hai mặt phẳng $(P)$ và $(Q)$ là góc giữa hai đường thẳng lần lượt vuông góc với hai mặt phẳng đó.',
        formula: 'a \\perp (P),\\; b \\perp (Q) \\Rightarrow \\bigl((P), (Q)\\bigr) = (a, b)',
      },
      {
        type: 'step-flow',
        title: 'Cách 2 — Xác định thông qua giao tuyến $d$',
        direction: 'horizontal',
        accent: 'aizome',
        steps: [
          {
            step: 'B1',
            title: 'Tìm giao tuyến',
            latex: 'd = (P) \\cap (Q)',
          },
          {
            step: 'B2',
            title: 'Dựng đường cao',
            detail: 'Lấy $A \\in (Q)$, tìm hoặc dựng $AB \\perp (P)$ tại $B$.',
          },
          {
            step: 'B3',
            title: 'Kẻ tới giao tuyến',
            detail: 'Kẻ $BH \\perp d$ tại $H$. Khi đó:',
            latex: '\\bigl((P), (Q)\\bigr) = \\widehat{AHB}',
          },
        ],
        footnote: 'Bản chất: Góc giữa hai đường thẳng thuộc $(P)$ và $(Q)$ cùng vuông góc với giao tuyến $d$.',
      },
      {
        type: 'diagram',
        diagramId: 'space-angle-planes',
        caption: 'Góc giữa hai mặt phẳng qua giao tuyến $d$ và góc phẳng nhị diện $\\widehat{xOy}$',
        height: 155,
      },
    ],
    keywords: [
      'góc giữa hai mặt phẳng',
      'giao tuyến',
      'góc AHB',
      'hình học không gian',
    ],
  },

  {
    id: 'ch5-dihedral-perp-lines',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'I & II. Góc nhị diện · Vuông góc',
    title: 'Góc nhị diện & Đường thẳng vuông góc mặt phẳng',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'I · Mục 4',
        title: 'Góc nhị diện',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'concept-card',
        title: 'Góc phẳng nhị diện $[P, d, Q]$',
        accent: 'vermilion',
        body: 'Là góc $\\widehat{xOy}$ có đỉnh $O$ nằm trên cạnh nhị diện $d$, hai cạnh $Ox, Oy$ lần lượt nằm trên hai mặt $(Q), (P)$ và cùng vuông góc với cạnh $d$.',
        formula: '0^\\circ \\le \\text{số đo góc nhị diện} \\le 180^\\circ',
      },
      {
        type: 'tip-box',
        kind: 'chuy',
        title: 'Phân biệt $90^\\circ$ và $180^\\circ$',
        content: 'Góc giữa **hai mặt phẳng** luôn không tù ($0^\\circ \\to 90^\\circ$), còn **góc nhị diện** (hay góc phẳng nhị diện) có thể là góc tù, nhận giá trị từ $0^\\circ$ đến $180^\\circ$.',
      },
      {
        type: 'section-header',
        badge: 'II · Vuông góc',
        title: 'Hai đường thẳng vuông góc & Đường vuông góc mặt',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'pine',
        items: [
          {
            label: 'Hai đường thẳng vuông góc',
            latex: 'a \\perp b \\Leftrightarrow (a, b) = 90^\\circ',
            note: 'Có thể cắt nhau hoặc chéo nhau.',
          },
          {
            label: 'Đường thẳng vuông góc mặt phẳng',
            latex: '\\begin{cases} d \\perp a,\\; d \\perp b \\\\ a, b \\subset (P),\\; a \\cap b \\ne \\emptyset \\end{cases} \\Rightarrow d \\perp (P)',
            highlight: true,
            note: 'Chứng minh $d$ vuông góc với **hai đường cắt nhau** trong $(P)$.',
          },
        ],
      },
    ],
    keywords: [
      'góc nhị diện',
      'góc phẳng nhị diện',
      'hai đường thẳng vuông góc',
      'đường thẳng vuông góc mặt phẳng',
    ],
  },

  {
    id: 'ch5-perp-planes',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'II. Quan hệ vuông góc trong không gian',
    title: 'Hai mặt phẳng vuông góc & Hệ quả giao tuyến',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II · Tiếp theo',
        title: 'Hai mặt phẳng vuông góc $(P) \\perp (Q)$',
        subtitle: 'Xảy ra khi và chỉ khi một trong bốn góc nhị diện tạo bởi hai mặt là góc nhị diện vuông',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'concept-card',
        title: 'Cách chứng minh & Hai hệ quả cốt lõi',
        accent: 'pine',
        bullets: [
          '**Chứng minh $(P) \\perp (Q)$:** Chỉ ra trong mặt phẳng này chứa một đường thẳng vuông góc với mặt phẳng kia ($d \\subset (P),\\; d \\perp (Q)$).',
          '**Hệ quả 1:** Nếu $(P) \\perp (Q)$ theo giao tuyến $\\Delta$, mọi đường thẳng nằm trong $(P)$ và vuông góc với $\\Delta$ thì vuông góc với $(Q)$.',
          '**Hệ quả 2:** Hai mặt phẳng cắt nhau $(P), (Q)$ cùng vuông góc với mặt phẳng thứ ba $(R)$ thì giao tuyến $d = (P) \\cap (Q)$ vuông góc với $(R)$.',
        ],
        formula: '\\begin{cases} (P) \\perp (R),\\; (Q) \\perp (R) \\\\ d = (P) \\cap (Q) \\end{cases} \\Rightarrow d \\perp (R)',
      },
      {
        type: 'diagram',
        diagramId: 'space-perp-relations',
        caption: 'Bốn mô hình quan hệ vuông góc: đường–đường, đường–mặt, mặt–mặt và giao tuyến vuông góc $(R)$',
        height: 175,
      },
    ],
    keywords: [
      'hai mặt phẳng vuông góc',
      'giao tuyến vuông góc',
      'hai mặt phẳng cùng vuông góc mặt phẳng thứ ba',
      'quan hệ vuông góc',
    ],
  },

  {
    id: 'ch5-distances-basic',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'III. Khoảng cách',
    title: 'Năm dạng khoảng cách cơ bản trong không gian',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III · Khoảng cách',
        title: 'Khoảng cách cơ bản trong không gian',
        subtitle: 'Mọi khoảng cách song song đều quy về khoảng cách từ một điểm bất kì',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'comparison-table',
        accent: 'ochre',
        compact: true,
        headers: ['Dạng khoảng cách', 'Cách xác định', 'Công thức'],
        rows: [
          ['Từ điểm $M$ đến đường thẳng $\\Delta$', 'Hạ $MH \\perp \\Delta$ tại $H$.', '$d(M, \\Delta) = MH$'],
          ['Từ điểm $M$ đến mặt phẳng $(P)$', 'Hạ $MH \\perp (P)$ tại $H$.', '$d(M, (P)) = MH$'],
          ['Hai đường thẳng song song $a \\parallel b$', 'Từ $A \\in a$ hạ $AB \\perp b$.', '$d(a, b) = AB$'],
          ['Hai mặt phẳng song song $(P) \\parallel (Q)$', 'Từ $A \\in (P)$ hạ $AH \\perp (Q)$.', '$d((P), (Q)) = AH$'],
          ['Đường thẳng $a \\parallel (P)$', 'Từ $A \\in a$ hạ $AH \\perp (P)$.', '$d(a, (P)) = AH$'],
        ],
      },
      {
        type: 'diagram',
        diagramId: 'space-distances',
        caption: 'Năm mô hình khoảng cách cơ bản trong không gian 3D',
        height: 175,
      },
    ],
    keywords: [
      'khoảng cách',
      'khoảng cách từ điểm đến đường thẳng',
      'khoảng cách từ điểm đến mặt phẳng',
      'hai đường thẳng song song',
      'hai mặt phẳng song song',
    ],
  },

  {
    id: 'ch5-skew-pyramid-angles',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'III & IV. Chéo nhau · Góc trong hình chóp',
    title: 'Khoảng cách 2 đường chéo nhau & Góc trong hình chóp',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III · Nâng cao',
        title: 'Khoảng cách giữa hai đường thẳng chéo nhau',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'concept-card',
        title: 'Đoạn vuông góc chung & Quy về mặt phẳng song song',
        accent: 'vermilion',
        body: 'Bằng độ dài đoạn vuông góc chung $MN$. Cách dựng nhanh: từ $N \\in b$ kẻ $a\' \\parallel a$, gọi $(\\alpha) = (a\', b)$ chứa $b$ và song song $a$.',
        formula: 'd(a, b) = d\\bigl(a, (\\alpha)\\bigr) = d\\bigl(M, (\\alpha)\\bigr)',
      },
      {
        type: 'section-header',
        badge: 'IV · Hình chóp',
        title: 'Các góc thường gặp trong hình chóp (biết đường cao $SA$)',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'ochre',
        items: [
          {
            label: 'Góc giữa cạnh bên $SM$ và mặt đáy',
            latex: '\\bigl(SM, (\\text{đáy})\\bigr) = \\widehat{SMA}',
            note: '$AM$ là hình chiếu của $SM$ trên mặt đáy.',
            highlight: true,
          },
          {
            label: 'Góc giữa mặt bên chứa $S$ và mặt đáy',
            latex: '\\begin{cases} d = (\\text{mặt bên}) \\cap (\\text{đáy}) \\\\ AM \\perp d \\text{ tại } M \\end{cases} \\Rightarrow \\alpha = \\widehat{SMA}',
            note: 'Tìm giao tuyến $d$, kẻ $AM \\perp d$, nối $SM$.',
            highlight: true,
          },
        ],
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Kỹ thuật đổi điểm quy về chân đường cao',
        content: 'Nếu điểm cần tính khoảng cách khó hạ vuông góc trực tiếp, hãy tìm đường thẳng song song hoặc cắt mặt phẳng để quy tỉ số về **chân đường cao $A$**.',
      },
    ],
    keywords: [
      'khoảng cách hai đường thẳng chéo nhau',
      'đoạn vuông góc chung',
      'hình chóp',
      'góc cạnh bên với đáy',
      'góc mặt bên với đáy',
    ],
  },

  {
    id: 'ch5-pyramid-distances',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'IV. Khoảng cách từ chân đường cao',
    title: 'Khoảng cách từ chân đường cao $A$ trong hình chóp',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'IV · Hai mô hình vàng',
        title: 'Khoảng cách từ chân đường cao $A$',
        subtitle: 'Xét hình chóp có đường cao $SA \\perp$ mặt phẳng đáy',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: '1 nét kẻ — Từ $A$ đến cạnh bên $SM$',
            latex: 'AH \\perp SM \\text{ tại } H \\Rightarrow d(A, SM) = AH',
            note: 'Hệ thức tam giác vuông $SAM$: $\\dfrac{1}{AH^2} = \\dfrac{1}{SA^2} + \\dfrac{1}{AM^2}$.',
            highlight: true,
          },
          {
            label: '2 nét kẻ — Từ $A$ đến mặt bên chứa $S$',
            latex: '\\begin{cases} AM \\perp d \\text{ tại } M \\\\ AH \\perp SM \\text{ tại } H \\end{cases} \\Rightarrow d\\bigl(A, (\\text{mặt bên})\\bigr) = AH',
            note: 'Với $d$ là giao tuyến của mặt bên và mặt đáy.',
            highlight: true,
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'pyramid-angles-dist',
        caption: 'Bốn mô hình góc và khoảng cách kinh điển trong hình chóp có đường cao $SA$',
        height: 195,
      },
    ],
    keywords: [
      'khoảng cách từ chân đường cao',
      'khoảng cách đến cạnh bên',
      'khoảng cách đến mặt bên',
      'hệ thức lượng tam giác vuông',
    ],
  },

  {
    id: 'ch5-plane-areas-triangles',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'V. Diện tích các hình thường gặp',
    title: 'Diện tích các loại tam giác',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'V · Tam giác',
        title: 'Diện tích các loại tam giác thường gặp',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'pine',
        items: [
          {
            label: 'Tam giác thường $\\triangle ABC$',
            latex: 'S = \\frac{1}{2} h_a \\cdot a = \\frac{1}{2} b c \\sin A',
          },
          {
            label: 'Công thức Heron',
            latex: 'S = \\sqrt{p(p-a)(p-b)(p-c)}',
            condition: 'Nửa chu vi $p = \\dfrac{a+b+c}{2}$.',
          },
          {
            label: 'Tam giác vuông tại $A$',
            latex: 'S = \\frac{1}{2} AB \\cdot AC',
          },
          {
            label: 'Tam giác đều cạnh $a$',
            latex: 'S = \\frac{a^2\\sqrt{3}}{4}, \\quad h = \\frac{a\\sqrt{3}}{2}',
            highlight: true,
            tag: 'Trọng tâm',
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'plane-areas-shapes',
        caption: 'Các hình phẳng thường làm mặt đáy của khối chóp và khối lăng trụ',
        height: 180,
      },
    ],
    keywords: [
      'diện tích tam giác',
      'công thức Heron',
      'tam giác vuông',
      'tam giác đều',
    ],
  },

  {
    id: 'ch5-plane-areas-quads-prisms',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'V & VI. Tứ giác · Lăng trụ',
    title: 'Diện tích tứ giác, hình tròn & Thể tích lăng trụ, hình hộp',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'V · Tứ giác & Tròn',
        title: 'Diện tích tứ giác và hình tròn',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 3,
        accent: 'pine',
        items: [
          { label: 'Hình vuông cạnh $a$', latex: 'S = a^2' },
          { label: 'Hình chữ nhật', latex: 'S = AB \\cdot AD' },
          { label: 'Hình bình hành', latex: 'S = h_a \\cdot a' },
          { label: 'Hình thoi', latex: 'S = \\frac{AC \\cdot BD}{2}' },
          { label: 'Hình thang', latex: 'S = \\frac{(AB + CD) \\cdot AH}{2}' },
          { label: 'Hình tròn bán kính $R$', latex: 'S = \\pi R^2' },
        ],
      },
      {
        type: 'section-header',
        badge: 'VI · Lăng trụ & Hình hộp',
        title: 'Thể tích khối lăng trụ và hình hộp',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 3,
        accent: 'aizome',
        items: [
          {
            label: 'Khối lăng trụ',
            latex: 'V = S \\cdot h',
            note: '$S$: diện tích đáy; $h$: chiều cao.',
            highlight: true,
          },
          {
            label: 'Khối lập phương',
            latex: 'V = a^3',
            note: 'Đường chéo bằng $a\\sqrt{3}$.',
          },
          {
            label: 'Khối hộp chữ nhật',
            latex: 'V = a b h',
            note: 'Ba kích thước $a, b, h$.',
          },
        ],
      },
    ],
    keywords: [
      'diện tích hình vuông',
      'hình chữ nhật',
      'hình bình hành',
      'hình thoi',
      'hình thang',
      'hình tròn',
      'thể tích khối lăng trụ',
      'khối lập phương',
      'khối hộp chữ nhật',
    ],
  },

  {
    id: 'ch5-pyramids-volumes',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'VI. Thể tích khối đa diện',
    title: 'Thể tích khối chóp, chóp cụt đều & Tỉ số thể tích tứ diện',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VI · Khối chóp',
        title: 'Khối chóp, Chóp cụt đều & Tỉ số thể tích',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'aizome',
        items: [
          {
            label: 'Khối chóp (đáy $S$, chiều cao $h$)',
            latex: 'V = \\frac{1}{3} S \\cdot h',
            highlight: true,
          },
          {
            label: 'Khối chóp cụt đều (hai đáy $S_1, S_2$, chiều cao $h$)',
            latex: 'V = \\frac{1}{3} h \\left(S_1 + \\sqrt{S_1 S_2} + S_2\\right)',
            highlight: true,
          },
          {
            label: 'Tỉ số thể tích tứ diện (Simson)',
            latex: '\\frac{V_{S.A\'B\'C\'}}{V_{S.ABC}} = \\frac{SA\'}{SA} \\cdot \\frac{SB\'}{SB} \\cdot \\frac{SC\'}{SC}',
            condition: 'Chỉ dùng cho chóp **tam giác** với $A\' \\in SA, B\' \\in SB, C\' \\in SC$.',
            tag: 'Trọng tâm',
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'polyhedra-volumes',
        caption: 'Lăng trụ, lập phương, hộp chữ nhật, khối chóp, chóp cụt đều và tỉ số thể tích tứ diện',
        height: 175,
      },
    ],
    keywords: [
      'thể tích khối chóp',
      'khối chóp cụt đều',
      'tỉ số thể tích tứ diện',
      'Simson',
    ],
  },

  {
    id: 'ch5-real-world-coord-steps',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'VII & VIII. Thực tế · Tọa độ hóa',
    title: 'Bài toán thực tế thể tích & Quy trình tọa độ hóa',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VII · Vận dụng thực tế',
        title: 'Dạng bài thực tế liên quan đến thể tích',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'concept-card',
        title: 'Nhận dạng & Hai bước xử lý',
        accent: 'ochre',
        bullets: [
          '**Nhận dạng:** Sự vật thực tế có dạng khối (kim tự tháp, cái lều, hộp sữa, hộp bắp rang, rubik, can dầu...) hỏi kích thước, thể tích, chi phí hoặc nguyên vật liệu.',
          '**Bước 1:** Xác định đúng dạng hình khối và các kích thước tương ứng.',
          '**Bước 2:** Áp dụng công thức thể tích rồi tính đại lượng đề bài yêu cầu.',
        ],
        note: '**Chú ý đổi đơn vị:** $1\\text{ lít} = 1\\text{ dm}^3 = 1000\\text{ cm}^3$; thống nhất $\\text{cm} / \\text{dm} / \\text{m}$ trước khi tính.',
      },
      {
        type: 'section-header',
        badge: 'VIII · Vũ khí tọa độ',
        title: 'Phương pháp tọa độ hóa hình học không gian',
        subtitle: 'Ngoài hình học thuần túy, mọi bài toán góc, khoảng cách, thể tích đều giải gọn bằng $Oxyz$',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'step-flow',
        direction: 'horizontal',
        accent: 'pine',
        steps: [
          {
            step: 'B1',
            title: 'Chọn hệ trục $Oxyz$',
            detail: 'Chọn 3 đường đôi một vuông góc trong hình; thường hướng $Oz$ lên trên.',
          },
          {
            step: 'B2',
            title: 'Tìm tọa độ điểm',
            detail: 'Chiếu $M$ lên $Oz \\to z_M$; chiếu $M$ xuống $(Oxy)$ được $M\' \\to x_M, y_M$.',
          },
          {
            step: 'B3',
            title: 'Vận dụng $Oxyz$',
            detail: 'Áp dụng công thức vectơ, mặt phẳng, đường thẳng, khoảng cách ở Chủ đề 6.',
          },
        ],
      },
    ],
    keywords: [
      'bài toán thực tế thể tích',
      'đổi đơn vị',
      'phương pháp tọa độ hóa',
      'chọn hệ trục tọa độ',
    ],
  },

  {
    id: 'ch5-coord-projection',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'VIII. Phương pháp tọa độ hóa',
    title: 'Đọc tọa độ điểm $M(x_M; y_M; z_M)$ qua hình chiếu',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VIII · Bước 2 chi tiết',
        title: 'Cách đọc nhanh tọa độ điểm trong $Oxyz$',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'concept-card',
        accent: 'pine',
        body: 'Để đọc chính xác tọa độ của bất kì điểm $M$ nào sau khi gắn hệ trục:',
        bullets: [
          'Chiếu vuông góc $M$ lên trục $Oz$ thu được cao độ $z_M$.',
          'Chiếu vuông góc $M$ xuống mặt phẳng đáy $(Oxy)$ thu được hình chiếu $M\'$, sau đó chiếu $M\'$ lên $Ox, Oy$ thu được hoành độ $x_M$ và tung độ $y_M$.',
        ],
        formula: 'M(x_M; y_M; z_M) \\quad \\text{với } M\'(x_M; y_M; 0) \\in (Oxy)',
      },
      {
        type: 'diagram',
        diagramId: 'coord-method-intro',
        caption: 'Minh họa phép chiếu tìm $z_M$ trên $Oz$ và $(x_M; y_M)$ qua hình chiếu $M\'$ trên $(Oxy)$',
        height: 190,
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Khi nào nên gắn hệ trục $Oxyz$?',
        content: 'Hễ hình chóp hoặc lăng trụ có sẵn **góc vuông ở đáy** và rõ **chân đường cao**, tọa độ hóa giúp tính khoảng cách 2 đường chéo nhau hay góc giữa 2 mặt phẳng mà không lo dựng sai hình.',
      },
    ],
    keywords: [
      'tọa độ điểm M',
      'hình chiếu lên Oxy',
      'hình chiếu lên Oz',
      'tọa độ hóa',
    ],
  },

  {
    id: 'ch5-coord-6-shapes',
    chapterId: 'ch5',
    chapterTitle: 'Chủ đề 5: Hình học không gian',
    sectionTag: 'VIII. Chọn hệ trục thường gặp',
    title: '6 cách chọn hệ trục tọa độ trong các hình thường gặp',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'VIII · 6 mẫu chuẩn',
        title: 'Cách chọn hệ trục tọa độ thường gặp',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'diagram',
        diagramId: 'coord-6-shapes',
        caption: 'Sơ đồ gắn hệ trục $Oxyz$ cho 6 khối đa diện hay gặp nhất',
        height: 205,
      },
      {
        type: 'comparison-table',
        accent: 'pine',
        compact: true,
        headers: ['Hình khối', 'Gốc $O$ & Các trục $Ox, Oy, Oz$'],
        rows: [
          ['Chóp $S.ABC$, $SA \\perp$ đáy, $\\triangle ABC$ vuông tại $A$', '$A \\equiv O$; $AB \\subset Ox$, $AC \\subset Oy$, $AS \\subset Oz$.'],
          ['Chóp $S.ABC$, $SA \\perp$ đáy, $\\triangle ABC$ vuông tại $B$', '$B \\equiv O$; $BA \\subset Ox$, $BC \\subset Oy$, $Oz \\parallel SA$.'],
          ['Chóp tam giác đều $S.ABC$, đường cao $SG$', '$O$ là trung điểm $AB$; $OB \\subset Ox$, $OC \\subset Oy$ qua $G$, $Oz \\parallel SG$.'],
          ['Chóp tứ giác đều $S.ABCD$, đường cao $SO$', '$O = AC \\cap BD$; $OC \\subset Ox$, $OD \\subset Oy$, $OS \\subset Oz$.'],
          ['Chóp $S.ABCD$, $SA \\perp$ đáy $ABCD$ hình chữ nhật', '$A \\equiv O$; $AB \\subset Ox$, $AD \\subset Oy$, $AS \\subset Oz$.'],
          ['Hình hộp chữ nhật $ABCD.A\'B\'C\'D\'$', '$A \\equiv O$; $AB \\subset Ox$, $AD \\subset Oy$, $AA\' \\subset Oz$.'],
        ],
      },
    ],
    keywords: [
      'cách chọn hệ trục tọa độ',
      'hình chóp tam giác vuông',
      'hình chóp tam giác đều',
      'hình chóp tứ giác đều',
      'hình hộp chữ nhật',
    ],
  },

  // =========================================================================
  // CHỦ ĐỀ 6: VECTƠ. TỌA ĐỘ TRONG KHÔNG GIAN (16 pages)
  // =========================================================================
  {
    id: 'ch6-opener',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'I. Các phép toán vectơ',
    title: 'Vectơ & Tọa độ Oxyz — Tổng và hiệu hai vectơ',
    layout: 'opener',
    blocks: [
      {
        type: 'anime-banner',
        image: './images/ch6-vectors.png',
        alt: 'Minh họa anime hệ trục tọa độ Oxyz phát sáng cùng các vectơ và mặt cầu không gian',
        variant: 'opener',
      },
      {
        type: 'section-header',
        badge: 'Chủ đề 6',
        title: 'Vectơ & Tọa độ trong không gian',
        subtitle: 'I.1 · Tổng và hiệu của hai vectơ',
        level: 1,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Quy tắc ba điểm (nối đuôi)',
            latex: '\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC}',
            highlight: true,
          },
          {
            label: 'Quy tắc hiệu (chung gốc)',
            latex: '\\overrightarrow{AB} - \\overrightarrow{AC} = \\overrightarrow{CB}',
          },
          {
            label: 'Quy tắc hình bình hành $ABCD$',
            latex: '\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}',
          },
          {
            label: 'Quy tắc hình hộp $ABCD.A\'B\'C\'D\'$',
            latex: '\\overrightarrow{AB} + \\overrightarrow{AD} + \\overrightarrow{AA\'} = \\overrightarrow{AC\'}',
            highlight: true,
            tag: '3D',
          },
        ],
      },
    ],
    keywords: [
      'vectơ',
      'Oxyz',
      'quy tắc ba điểm',
      'quy tắc hiệu',
      'quy tắc hình bình hành',
      'quy tắc hình hộp',
    ],
  },

  {
    id: 'ch6-scalar-special-points',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'I. Các phép toán vectơ',
    title: 'Tích vectơ với một số & Hệ thức trung điểm, trọng tâm',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'I · Mục 2',
        title: 'Tích vectơ với một số thực $k$',
        subtitle: 'Kết quả $k\\vec{a}$ là một **vectơ**',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'vermilion',
        items: [
          {
            label: 'Hướng của $k\\vec{a}$ ($k \\ne 0$)',
            latex: '\\begin{cases} k > 0 \\Rightarrow k\\vec{a} \\text{ cùng hướng } \\vec{a} \\\\ k < 0 \\Rightarrow k\\vec{a} \\text{ ngược hướng } \\vec{a} \\end{cases}',
          },
          {
            label: 'Điều kiện bằng vectơ không',
            latex: 'k\\vec{a} = \\vec{0} \\Leftrightarrow \\left[\\begin{array}{l} k = 0 \\\\ \\vec{a} = \\vec{0} \\end{array}\\right.',
          },
        ],
      },
      {
        type: 'section-header',
        badge: 'I · Hệ thức đặc biệt',
        title: 'Trung điểm, Trọng tâm & Ba điểm thẳng hàng',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'aizome',
        items: [
          {
            label: '$G$ là trọng tâm tam giác $ABC$',
            latex: '\\overrightarrow{GA} + \\overrightarrow{GB} + \\overrightarrow{GC} = \\vec{0}',
          },
          {
            label: '$I$ là trung điểm đoạn thẳng $AB$',
            latex: '\\overrightarrow{IA} + \\overrightarrow{IB} = \\vec{0}',
          },
          {
            label: 'Điều kiện 3 điểm $A, B, C$ thẳng hàng',
            latex: '\\overrightarrow{AB} = k\\overrightarrow{AC} \\quad (k \\in \\mathbb{R},\\; k \\ne 0)',
          },
        ],
      },
    ],
    keywords: [
      'tích vectơ với một số',
      'trọng tâm tam giác',
      'trung điểm',
      'ba điểm thẳng hàng',
    ],
  },

  {
    id: 'ch6-dot-coplanar',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'I · Mục 3',
    title: 'Tích vô hướng hình học & Sự đồng phẳng của ba vectơ',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'I · Mục 3',
        title: 'Tích vô hướng & Tính đồng phẳng',
        subtitle: 'Tích vô hướng của hai vectơ là một **số thực**',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'vermilion',
        items: [
          {
            label: 'Định nghĩa & Cosin góc',
            latex: '\\vec{a} \\cdot \\vec{b} = |\\vec{a}| \\cdot |\\vec{b}| \\cdot \\cos(\\vec{a}, \\vec{b})',
            note: '$\\vec{a}=\\vec{0}$ hoặc $\\vec{b}=\\vec{0} \\Rightarrow \\vec{a}\\cdot\\vec{b}=0$; $\\cos(\\vec{a},\\vec{b}) = \\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}|\\cdot|\\vec{b}|}$.',
            highlight: true,
          },
          {
            label: 'Vuông góc & Bình phương',
            latex: '\\vec{a} \\perp \\vec{b} \\Leftrightarrow \\vec{a} \\cdot \\vec{b} = 0 \\quad (\\vec{a}, \\vec{b} \\ne \\vec{0})',
            note: 'Bình phương vô hướng: $\\vec{a}^2 = \\vec{a}\\cdot\\vec{a} = |\\vec{a}|^2$.',
          },
        ],
      },
      {
        type: 'concept-card',
        title: 'Điều kiện đồng phẳng',
        accent: 'ochre',
        bullets: [
          'Bốn điểm $A, B, C, D$ đồng phẳng $\\Leftrightarrow$ ba vectơ $\\overrightarrow{AB}, \\overrightarrow{AC}, \\overrightarrow{AD}$ đồng phẳng.',
          'Ba vectơ khác $\\vec{0}$ ($\\vec{b}, \\vec{c}$ không cùng phương) đồng phẳng $\\Leftrightarrow \\exists\\, m, n \\in \\mathbb{R}: \\vec{a} = m\\vec{b} + n\\vec{c}$.',
          'Mọi vectơ đều biểu diễn **duy nhất** theo ba vectơ không đồng phẳng.',
        ],
      },
      {
        type: 'diagram',
        diagramId: 'vector-rules',
        caption: 'Các quy tắc hình học vectơ, góc giữa hai vectơ và sự đồng phẳng',
        height: 145,
        compact: true,
      },
    ],
    keywords: [
      'tích vô hướng',
      'bình phương vô hướng',
      'đồng phẳng',
      'bốn điểm đồng phẳng',
    ],
  },

  {
    id: 'ch6-coord-ops',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'II. Biểu thức tọa độ vectơ',
    title: 'Tọa độ vectơ, Tổng, Hiệu & Nhân với một số',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II · Hệ trục Oxyz',
        title: 'Biểu thức tọa độ các phép toán vectơ',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        title: '1. Tọa độ điểm $M(a;b;c)$ và vectơ $\\overrightarrow{AB}$ (Ngọn trừ Gốc)',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Theo vectơ đơn vị $\\vec{i}, \\vec{j}, \\vec{k}$',
            latex: '\\overrightarrow{OM} = (a; b; c) \\Leftrightarrow \\overrightarrow{OM} = a\\vec{i} + b\\vec{j} + c\\vec{k}',
          },
          {
            label: 'Vectơ nối hai điểm $A, B$',
            latex: '\\overrightarrow{AB} = (x_B - x_A;\\; y_B - y_A;\\; z_B - z_A)',
            highlight: true,
          },
        ],
      },
      {
        type: 'formula-grid',
        title: '2. Tổng, hiệu và tích với số thực $m$ (cho $\\vec{u}=(x_1;y_1;z_1)$, $\\vec{v}=(x_2;y_2;z_2)$)',
        columns: 2,
        accent: 'pine',
        items: [
          {
            label: 'Tổng & Hiệu hai vectơ',
            latex: '\\vec{u} \\pm \\vec{v} = (x_1 \\pm x_2;\\; y_1 \\pm y_2;\\; z_1 \\pm z_2)',
          },
          {
            label: 'Tích với số thực $m \\in \\mathbb{R}$',
            latex: 'm\\vec{u} = (m x_1;\\; m y_1;\\; m z_1)',
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'vector-oxyz-axes',
        caption: 'Hệ trục $Oxyz$ với $\\vec{i}, \\vec{j}, \\vec{k}$, tọa độ trung điểm $M$ và trọng tâm $G$',
        height: 155,
      },
    ],
    keywords: [
      'biểu thức tọa độ',
      'vectơ đơn vị',
      'tọa độ vectơ AB',
      'tổng hiệu vectơ',
    ],
  },

  {
    id: 'ch6-collinear-midpoint-centroid',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'II. Biểu thức tọa độ (tiếp)',
    title: 'Cùng phương, Bằng nhau, Tọa độ Trung điểm & Trọng tâm',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II · Quan hệ tọa độ',
        title: 'Vectơ cùng phương & Hai vectơ bằng nhau',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: '$\\vec{u}$ cùng phương $\\vec{v}$ ($\\vec{v} \\ne \\vec{0}$)',
            latex: '\\vec{u} = k\\vec{v} \\Leftrightarrow \\begin{cases} x_1 = k x_2 \\\\ y_1 = k y_2 \\\\ z_1 = k z_2 \\end{cases}',
            note: 'Khi $x_2,y_2,z_2 \\ne 0$: $\\dfrac{x_1}{x_2} = \\dfrac{y_1}{y_2} = \\dfrac{z_1}{z_2} = k$.',
            highlight: true,
          },
          {
            label: 'Hai vectơ bằng nhau',
            latex: '\\vec{u} = \\vec{v} \\Leftrightarrow \\begin{cases} x_1 = x_2 \\\\ y_1 = y_2 \\\\ z_1 = z_2 \\end{cases}',
            note: 'Từng tọa độ tương ứng bằng nhau.',
          },
        ],
      },
      {
        type: 'formula-grid',
        title: 'Tọa độ trung điểm $M$ của $AB$ và trọng tâm $G$ của $\\triangle ABC$',
        columns: 1,
        accent: 'pine',
        items: [
          {
            label: 'Trung điểm $M$ của đoạn $AB$',
            latex: 'x_M = \\frac{x_A + x_B}{2}; \\quad y_M = \\frac{y_A + y_B}{2}; \\quad z_M = \\frac{z_A + z_B}{2}',
            highlight: true,
          },
          {
            label: 'Trọng tâm $G$ của $\\triangle ABC$',
            latex: 'x_G = \\frac{x_A + x_B + x_C}{3}; \\quad y_G = \\frac{y_A + y_B + y_C}{3}; \\quad z_G = \\frac{z_A + z_B + z_C}{3}',
            highlight: true,
          },
        ],
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Đỉnh thứ 4 của hình bình hành $ABCD$',
        content: 'Do hai đường chéo cắt nhau tại trung điểm mỗi đường nên:',
        formula: 'x_A + x_C = x_B + x_D \\quad (\\text{tương tự với } y, z)',
      },
    ],
    keywords: [
      'vectơ cùng phương',
      'hai vectơ bằng nhau',
      'tọa độ trung điểm',
      'tọa độ trọng tâm',
    ],
  },

  {
    id: 'ch6-dot-product-coord',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'II · Mục 3',
    title: 'Tích vô hướng tọa độ, Độ dài & Khoảng cách hai điểm',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II · Mục 3',
        title: 'Tích VÔ HƯỚNG của hai vectơ',
        subtitle: 'Kết quả là một **số thực** — dùng tính độ dài, góc và kiểm tra vuông góc',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Công thức tích vô hướng',
            latex: '\\vec{u} \\cdot \\vec{v} = x_1 x_2 + y_1 y_2 + z_1 z_2',
            note: 'Giao hoán: $\\vec{u}\\cdot\\vec{v} = \\vec{v}\\cdot\\vec{u}$.',
            highlight: true,
          },
          {
            label: 'Độ dài vectơ $\\vec{u}$',
            latex: '|\\vec{u}| = \\sqrt{x_1^2 + y_1^2 + z_1^2}',
          },
          {
            label: 'Điều kiện hai vectơ vuông góc',
            latex: '\\vec{u} \\perp \\vec{v} \\Leftrightarrow x_1 x_2 + y_1 y_2 + z_1 z_2 = 0',
          },
          {
            label: 'Khoảng cách hai điểm $A, B$',
            latex: 'AB = \\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2 + (z_B - z_A)^2}',
            tag: 'Cốt lõi',
          },
        ],
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'aizome',
        items: [
          {
            label: 'Cosin góc giữa hai vectơ $\\vec{u}, \\vec{v} \\ne \\vec{0}$',
            latex: '\\cos(\\vec{u}, \\vec{v}) = \\frac{x_1 x_2 + y_1 y_2 + z_1 z_2}{\\sqrt{x_1^2 + y_1^2 + z_1^2} \\cdot \\sqrt{x_2^2 + y_2^2 + z_2^2}}',
            highlight: true,
          },
        ],
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Nhắc nhẹ tránh nhầm lẫn',
        content: 'Tích **vô hướng** trả về **một con số** (hoành nhân hoành + tung nhân tung + cao nhân cao), khác hẳn tích **có hướng** trả về **một vectơ**.',
      },
    ],
    keywords: [
      'tích vô hướng',
      'độ dài vectơ',
      'góc giữa hai vectơ',
      'vuông góc',
      'khoảng cách hai điểm',
    ],
  },

  {
    id: 'ch6-cross-product-coord',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'II · Mục 4',
    title: 'Tích có hướng của hai vectơ & 4 điều kiện hình học',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II · Mục 4',
        title: 'Tích CÓ HƯỚNG của hai vectơ',
        subtitle: 'Kết quả là một **vectơ** vuông góc với cả $\\vec{u}$ và $\\vec{v}$',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'vermilion',
        items: [
          {
            label: 'Công thức định thức cấp 2',
            latex: '[\\vec{u}, \\vec{v}] = \\left(\\begin{vmatrix} y_1 & z_1 \\\\ y_2 & z_2 \\end{vmatrix};\\; \\begin{vmatrix} z_1 & x_1 \\\\ z_2 & x_2 \\end{vmatrix};\\; \\begin{vmatrix} x_1 & y_1 \\\\ x_2 & y_2 \\end{vmatrix}\\right)',
            highlight: true,
          },
          {
            label: 'Khai triển trực tiếp',
            latex: '[\\vec{u}, \\vec{v}] = (y_1 z_2 - y_2 z_1;\\; z_1 x_2 - z_2 x_1;\\; x_1 y_2 - x_2 y_1)',
          },
        ],
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Mẹo "Bỏ x — Bỏ y (đảo z–x) — Bỏ z"',
        content: 'Xếp tọa độ $\\vec{u}$ hàng trên, $\\vec{v}$ hàng dưới. Che cột $x$ tính hoành; che cột $y$ và **đảo $z$ đứng trước $x$** tính tung; che cột $z$ tính cao (nhân chéo huyền $-$ sắc). Hoặc bấm Casio `VctA × VctB`!',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          { label: 'Phản giao hoán', latex: '[\\vec{u}, \\vec{v}] = -[\\vec{v}, \\vec{u}]' },
          { label: 'Không cùng phương', latex: '[\\vec{u}, \\vec{v}] \\ne \\vec{0}' },
          { label: '$A, B, C$ thẳng hàng', latex: '[\\overrightarrow{AB}, \\overrightarrow{AC}] = \\vec{0}', highlight: true },
          { label: '$\\vec{u}, \\vec{v}, \\vec{w}$ đồng phẳng', latex: '[\\vec{u}, \\vec{v}] \\cdot \\vec{w} = 0', highlight: true, tag: 'Trọng tâm' },
        ],
      },
    ],
    keywords: [
      'tích có hướng',
      'định thức',
      'ba điểm thẳng hàng',
      'ba vectơ đồng phẳng',
      'mẹo bỏ x bỏ y bỏ z',
    ],
  },

  {
    id: 'ch6-cross-product-areas-vols',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'II · Hệ quả tích có hướng',
    title: 'Hệ quả tích có hướng: Diện tích & Thể tích trong $Oxyz$',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'Hệ quả',
        title: 'Tính Diện tích & Thể tích bằng Tích có hướng',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'ochre',
        items: [
          {
            label: 'Diện tích hình bình hành $ABCD$',
            latex: 'S_{ABCD} = \\left|\\left[\\overrightarrow{AB}, \\overrightarrow{AD}\\right]\\right|',
            highlight: true,
          },
          {
            label: 'Diện tích tam giác $ABC$',
            latex: 'S_{ABC} = \\frac{1}{2}\\left|\\left[\\overrightarrow{AB}, \\overrightarrow{AC}\\right]\\right|',
            highlight: true,
          },
          {
            label: 'Thể tích tứ diện $ABCD$',
            latex: 'V_{ABCD} = \\frac{1}{6}\\left|\\left[\\overrightarrow{AB}, \\overrightarrow{AC}\\right] \\cdot \\overrightarrow{AD}\\right|',
            highlight: true,
            tag: 'Trọng tâm',
          },
          {
            label: 'Thể tích khối hộp $ABCD.A\'B\'C\'D\'$',
            latex: 'V = \\left|\\left[\\overrightarrow{AB}, \\overrightarrow{AD}\\right] \\cdot \\overrightarrow{AA\'}\\right|',
            highlight: true,
          },
        ],
      },
      {
        type: 'tip-box',
        kind: 'meo',
        title: 'Quy tắc chung gốc',
        content: '**Tất cả các vectơ trong công thức đều xuất phát từ cùng một đỉnh** (ví dụ cùng đỉnh $A$). Nhớ dấu trị tuyệt đối ở thể tích và độ dài vectơ ở diện tích.',
      },
      {
        type: 'diagram',
        diagramId: 'cross-product-areas-vols',
        caption: 'Bốn công thức diện tích và thể tích dựng từ các vectơ chung gốc $A$',
        height: 160,
      },
    ],
    keywords: [
      'hệ quả tích có hướng',
      'diện tích hình bình hành',
      'diện tích tam giác Oxyz',
      'thể tích tứ diện',
      'thể tích khối hộp',
    ],
  },

  {
    id: 'ch6-plane-equation',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'III. Phương trình mặt phẳng',
    title: 'Phương trình tổng quát, Cách lập & Đoạn chắn',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III · Mặt phẳng',
        title: 'Phương trình mặt phẳng trong $Oxyz$',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Phương trình tổng quát & VTPT $\\vec{n}=(A;B;C)$',
            latex: 'Ax + By + Cz + D = 0',
            note: 'Có cặp VTCP $\\vec{u}, \\vec{v}$ không cùng phương $\\Rightarrow \\vec{n} = [\\vec{u}, \\vec{v}]$.',
            highlight: true,
          },
          {
            label: 'Đoạn chắn qua $A(a;0;0), B(0;b;0), C(0;0;c)$',
            latex: '\\frac{x}{a} + \\frac{y}{b} + \\frac{z}{c} = 1 \\quad (abc \\ne 0)',
            highlight: true,
            tag: 'Siêu tốc',
          },
        ],
      },
      {
        type: 'step-flow',
        title: '1. Các bước lập phương trình mặt phẳng',
        direction: 'horizontal',
        accent: 'aizome',
        steps: [
          { step: 'B1', title: 'Điểm thuộc $(P)$', latex: 'M(x_0; y_0; z_0)' },
          { step: 'B2', title: 'Tìm 1 VTPT', latex: '\\vec{n} = (A; B; C)' },
          { step: 'B3', title: 'Lập phương trình', latex: 'A(x-x_0)+B(y-y_0)+C(z-z_0)=0' },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'plane-equation-intercept',
        caption: 'Vectơ pháp tuyến $\\vec{n} = [\\vec{u}, \\vec{v}]$ và mặt phẳng đoạn chắn cắt 3 trục tọa độ',
        height: 155,
      },
    ],
    keywords: [
      'phương trình mặt phẳng',
      'vectơ pháp tuyến',
      'phương trình đoạn chắn',
      'lập phương trình mặt phẳng',
    ],
  },

  {
    id: 'ch6-plane-distance',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'III · Mục 2',
    title: 'Khoảng cách đến mặt phẳng & Hai mặt phẳng song song',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III · Mục 2',
        title: 'Khoảng cách từ điểm đến mặt phẳng',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'pine',
        items: [
          {
            label: 'Từ điểm $M(x_0;y_0;z_0)$ đến $(\\alpha): Ax + By + Cz + D = 0$',
            latex: 'd\\bigl(M, (\\alpha)\\bigr) = \\frac{|A x_0 + B y_0 + C z_0 + D|}{\\sqrt{A^2 + B^2 + C^2}}',
            highlight: true,
          },
          {
            label: 'Giữa hai mặt phẳng song song $(P) \\parallel (Q)$ (cùng hệ số $a, b, c$)',
            latex: 'd\\bigl((P), (Q)\\bigr) = d\\bigl(M, (Q)\\bigr) = \\frac{|d - d\'|}{\\sqrt{a^2 + b^2 + c^2}}',
            note: 'Với $M \\in (P)$ bất kì.',
          },
        ],
      },
      {
        type: 'step-flow',
        title: 'Lập $(P) \\parallel (Q): ax+by+cz+d=0$ và cách $(Q)$ một khoảng $k$',
        direction: 'horizontal',
        accent: 'ochre',
        steps: [
          { step: 'B1', title: 'Đặt dạng song song', latex: 'ax+by+cz+d\'=0' },
          { step: 'B2', title: 'Giải tìm $d\'$', latex: '\\frac{|d-d\'|}{\\sqrt{a^2+b^2+c^2}} = k' },
          { step: 'B3', title: 'Kết luận $(P)$', latex: 'd\' = d \\pm k\\sqrt{a^2+b^2+c^2}' },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'plane-dist-rel',
        caption: 'Khoảng cách từ $M$ đến $(\\alpha)$, khoảng cách giữa $(P) \\parallel (Q)$ và vị trí VTPT',
        height: 145,
        compact: true,
      },
    ],
    keywords: [
      'khoảng cách từ điểm đến mặt phẳng',
      'khoảng cách giữa hai mặt phẳng song song',
      'mặt phẳng song song cách k',
    ],
  },

  {
    id: 'ch6-plane-parallel-perp',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'III · Mục 3',
    title: 'Điều kiện song song & vuông góc của hai mặt phẳng',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III · Mục 3',
        title: 'Song song & Vuông góc của hai mặt phẳng',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'concept-card',
        title: 'Cho hai mặt phẳng $(\\alpha)$ và $(\\beta)$',
        accent: 'aizome',
        formulas: [
          {
            label: '$(\\alpha)$ có VTPT $\\vec{n}_1$',
            latex: 'A_1 x + B_1 y + C_1 z + D_1 = 0, \\quad \\vec{n}_1 = (A_1; B_1; C_1)',
          },
          {
            label: '$(\\beta)$ có VTPT $\\vec{n}_2$',
            latex: 'A_2 x + B_2 y + C_2 z + D_2 = 0, \\quad \\vec{n}_2 = (A_2; B_2; C_2)',
          },
        ],
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'vermilion',
        items: [
          {
            label: 'Song song $(\\alpha) \\parallel (\\beta)$ ($\\exists k \\ne 0$)',
            latex: '\\begin{cases} \\vec{n}_1 = k\\vec{n}_2 \\\\ D_1 \\ne k D_2 \\end{cases} \\Leftrightarrow \\begin{cases} A_1 = k A_2 \\\\ B_1 = k B_2 \\\\ C_1 = k C_2 \\\\ D_1 \\ne k D_2 \\end{cases}',
            highlight: true,
          },
          {
            label: 'Vuông góc $(\\alpha) \\perp (\\beta)$',
            latex: '\\vec{n}_1 \\perp \\vec{n}_2 \\Leftrightarrow A_1 A_2 + B_1 B_2 + C_1 C_2 = 0',
            note: 'Hai vectơ pháp tuyến vuông góc nhau.',
            highlight: true,
          },
        ],
      },
      {
        type: 'tip-box',
        kind: 'chuy',
        title: 'Nhớ loại trường hợp trùng nhau',
        content: 'Khi tìm tham số để $(\\alpha) \\parallel (\\beta)$, luôn kiểm tra điều kiện **$D_1 \\ne k D_2$**; nếu $D_1 = k D_2$ thì hai mặt phẳng trùng nhau.',
      },
    ],
    keywords: [
      'hai mặt phẳng song song',
      'hai mặt phẳng vuông góc',
      'điều kiện song song',
      'điều kiện vuông góc',
    ],
  },

  {
    id: 'ch6-line-equation',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'IV. Phương trình đường thẳng',
    title: 'Lập phương trình đường thẳng: Tham số & Chính tắc',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'IV · Mục 1',
        title: 'Phương trình đường thẳng trong $Oxyz$',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'step-flow',
        direction: 'horizontal',
        accent: 'aizome',
        steps: [
          { step: 'B1', title: 'Tìm điểm $M_0 \\in d$', latex: 'M_0(x_0; y_0; z_0)' },
          { step: 'B2', title: 'Tìm VTCP $\\vec{u} \\ne \\vec{0}$', detail: 'Mọi $k\\vec{u}$ ($k\\ne 0$) cũng là VTCP.', latex: '\\vec{u} = (a; b; c)' },
          { step: 'B3', title: 'Viết phương trình', detail: 'Dạng tham số hoặc chính tắc.' },
        ],
      },
      {
        type: 'formula-grid',
        title: 'Qua $M_0(x_0; y_0; z_0)$, VTCP $\\vec{u} = (a; b; c)$',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Phương trình tham số',
            latex: '\\Delta: \\begin{cases} x = x_0 + a t \\\\ y = y_0 + b t \\\\ z = z_0 + c t \\end{cases} \\; (t \\in \\mathbb{R})',
            highlight: true,
          },
          {
            label: 'Phương trình chính tắc ($a, b, c \\ne 0$)',
            latex: '\\Delta: \\frac{x - x_0}{a} = \\frac{y - y_0}{b} = \\frac{z - z_0}{c}',
            highlight: true,
          },
        ],
      },
      {
        type: 'formula-grid',
        title: 'Đi qua hai điểm $A(x_1; y_1; z_1)$ và $B(x_2; y_2; z_2)$',
        columns: 2,
        accent: 'vermilion',
        items: [
          {
            label: 'Dạng tham số (VTCP $\\overrightarrow{AB}$)',
            latex: '\\begin{cases} x = x_1 + (x_2 - x_1)t \\\\ y = y_1 + (y_2 - y_1)t \\\\ z = z_1 + (z_2 - z_1)t \\end{cases}',
          },
          {
            label: 'Dạng chính tắc ($x_2\\ne x_1, y_2\\ne y_1, z_2\\ne z_1$)',
            latex: '\\frac{x - x_1}{x_2 - x_1} = \\frac{y - y_1}{y_2 - y_1} = \\frac{z - z_1}{z_2 - z_1}',
          },
        ],
      },
    ],
    keywords: [
      'phương trình đường thẳng',
      'phương trình tham số',
      'phương trình chính tắc',
      'vectơ chỉ phương',
      'đường thẳng đi qua hai điểm',
    ],
  },

  {
    id: 'ch6-line-intersections',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'IV · Mục 2 & 3',
    title: 'Giao điểm đường–mặt & Giao tuyến hai mặt phẳng',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'IV · Mục 2',
        title: 'Giao điểm của $d$ và $(P): ax + by + cz + d = 0$',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'step-flow',
        direction: 'horizontal',
        accent: 'aizome',
        steps: [
          { step: 'B1', title: 'Đưa $d$ về tham số', detail: '$x=x_0+a_1 t,\\; y=y_0+b_1 t,\\; z=z_0+c_1 t$.' },
          { step: 'B2', title: 'Tham số hóa $M$', detail: '$M(x_0+a_1 t;\\; y_0+b_1 t;\\; z_0+c_1 t)$.' },
          { step: 'B3', title: 'Thế $M$ vào $(P)$', detail: 'Giải tìm $t$ rồi thế lại tọa độ $M$.' },
        ],
      },
      {
        type: 'section-header',
        badge: 'IV · Mục 3',
        title: 'Giao tuyến của $(P): a_1 x+b_1 y+c_1 z+d_1=0$ và $(Q)$',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'step-flow',
        direction: 'horizontal',
        accent: 'vermilion',
        steps: [
          { step: 'B1', title: 'Chọn 1 điểm chung', detail: 'Cho 1 ẩn bằng $0$, giải hệ tìm $M(x;y;z)$.' },
          { step: 'B2', title: 'Tìm VTCP giao tuyến', latex: '\\vec{u} = \\left[\\vec{n}_{(P)},\\; \\vec{n}_{(Q)}\\right]' },
          { step: 'B3', title: 'Viết PT giao tuyến', detail: 'Qua $M$, nhận $\\vec{u}$ làm VTCP.' },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'line-3d-relations',
        caption: 'Giao điểm $M = d \\cap (P)$, giao tuyến hai mặt phẳng và đoạn vuông góc chung $MN$',
        height: 135,
        compact: true,
      },
    ],
    keywords: [
      'giao điểm đường thẳng và mặt phẳng',
      'tham số hóa điểm',
      'giao tuyến hai mặt phẳng',
    ],
  },

  {
    id: 'ch6-line-common-perp',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'IV · Mục 4',
    title: 'Đường thẳng chứa đoạn vuông góc chung của $d_1, d_2$',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'IV · Mục 4',
        title: 'Tìm đường vuông góc chung của $d_1, d_2$',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: '$d_1$ (tham số $t \\in \\mathbb{R}$)',
            latex: '\\begin{cases} x = x_1 + a_1 t \\\\ y = y_1 + b_1 t \\\\ z = z_1 + c_1 t \\end{cases}',
          },
          {
            label: '$d_2$ (tham số $r \\in \\mathbb{R}$)',
            latex: '\\begin{cases} x = x_2 + a_2 r \\\\ y = y_2 + b_2 r \\\\ z = z_2 + c_2 r \\end{cases}',
          },
        ],
      },
      {
        type: 'step-flow',
        title: 'Quy trình 4 bước giải chuẩn',
        accent: 'vermilion',
        steps: [
          { step: 'B1', title: 'Gọi tọa độ $M \\in d_1$ (theo $t$) và $N \\in d_2$ (theo $r$).' },
          {
            step: 'B2',
            title: 'Biểu diễn $\\overrightarrow{MN}$ và lập hệ vuông góc $(*)$',
            latex: '\\begin{cases} MN \\perp d_1 \\\\ MN \\perp d_2 \\end{cases} \\Rightarrow \\begin{cases} \\overrightarrow{MN} \\cdot \\vec{u}_{d_1} = 0 \\\\ \\overrightarrow{MN} \\cdot \\vec{u}_{d_2} = 0 \\end{cases} \\; (*)',
          },
          { step: 'B3', title: 'Giải hệ $(*)$ tìm $(t, r)$ rồi suy ra tọa độ $M, N$.' },
          { step: 'B4', title: 'Viết phương trình đường thẳng đi qua $M$ và $N$.' },
        ],
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Nhớ đặt hai tham số khác chữ cái',
        content: 'Luôn dùng $t$ cho $d_1$ và $r$ cho $d_2$ để hệ $(*)$ có đủ **2 phương trình 2 ẩn**; độ dài $MN$ cũng chính là khoảng cách giữa hai đường chéo nhau.',
      },
    ],
    keywords: [
      'đường vuông góc chung',
      'đoạn vuông góc chung',
      'hai đường thẳng chéo nhau',
    ],
  },

  {
    id: 'ch6-line-positions-angles',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'IV · Mục 5 & 6',
    title: 'Vị trí tương đối hai đường thẳng & Công thức góc $Oxyz$',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'IV · Mục 5 & 6',
        title: 'Vị trí tương đối & Góc trong $Oxyz$',
        subtitle: '$d_1, d_2$ có VTCP $\\vec{u}_1, \\vec{u}_2$, $M_1 \\in d_1, M_2 \\in d_2$; mọi góc đều thuộc $[0^\\circ; 90^\\circ]$',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 3,
        accent: 'aizome',
        items: [
          {
            label: '$d_1 \\parallel d_2$',
            latex: '\\begin{cases} [\\vec{u}_1, \\vec{u}_2] = \\vec{0} \\\\ [\\vec{u}_1, \\overrightarrow{M_1 M_2}] \\ne \\vec{0} \\end{cases}',
            note: 'Bằng $\\vec{0}$ thì trùng nhau.',
          },
          {
            label: '$d_1$ cắt $d_2$',
            latex: '\\begin{cases} [\\vec{u}_1, \\vec{u}_2] \\ne \\vec{0} \\\\ [\\vec{u}_1, \\vec{u}_2] \\cdot \\overrightarrow{M_1 M_2} = 0 \\end{cases}',
          },
          {
            label: '$d_1, d_2$ chéo nhau',
            latex: '[\\vec{u}_1, \\vec{u}_2] \\cdot \\overrightarrow{M_1 M_2} \\ne 0',
            highlight: true,
          },
        ],
      },
      {
        type: 'formula-grid',
        columns: 3,
        accent: 'vermilion',
        items: [
          {
            label: 'Hai đường thẳng',
            latex: '\\cos(d_1, d_2) = \\frac{|\\vec{u}_1 \\cdot \\vec{u}_2|}{|\\vec{u}_1| \\cdot |\\vec{u}_2|}',
          },
          {
            label: 'Đường & Mặt phẳng',
            latex: '\\sin\\bigl(d, (P)\\bigr) = \\frac{|\\vec{u} \\cdot \\vec{n}|}{|\\vec{u}| \\cdot |\\vec{n}|}',
            highlight: true,
            tag: 'Dùng SIN',
          },
          {
            label: 'Hai mặt phẳng',
            latex: '\\cos\\bigl((P_1), (P_2)\\bigr) = \\frac{|\\vec{n}_1 \\cdot \\vec{n}_2|}{|\\vec{n}_1| \\cdot |\\vec{n}_2|}',
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'line-positions-angles',
        caption: 'Vị trí tương đối hai đường thẳng và 3 công thức góc trong không gian $Oxyz$',
        height: 145,
        compact: true,
      },
    ],
    keywords: [
      'vị trí tương đối hai đường thẳng',
      'song song',
      'cắt nhau',
      'chéo nhau',
      'góc trong Oxyz',
      'sin góc đường và mặt',
    ],
  },

  {
    id: 'ch6-sphere',
    chapterId: 'ch6',
    chapterTitle: 'Chủ đề 6: Vectơ & Tọa độ Oxyz',
    sectionTag: 'V. Phương trình mặt cầu',
    title: 'Phương trình mặt cầu & Vị trí tương đối',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'V · Mặt cầu',
        title: 'Phương trình mặt cầu',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'aizome',
        items: [
          {
            label: 'Chính tắc — Tâm $I(a;b;c)$, bán kính $R$',
            latex: '(x - a)^2 + (y - b)^2 + (z - c)^2 = R^2',
            highlight: true,
          },
          {
            label: 'Khai triển ($a^2+b^2+c^2-d > 0$)',
            latex: 'x^2+y^2+z^2-2ax-2by-2cz+d=0',
            note: 'Tâm $I(a;b;c)$, $R = \\sqrt{a^2+b^2+c^2-d}$.',
          },
        ],
      },
      {
        type: 'comparison-table',
        accent: 'vermilion',
        compact: true,
        headers: ['Đối tượng', 'Nhỏ hơn $R$', 'Lớn hơn $R$', 'Bằng $R$'],
        rows: [
          ['Điểm $M$', '$IM < R$: trong', '$IM > R$: ngoài', '$IM = R$: thuộc mặt cầu'],
          ['Đường thẳng $\\Delta$', '$d < R$: cắt 2 điểm', '$d > R$: không cắt', '$d = R$: tiếp xúc'],
          ['Mặt phẳng $(P)$', '$d < R$: cắt đường tròn', '$d > R$: không cắt', '$d = R$: tiếp xúc'],
        ],
        footnote: 'Bán kính đường tròn giao tuyến khi $(P)$ cắt mặt cầu: $r = \\sqrt{R^2 - d^2\\bigl(I, (P)\\bigr)}$.',
      },
      {
        type: 'diagram',
        diagramId: 'sphere-positions',
        caption: 'Mặt cầu tâm $I$, bán kính $R$ và các vị trí tương đối với điểm, đường thẳng, mặt phẳng',
        height: 145,
        compact: true,
      },
    ],
    keywords: [
      'phương trình mặt cầu',
      'tâm và bán kính mặt cầu',
      'vị trí tương đối mặt cầu',
      'tiếp xúc',
      'đường tròn giao tuyến',
    ],
  },

  // =========================================================================
  // CHỦ ĐỀ 7: MỘT SỐ YẾU TỐ THỐNG KÊ (6 pages)
  // =========================================================================
  {
    id: 'ch7-opener-grouped',
    chapterId: 'ch7',
    chapterTitle: 'Chủ đề 7: Một số yếu tố thống kê',
    sectionTag: 'I. Mẫu số liệu ghép nhóm',
    title: 'Thống kê & Cấu trúc mẫu số liệu ghép nhóm',
    layout: 'opener',
    blocks: [
      {
        type: 'anime-banner',
        image: './images/ch78-stats-prob.png',
        alt: 'Minh họa anime thống kê và xác suất với biểu đồ, khối xúc xắc và cây nhánh',
        variant: 'compact',
      },
      {
        type: 'section-header',
        badge: 'Chủ đề 7',
        title: 'Một số yếu tố thống kê',
        subtitle: 'I. Mẫu số liệu ghép nhóm — Nhóm $[a_m; a_{m+1})$ có độ dài $a_{m+1} - a_m$',
        level: 1,
        accent: 'pine',
      },
      {
        type: 'comparison-table',
        accent: 'pine',
        compact: true,
        headers: ['Nhóm', 'Giá trị đại diện ($x_i$)', 'Tần số ($n_i$)', 'Tần số tích lũy ($cf_i$)'],
        rows: [
          ['$[a_1; a_2)$', '$x_1$', '$n_1$', '$n_1$'],
          ['$[a_2; a_3)$', '$x_2$', '$n_2$', '$n_1 + n_2$'],
          ['$[a_m; a_{m+1})$', '$x_m$', '$n_m$', '$n_1 + n_2 + \\dots + n_m$'],
        ],
        footnote: 'Tần số tích lũy $cf_m$ là số số liệu có giá trị nhỏ hơn đầu mút phải $a_{m+1}$ của nhóm đó.',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'pine',
        items: [
          { label: 'Cỡ mẫu', latex: 'n = n_1 + n_2 + \\dots + n_m' },
          { label: 'Giá trị đại diện nhóm $i$', latex: 'x_i = \\frac{a_i + a_{i+1}}{2}', highlight: true },
        ],
      },
    ],
    keywords: [
      'thống kê',
      'mẫu số liệu ghép nhóm',
      'giá trị đại diện',
      'tần số tích lũy',
      'cỡ mẫu',
    ],
  },

  {
    id: 'ch7-mean-median',
    chapterId: 'ch7',
    chapterTitle: 'Chủ đề 7: Một số yếu tố thống kê',
    sectionTag: 'II. Xu thế trung tâm',
    title: 'Số trung bình cộng ($\\bar{x}$) & Trung vị ($M_e$)',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II · Mục 1',
        title: 'Số trung bình cộng ($\\bar{x}$)',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'concept-card',
        accent: 'aizome',
        formula: '\\bar{x} = \\frac{n_1 x_1 + n_2 x_2 + \\dots + n_m x_m}{n}',
        bullets: [
          'Xấp xỉ số trung bình mẫu không ghép nhóm, phản ánh vị trí trung tâm.',
          'Dùng đại diện khi các số liệu không sai lệch quá lớn so với trung bình cộng.',
        ],
      },
      {
        type: 'section-header',
        badge: 'II · Mục 2',
        title: 'Trung vị ($M_e$)',
        level: 2,
        accent: 'ochre',
      },
      {
        type: 'concept-card',
        title: 'Nhóm $k$ đầu tiên có $cf_{k-1} < \\frac{n}{2}$ và $cf_k \\ge \\frac{n}{2}$',
        accent: 'ochre',
        formula: 'M_e = r + \\left(\\frac{\\dfrac{n}{2} - cf_{k-1}}{n_k}\\right) \\cdot d',
        bullets: [
          '$r$: đầu mút trái nhóm $k$; $d$: độ dài nhóm $k$; $n_k$: tần số nhóm $k$.',
          'Nếu tần số các nhóm chênh lệch lớn hoặc có ngoại lệ, nên chọn **trung vị** thay cho số trung bình cộng.',
        ],
      },
    ],
    keywords: [
      'số trung bình cộng',
      'trung vị',
      'xu thế trung tâm',
      'nhóm chứa trung vị',
    ],
  },

  {
    id: 'ch7-quartiles',
    chapterId: 'ch7',
    chapterTitle: 'Chủ đề 7: Một số yếu tố thống kê',
    sectionTag: 'II · Mục 3',
    title: 'Bộ ba tứ phân vị ($Q_1, Q_2, Q_3$)',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II · Mục 3',
        title: 'Tứ phân vị của mẫu số liệu ghép nhóm',
        subtitle: 'Tứ phân vị thứ hai luôn bằng trung vị: $Q_2 = M_e$',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'diagram',
        diagramId: 'stats-quartiles-range',
        caption: 'Trục số chia 4 phần bởi $Q_1, Q_2 = M_e, Q_3$ và khoảng biến thiên $R$',
        height: 135,
        compact: true,
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'aizome',
        items: [
          {
            label: 'Tứ phân vị thứ nhất $Q_1$ — Nhóm $p$ đầu tiên thỏa $cf_{p-1} < \\frac{n}{4} \\le cf_p$',
            latex: 'Q_1 = s + \\left(\\frac{\\dfrac{n}{4} - cf_{p-1}}{n_p}\\right) \\cdot h',
            note: '$s$: đầu mút trái nhóm $p$; $h$: độ dài nhóm $p$.',
            highlight: true,
          },
          {
            label: 'Tứ phân vị thứ ba $Q_3$ — Nhóm $q$ đầu tiên thỏa $cf_{q-1} < \\frac{3n}{4} \\le cf_q$',
            latex: 'Q_3 = t + \\left(\\frac{\\dfrac{3n}{4} - cf_{q-1}}{n_q}\\right) \\cdot l',
            note: '$t$: đầu mút trái nhóm $q$; $l$: độ dài nhóm $q$.',
            highlight: true,
          },
        ],
      },
      {
        type: 'tip-box',
        kind: 'note',
        title: 'Ý nghĩa bộ ba $(Q_1, Q_2, Q_3)$',
        content: 'Xấp xỉ tứ phân vị mẫu gốc, phản ánh **độ phân tán**; $Q_1$ và $Q_3$ lần lượt đo xu thế trung tâm của nửa dưới và nửa trên mẫu số liệu.',
      },
    ],
    keywords: [
      'tứ phân vị',
      'Q1',
      'Q2',
      'Q3',
      'tần số tích lũy',
    ],
  },

  {
    id: 'ch7-mode',
    chapterId: 'ch7',
    chapterTitle: 'Chủ đề 7: Một số yếu tố thống kê',
    sectionTag: 'II · Mục 4',
    title: 'Mốt của mẫu số liệu ghép nhóm ($M_o$)',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II · Mục 4',
        title: 'Mốt ($M_o$)',
        subtitle: 'Nhóm $i$ là nhóm có **tần số lớn nhất** ($n_i$)',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'concept-card',
        accent: 'vermilion',
        formula: 'M_o = u + \\left(\\frac{n_i - n_{i-1}}{2 n_i - n_{i-1} - n_{i+1}}\\right) \\cdot g',
        bullets: [
          '$u$: đầu mút trái của nhóm $i$; $g$: độ dài nhóm $i$.',
          'Xấp xỉ mốt của mẫu không ghép nhóm, dùng để đo **xu thế trung tâm**.',
          'Một mẫu số liệu ghép nhóm có thể có **nhiều mốt**.',
        ],
      },
      {
        type: 'tip-box',
        kind: 'chuy',
        title: 'Quy ước biên khi nhóm mốt ở đầu hoặc cuối bảng',
        content: 'Nếu nhóm chứa mốt là nhóm đầu tiên ($i = 1$) thì quy ước $n_0 = 0$; nếu là nhóm cuối cùng ($i = m$) thì quy ước $n_{m+1} = 0$.',
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Mẹo nhớ chung cấu trúc 4 công thức',
        content: 'Cả $M_e, Q_1, Q_3, M_o$ đều có chung dạng: **Đầu mút trái** $+$ (**tỉ lệ phần dư**) $\\times$ **độ dài nhóm**.',
      },
    ],
    keywords: [
      'mốt',
      'Mo',
      'tần số lớn nhất',
      'quy ước biên',
    ],
  },

  {
    id: 'ch7-range-iqr',
    chapterId: 'ch7',
    chapterTitle: 'Chủ đề 7: Một số yếu tố thống kê',
    sectionTag: 'III. Đo mức độ phân tán',
    title: 'Khoảng biến thiên ($R$) & Khoảng tứ phân vị ($\\Delta_Q$)',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III · Mục 1 & 2',
        title: 'Khoảng biến thiên & Khoảng tứ phân vị',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'concept-card',
        title: '1. Khoảng biến thiên ($R$) — với $n_1 > 0, n_m > 0$',
        accent: 'ochre',
        formula: 'R = a_{m+1} - a_1',
        bullets: [
          '$a_1$: đầu mút trái nhóm $1$; $a_{m+1}$: đầu mút phải nhóm $m$.',
          '$R$ càng lớn thì mẫu càng phân tán; **dễ bị ảnh hưởng** bởi giá trị bất thường.',
        ],
      },
      {
        type: 'concept-card',
        title: '2. Khoảng tứ phân vị ($\\Delta_Q$) & Giá trị ngoại lệ',
        accent: 'aizome',
        formula: '\\Delta_Q = Q_3 - Q_1',
        bullets: [
          '$\\Delta_Q$ càng nhỏ thì dữ liệu càng tập trung quanh trung vị và **không bị ảnh hưởng nhiều** bởi giá trị ngoại lệ.',
        ],
        formulas: [
          {
            label: 'Tiêu chuẩn nhận diện giá trị ngoại lệ',
            latex: 'x > Q_3 + 1{,}5\\Delta_Q \\quad \\text{hoặc} \\quad x < Q_1 - 1{,}5\\Delta_Q',
            highlight: true,
            tag: 'Trọng tâm',
          },
        ],
      },
    ],
    keywords: [
      'mức độ phân tán',
      'khoảng biến thiên',
      'khoảng tứ phân vị',
      'Delta Q',
      'giá trị ngoại lệ',
    ],
  },

  {
    id: 'ch7-variance-stddev',
    chapterId: 'ch7',
    chapterTitle: 'Chủ đề 7: Một số yếu tố thống kê',
    sectionTag: 'III · Mục 3 & 4',
    title: 'Phương sai ($s^2, \\hat{s}^2$) & Độ lệch chuẩn ($s$)',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III · Mục 3',
        title: 'Phương sai ($s^2$ và $\\hat{s}^2$)',
        level: 2,
        accent: 'aizome',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'aizome',
        items: [
          {
            label: 'Công thức định nghĩa ($\\bar{x}$ là số trung bình mẫu ghép nhóm)',
            latex: 's^2 = \\frac{n_1(x_1 - \\bar{x})^2 + \\dots + n_m(x_m - \\bar{x})^2}{n}',
            highlight: true,
          },
          {
            label: 'Công thức tính nhanh',
            latex: 's^2 = \\frac{1}{n}\\left(n_1 x_1^2 + n_2 x_2^2 + \\dots + n_m x_m^2\\right) - \\bar{x}^2',
            highlight: true,
            tag: 'Tính nhanh',
          },
          {
            label: 'Phương sai mẫu hiệu chỉnh (chia $n - 1$)',
            latex: '\\hat{s}^2 = \\frac{n_1(x_1 - \\bar{x})^2 + \\dots + n_m(x_m - \\bar{x})^2}{n - 1}',
          },
        ],
      },
      {
        type: 'concept-card',
        title: '4. Độ lệch chuẩn ($s$)',
        accent: 'pine',
        formula: 's = \\sqrt{s^2}',
        bullets: [
          '**Cùng đơn vị đo** với mẫu số liệu; phương sai và độ lệch chuẩn đều dễ bị ảnh hưởng bởi giá trị bất thường.',
          'Hai mẫu có cùng đơn vị và cùng $\\bar{x}$: mẫu có **$s$ nhỏ hơn** thì mức độ phân tán thấp hơn (ổn định hơn).',
        ],
      },
    ],
    keywords: [
      'phương sai',
      'phương sai hiệu chỉnh',
      'độ lệch chuẩn',
      'độ phân tán',
    ],
  },

  // =========================================================================
  // CHỦ ĐỀ 8: MỘT SỐ YẾU TỐ XÁC SUẤT (7 pages)
  // =========================================================================
  {
    id: 'ch8-opener-combinatorics',
    chapterId: 'ch8',
    chapterTitle: 'Chủ đề 8: Một số yếu tố xác suất',
    sectionTag: 'I. Đại số tổ hợp',
    title: 'Xác suất — Quy tắc cộng & Quy tắc nhân',
    layout: 'opener',
    blocks: [
      {
        type: 'anime-banner',
        image: './images/ch78-stats-prob.png',
        alt: 'Minh họa anime xác suất và tổ hợp với sơ đồ cây và biểu đồ Venn',
        variant: 'opener',
      },
      {
        type: 'section-header',
        badge: 'Chủ đề 8',
        title: 'Một số yếu tố xác suất',
        subtitle: 'I. Đại số tổ hợp — 1. Quy tắc cộng & 2. Quy tắc nhân',
        level: 1,
        accent: 'vermilion',
      },
      {
        type: 'comparison-table',
        accent: 'vermilion',
        compact: true,
        headers: ['Tiêu chí', '1. Quy tắc cộng', '2. Quy tắc nhân'],
        rows: [
          ['Đặc điểm', 'Hoàn thành bằng **nhiều phương án** độc lập ($m_i$ cách).', 'Thực hiện **liên tiếp** nhiều hành động ($m_i$ cách).'],
          ['Số cách', '$m_1 + m_2 + \\dots + m_n$', '$m_1 \\cdot m_2 \\cdots m_n$'],
          ['Sơ đồ hóa', '$m_1$ **hoặc** $m_2$ **hoặc** $\\dots$ $m_n$', '$m_1 \\rightarrow m_2 \\rightarrow \\dots \\rightarrow m_n$ (**và**)'],
          ['Ghi nhớ', 'Chọn **một trong các** hành động.', 'Thực hiện **tất cả** hành động.'],
        ],
      },
    ],
    keywords: [
      'xác suất',
      'đại số tổ hợp',
      'quy tắc cộng',
      'quy tắc nhân',
    ],
  },

  {
    id: 'ch8-perm-var-comb',
    chapterId: 'ch8',
    chapterTitle: 'Chủ đề 8: Một số yếu tố xác suất',
    sectionTag: 'I · Mục 3, 4 & 5',
    title: 'Hoán vị ($P_n$), Chỉnh hợp ($A_n^k$) & Tổ hợp ($C_n^k$)',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'I · Bộ ba đếm',
        title: 'Hoán vị · Chỉnh hợp · Tổ hợp',
        subtitle: 'Cho tập hợp $A$ có $n$ phần tử ($n \\ge 1$, $1 \\le k \\le n$)',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'diagram',
        diagramId: 'comb-rules-flow',
        caption: 'Sơ đồ phân biệt Quy tắc cộng / nhân và Hoán vị, Chỉnh hợp, Tổ hợp',
        height: 135,
        compact: true,
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'vermilion',
        items: [
          {
            label: '3. Hoán vị — Sắp xếp cả $n$ phần tử theo thứ tự',
            latex: 'P_n = n! = n(n - 1)(n - 2)\\cdots 1',
            highlight: true,
          },
          {
            label: '4. Chỉnh hợp — Lấy $k$ phần tử, CÓ sắp xếp thứ tự',
            latex: 'A_n^k = \\frac{n!}{(n - k)!} \\qquad (0! = 1,\\; A_n^0 = 1)',
            highlight: true,
            tag: 'Có thứ tự',
          },
          {
            label: '5. Tổ hợp — Lấy $k$ phần tử, KHÔNG cần thứ tự',
            latex: 'C_n^k = \\frac{n!}{k!(n - k)!} = \\frac{A_n^k}{k!} \\qquad (C_n^0 = 1)',
            note: 'Tính chất: $C_n^k = C_n^{n-k}$ và công thức Pascal $C_n^{k-1} + C_n^k = C_{n+1}^k$.',
            highlight: true,
            tag: 'Không thứ tự',
          },
        ],
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Mẹo 3 giây chọn $P_n, A_n^k$ hay $C_n^k$',
        content: 'Lấy hết $n$ phần tử $\\to P_n$. Lấy $k < n$ phần tử, đổi chỗ 2 phần tử đã chọn có tạo kết quả mới không? **Có $\\to A_n^k$**; **Không $\\to C_n^k$**.',
      },
    ],
    keywords: [
      'hoán vị',
      'chỉnh hợp',
      'tổ hợp',
      'giai thừa',
      'công thức Pascal',
    ],
  },

  {
    id: 'ch8-events-classical',
    chapterId: 'ch8',
    chapterTitle: 'Chủ đề 8: Một số yếu tố xác suất',
    sectionTag: 'II. Xác suất của biến cố',
    title: 'Không gian mẫu, Biến cố & Xác suất cổ điển',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II · Mục 1 & 2',
        title: 'Biến cố & Công thức xác suất cổ điển',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'concept-card',
        accent: 'vermilion',
        bullets: [
          '**Không gian mẫu ($\\Omega$):** Tập hợp tất cả các kết quả có thể xảy ra của một phép thử.',
          '**Biến cố ($A \\subset \\Omega$):** Mỗi phần tử của $A$ là một kết quả thuận lợi cho $A$.',
          '**Biến cố đối:** $\\overline{A} = \\Omega \\setminus A$. **Chắc chắn:** $\\Omega$. **Không thể:** $\\emptyset$.',
        ],
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'aizome',
        items: [
          {
            label: 'Xác suất của biến cố $A$ (các kết quả đồng khả năng)',
            latex: 'P(A) = \\frac{n(A)}{n(\\Omega)}',
            note: '$n(A)$: số phần tử tập $A$; $n(\\Omega)$: số phần tử không gian mẫu $\\Omega$.',
            highlight: true,
          },
        ],
      },
      {
        type: 'formula-grid',
        title: '4 tính chất cơ bản',
        columns: 2,
        accent: 'pine',
        items: [
          { label: 'Biến cố chắc chắn', latex: 'P(\\Omega) = 1' },
          { label: 'Biến cố không thể', latex: 'P(\\emptyset) = 0' },
          { label: 'Miền giá trị', latex: '0 \\le P(A) \\le 1' },
          { label: 'Biến cố đối', latex: 'P(\\overline{A}) = 1 - P(A)', highlight: true, tag: 'Ít nhất 1' },
        ],
      },
    ],
    keywords: [
      'không gian mẫu',
      'biến cố',
      'biến cố đối',
      'biến cố chắc chắn',
      'biến cố không thể',
      'xác suất cổ điển',
    ],
  },

  {
    id: 'ch8-event-ops-venn',
    chapterId: 'ch8',
    chapterTitle: 'Chủ đề 8: Một số yếu tố xác suất',
    sectionTag: 'II · Quan hệ biến cố',
    title: 'Biến cố Hợp, Giao, Xung khắc & Độc lập',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'II · 4 quan hệ',
        title: 'Hợp · Giao · Xung khắc · Độc lập',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'formula-grid',
        columns: 2,
        accent: 'vermilion',
        items: [
          {
            label: 'Biến cố hợp $C = A \\cup B$ ($A$ hoặc $B$)',
            latex: 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)',
            highlight: true,
          },
          {
            label: 'Biến cố giao $D = A \\cap B = AB$',
            latex: 'D = A \\cap B',
            note: '$A$ và $B$ cùng xảy ra.',
          },
          {
            label: 'Xung khắc ($A \\cap B = \\emptyset$)',
            latex: 'P(A \\cup B) = P(A) + P(B)',
            highlight: true,
          },
          {
            label: 'Độc lập (không ảnh hưởng nhau)',
            latex: 'P(A \\cap B) = P(A) \\cdot P(B)',
            highlight: true,
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'prob-venn-events',
        caption: 'Biểu đồ Venn cho biến cố Hợp, Giao, Xung khắc và Độc lập',
        height: 165,
      },
      {
        type: 'tip-box',
        kind: 'chuy',
        title: 'Phân biệt Xung khắc và Độc lập',
        content: '**Xung khắc** là hai tập rời nhau ($A \\cap B = \\emptyset$, dùng phép cộng). **Độc lập** là không ảnh hưởng xác suất nhau (dùng phép nhân $P(AB)=P(A)P(B)$).',
      },
    ],
    keywords: [
      'biến cố hợp',
      'biến cố giao',
      'biến cố xung khắc',
      'biến cố độc lập',
      'biểu đồ Venn',
    ],
  },

  {
    id: 'ch8-conditional-prob',
    chapterId: 'ch8',
    chapterTitle: 'Chủ đề 8: Một số yếu tố xác suất',
    sectionTag: 'III. Xác suất có điều kiện',
    title: 'Định nghĩa, Công thức xác suất có điều kiện & Công thức nhân',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III · Mục 1 & 2',
        title: 'Xác suất có điều kiện $P(A \\mid B)$',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'concept-card',
        title: '1. Định nghĩa trực quan',
        accent: 'aizome',
        body: '$P(A \\mid B)$ là xác suất của biến cố $A$ với điều kiện **biến cố $B$ đã xảy ra** (không gian mẫu thu hẹp còn lại $B$).',
        formula: 'P(A \\mid B): \\quad \\text{Tính } A \\;\\longleftarrow\\; \\text{biết } B \\text{ đã xảy ra}',
      },
      {
        type: 'formula-grid',
        title: '2. Tính bằng CÔNG THỨC',
        columns: 1,
        accent: 'ochre',
        items: [
          {
            label: 'Công thức xác suất có điều kiện',
            latex: 'P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}',
            condition: 'Điều kiện bắt buộc: $P(B) > 0$.',
            highlight: true,
            tag: 'Cốt lõi',
          },
          {
            label: 'Công thức nhân xác suất',
            latex: 'P(A \\cap B) = P(A) \\cdot P(B \\mid A) = P(B) \\cdot P(A \\mid B)',
            highlight: true,
          },
        ],
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Đọc đúng mẫu số trong $P(A \\mid B)$',
        content: 'Biến cố đứng **sau dấu gạch dọc** ($B$) là sự kiện đã biết chắc xảy ra và luôn nằm ở **mẫu số** $P(B)$.',
      },
    ],
    keywords: [
      'xác suất có điều kiện',
      'công thức nhân xác suất',
      'P(A|B)',
    ],
  },

  {
    id: 'ch8-independence-tree',
    chapterId: 'ch8',
    chapterTitle: 'Chủ đề 8: Một số yếu tố xác suất',
    sectionTag: 'III · Sơ đồ hình cây',
    title: 'Hệ thức độc lập & Phương pháp Sơ đồ hình cây',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III · Trực quan hóa',
        title: 'Độc lập, Biến cố đối & Sơ đồ hình cây',
        level: 2,
        accent: 'pine',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'aizome',
        items: [
          {
            label: 'Hai biến cố $A, B$ độc lập ($0 < P(A), P(B) < 1$)',
            latex: 'P(A) = P(A \\mid B) = P(A \\mid \\overline{B}) \\quad \\text{và} \\quad P(B) = P(B \\mid A) = P(B \\mid \\overline{A})',
          },
          {
            label: 'Biến cố đối trong xác suất có điều kiện ($P(B) > 0$)',
            latex: 'P(\\overline{A} \\mid B) = 1 - P(A \\mid B)',
            highlight: true,
          },
        ],
      },
      {
        type: 'concept-card',
        accent: 'pine',
        bullets: [
          'Nhánh từ đỉnh thứ hai ($A, \\overline{A}$) ghi các **xác suất có điều kiện**.',
          'Xác suất mỗi kết quả ở ngọn cây bằng **tích** các xác suất dọc theo nhánh đi từ gốc $O$ tới kết quả đó.',
        ],
      },
      {
        type: 'diagram',
        diagramId: 'prob-tree-diagram',
        caption: 'Sơ đồ hình cây $O \\to A / \\overline{A} \\to B / \\overline{B}$ và quy tắc nhân dọc nhánh',
        height: 175,
      },
    ],
    keywords: [
      'sơ đồ hình cây',
      'biến cố độc lập',
      'biến cố đối có điều kiện',
      'quy tắc nhân nhánh cây',
    ],
  },

  {
    id: 'ch8-total-bayes',
    chapterId: 'ch8',
    chapterTitle: 'Chủ đề 8: Một số yếu tố xác suất',
    sectionTag: 'III · Mục 3 & 4',
    title: 'Công thức xác suất toàn phần & Công thức Bayes',
    layout: 'standard',
    blocks: [
      {
        type: 'section-header',
        badge: 'III · Mục 3 & 4',
        title: 'Xác suất toàn phần & Công thức Bayes',
        level: 2,
        accent: 'vermilion',
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'ochre',
        items: [
          {
            label: '3. Công thức xác suất toàn phần (cho hai biến cố $A, B$)',
            latex: 'P(B) = P(A) \\cdot P(B \\mid A) + P(\\overline{A}) \\cdot P(B \\mid \\overline{A})',
            highlight: true,
            tag: 'Trọng tâm',
          },
        ],
      },
      {
        type: 'diagram',
        diagramId: 'prob-total-bayes-venn',
        caption: 'Phân hoạch biến cố $B = (A \\cap B) \\cup (\\overline{A} \\cap B)$ trong không gian mẫu $\\Omega$',
        height: 145,
        compact: true,
      },
      {
        type: 'formula-grid',
        columns: 1,
        accent: 'vermilion',
        items: [
          {
            label: '4. Công thức Bayes dạng đầy đủ ($P(B) > 0$)',
            latex: 'P(A \\mid B) = \\frac{P(A) \\cdot P(B \\mid A)}{P(A) \\cdot P(B \\mid A) + P(\\overline{A}) \\cdot P(B \\mid \\overline{A})}',
            highlight: true,
            tag: 'Chốt hạ 9+',
          },
          {
            label: 'Dạng rút gọn (1 nhánh thuận lợi chia tổng các nhánh dẫn tới $B$)',
            latex: 'P(A \\mid B) = \\frac{P(A) \\cdot P(B \\mid A)}{P(B)}',
          },
        ],
      },
    ],
    keywords: [
      'công thức xác suất toàn phần',
      'công thức Bayes',
      'phân hoạch',
      'xác suất nguyên nhân',
    ],
  },

  // =========================================================================
  // TRANG CUỐI: SỔ TAY CÔNG THỨC CÁ NHÂN (1 page)
  // =========================================================================
  {
    id: 'notes-personal',
    chapterId: 'notes',
    chapterTitle: 'Sổ tay công thức cá nhân',
    sectionTag: 'Nhật kí học tập',
    title: 'Sưu tầm & bổ sung công thức cá nhân',
    layout: 'notes',
    blocks: [
      {
        type: 'section-header',
        badge: 'Ghi chú cá nhân',
        title: 'Sưu tầm & bổ sung công thức',
        subtitle: 'Lưu lại mẹo giải nhanh, công thức hay quên hoặc bài toán tâm đắc ngay trên trình duyệt',
        level: 1,
        accent: 'sumi',
      },
      {
        type: 'notes-pad',
        title: 'Sổ tay công thức (hỗ trợ KaTeX $...$)',
        subtitle: 'Gõ công thức toán giữa cặp dấu `$ ... $` (ví dụ: `$\\int_a^b f(x)dx = F(b) - F(a)$`) để xem hiển thị trực tiếp.',
        placeholder:
          'Ví dụ:\n• Bán kính mặt cầu ngoại tiếp chóp có cạnh bên vuông đáy: $R = \\sqrt{R_{\\text{đáy}}^2 + \\frac{h^2}{4}}$\n• Mẹo nhớ công thức Bayes: một nhánh thuận lợi chia tổng các nhánh dẫn tới kết quả.',
        prompts: [
          'Công thức bán kính mặt cầu ngoại tiếp khối chóp hay gặp',
          'Mẹo bấm Casio kiểm tra nhanh cực trị và tiệm cận',
          'Các lỗi sai mình vừa gặp khi luyện đề hôm nay',
        ],
      },
      {
        type: 'tip-box',
        kind: 'senpai',
        title: 'Lời nhắn từ KISEKI — Quỹ Tích Toán Học',
        content: 'Hãy bật chế độ **Che công thức** để tự nhẩm lại mỗi ngày, đánh dấu trang cần ôn và cập nhật sổ tay sau mỗi đề luyện. Chúc bạn học chắc bản chất và đạt điểm số như ý!',
      },
    ],
    keywords: [
      'ghi chú',
      'sưu tầm',
      'bổ sung công thức',
      'sổ tay cá nhân',
      'notes',
    ],
  },
];

// GDPT 2018 / IUPAC Electrochemical Cell & Battery Models (6 structured academic sections + exam-focused pros/cons)

export const BATTERY_COMPARISON_ROWS = Object.freeze([
  {
    name: 'Pin Galvani (Zn – Cu)',
    emf: '1,10 V (chuẩn 25°C)',
    rechargeable: 'Sơ cấp (không sạc)',
    pros: 'Mô hình nền tảng rõ bản chất oxi hóa – khử, dễ tính $E^\\circ_{\\text{pin}}$ và lắp thí nghiệm.',
    cons: 'Công suất nhỏ, dung dịch cồng kềnh, các chất phản ứng tiêu hao dần nên không dùng làm nguồn cơ động.'
  },
  {
    name: 'Pin chanh (Pin đơn giản)',
    emf: '~0,9 V / quả (Zn – Cu)',
    rechargeable: 'Sơ cấp (không sạc)',
    pros: 'Nguyên liệu sẵn có, an toàn, trực quan để minh họa hóa năng chuyển thành điện năng.',
    cons: 'Sức điện động và cường độ dòng rất nhỏ (điện trở trong lớn), nhanh ăn mòn điện cực, chỉ thắp được LED khi mắc nối tiếp nhiều quả.'
  },
  {
    name: 'Ắc quy chì (Pb – PbO₂)',
    emf: '~2,05 V / ngăn (12 V / 6 ngăn)',
    rechargeable: 'Thứ cấp (sạc lại nhiều lần)',
    pros: 'Giá thành thấp, dễ sản xuất, cấp dòng khởi động lớn ổn định, dễ thu hồi chì và sulfuric acid để tái chế.',
    cons: 'Rất nặng và cồng kềnh, tuổi thọ chu kỳ không cao, gây ô nhiễm môi trường và ngộ độc chì (Pb) nếu xử lý sai quy trình.'
  },
  {
    name: 'Pin Lithium-ion (Li-ion)',
    emf: '3,2 – 3,7 V / cell',
    rechargeable: 'Thứ cấp (sạc lại rất nhiều lần)',
    pros: 'Mật độ năng lượng rất cao, siêu nhẹ gọn, tuổi thọ dài, độ tự xả thấp — chuẩn cho điện thoại, laptop, xe điện.',
    cons: 'Giá thành cao, nhạy với nhiệt độ cao, có nguy cơ phồng hoặc cháy nổ nếu quá nhiệt/đoản mạch/va đập, tái chế phức tạp.'
  },
  {
    name: 'Pin nhiên liệu (H₂ – O₂)',
    emf: '1,23 V (lý thuyết 25°C)',
    rechargeable: 'Cấp nhiên liệu liên tục',
    pros: 'Hiệu suất cao hơn động cơ đốt trong, hoạt động liên tục không hết pin khi còn cấp $\\mathrm{H_2/O_2}$, chỉ thải nước ($\\mathrm{H_2O}$), dễ chỉnh dòng bằng tốc độ cấp khí.',
    cons: 'Cấu tạo phức tạp (xúc tác kim loại quý Pt, màng PEM), giá thành rất cao, lưu trữ và vận chuyển khí $\\mathrm{H_2}$ an toàn còn khó khăn.'
  }
]);

export const ELECTROCHEM_EXPERIMENTS = [
  // ============================================================================
  // 1. PIN GALVANI (Zn - Cu & ELECTROCHEMICAL SERIES)
  // ============================================================================
  {
    id: 'galvani-cell',
    subject: 'chemistry',
    subjectLabel: 'Hóa học',
    grade: 'Hóa học 12 · Pin điện và điện phân',
    title: 'Pin Galvani (Zn – Cu & Dãy điện hóa)',
    shortDesc: 'Mô hình pin điện hóa kinh điển gồm hai bán pin nối qua cầu muối KCl và vôn kế; tùy chỉnh cặp kim loại, nồng độ dung dịch để tính sức điện động chuẩn $E^{\\circ}_{\\text{pin}}$.',
    has3D: true,
    simBadge: 'Mô phỏng tương tác',
    simKind: 'electrochem-galvani',
    history: {
      title: 'Bối cảnh lịch sử',
      summary: 'Cuối thế kỉ XVIII, bác sĩ người Ý Luigi Galvani nhận thấy cơ đùi ếch co giật khi chạm đồng thời hai kim loại khác nhau. Alessandro Volta đã chứng minh nguồn gốc hiện tượng là dòng điện phát sinh từ sự tiếp xúc giữa hai kim loại qua môi trường dẫn ion, mở ra kỷ nguyên nguồn điện hóa học. Năm 1836, nhà hóa học Anh John Frederic Daniell hoàn thiện mẫu pin $\\mathrm{Zn - Cu}$ có hai ngăn riêng biệt tạo điện áp ổn định $1{,}10\\text{ V}$.',
      milestones: [
        '1780 — Luigi Galvani phát hiện hiện tượng điện sinh học khi hai kim loại khác nhau tiếp xúc với mô ẩm.',
        '1800 — Alessandro Volta chế tạo cột pin Volta gồm các đĩa zinc ($\\mathrm{Zn}$) và copper ($\\mathrm{Cu}$) xen kẽ giấy thấm nước muối — nguồn điện một chiều liên tục đầu tiên.',
        '1836 — John Frederic Daniell phát minh pin Daniell ($\\mathrm{Zn/ZnSO_4 \\parallel CuSO_4/Cu}$), đặt nền móng chuẩn mực cho pin Galvani hiện đại trong chương trình Hóa học 12 GDPT 2018.'
      ]
    },
    setup: {
      title: 'Bố trí thí nghiệm',
      intro: 'Một pin Galvani tiêu chuẩn $\\mathrm{Zn - Cu}$ ở điều kiện chuẩn ($25^\\circ\\text{C}$, nồng độ ion $1\\text{ M}$) gồm hai bán pin tách biệt:',
      items: [
        { name: 'Bán pin âm — Anode ($\\mathrm{Zn/ZnSO_4}$)', detail: 'Thanh kim loại zinc ($\\mathrm{Zn}$) tinh khiết nhúng vào cốc chứa dung dịch $\\mathrm{ZnSO_4}$ $1\\text{ M}$ ($E^\\circ(\\mathrm{Zn^{2+}/Zn}) = -0{,}76\\text{ V}$).' },
        { name: 'Bán pin dương — Cathode ($\\mathrm{Cu/CuSO_4}$)', detail: 'Thanh kim loại copper ($\\mathrm{Cu}$) nhúng vào cốc chứa dung dịch $\\mathrm{CuSO_4}$ $1\\text{ M}$ màu xanh lam ($E^\\circ(\\mathrm{Cu^{2+}/Cu}) = +0{,}34\\text{ V}$).' },
        { name: 'Cầu muối ($\\mathrm{KCl}$ hoặc $\\mathrm{KNO_3}$ bão hòa)', detail: 'Ống thủy tinh chữ U chứa gel thạch tẩm dung dịch muối trung tính bão hòa, giúp đóng kín mạch ion và trung hòa điện tích hai cốc dung dịch.' },
        { name: 'Mạch ngoài (dây dẫn, khóa K và vôn kế)', detail: 'Nối hai thanh kim loại để electron ($\\mathrm{e^-}$) di chuyển từ cực âm sang cực dương và đo trực tiếp sức điện động của pin.' }
      ]
    },
    procedure: {
      title: 'Tiến trình thí nghiệm',
      steps: [
        {
          step: 1,
          heading: 'Lắp pin Galvani chuẩn Zn – Cu (mạch hở) để đo sức điện động chuẩn',
          detail: 'Nhúng thanh $\\mathrm{Zn}$ vào cốc $\\mathrm{ZnSO_4}$ $1\\text{ M}$, thanh $\\mathrm{Cu}$ vào cốc $\\mathrm{CuSO_4}$ $1\\text{ M}$, đặt cầu muối $\\mathrm{KCl}$ và nối vôn kế (khóa K mở) để đọc $E^\\circ_{\\text{pin}} = 1{,}10\\text{ V}$.',
          actionLabel: 'Áp dụng Bước 1 (Đo E° chuẩn)',
          presetPatch: { leftMetal: 'Zn', rightMetal: 'Cu', concLeft: 1.0, concRight: 1.0, saltBridge: true, switchClosed: false, resetWear: true }
        },
        {
          step: 2,
          heading: 'Đóng khóa K để quan sát dòng electron và biến đổi điện cực',
          detail: 'Đóng khóa K: electron chạy từ thanh $\\mathrm{Zn}$ (anode) sang thanh $\\mathrm{Cu}$ (cathode); ion $\\mathrm{K^+}$ trong cầu muối đi về cốc $\\mathrm{CuSO_4}$, ion $\\mathrm{Cl^-}$ đi về cốc $\\mathrm{ZnSO_4}$.',
          actionLabel: 'Đóng khóa K chạy pin Zn – Cu',
          presetPatch: { leftMetal: 'Zn', rightMetal: 'Cu', concLeft: 1.0, concRight: 1.0, saltBridge: true, switchClosed: true, resetWear: true }
        },
        {
          step: 3,
          heading: 'Kiểm chứng vai trò bắt buộc của cầu muối KCl',
          detail: 'Nhấc cầu muối ra khỏi hai cốc dung dịch: mạch ion lập tức bị ngắt, kim vôn kế rơi về $0{,}00\\text{ V}$ và phản ứng điện hóa dừng hẳn.',
          actionLabel: 'Thử rút cầu muối KCl',
          presetPatch: { leftMetal: 'Zn', rightMetal: 'Cu', saltBridge: false, switchClosed: true }
        },
        {
          step: 4,
          heading: 'Thay cặp kim loại khác trong dãy điện hóa (Mg – Ag)',
          detail: 'Đổi cặp điện cực sang $\\mathrm{Mg}$ ($-2{,}37\\text{ V}$) và $\\mathrm{Ag}$ ($+0{,}80\\text{ V}$): khoảng cách thế điện cực càng lớn thì sức điện động chuẩn $E^\\circ_{\\text{pin}} = +0{,}80 - (-2{,}37) = 3{,}17\\text{ V}$ càng cao.',
          actionLabel: 'Thử cặp cực mạnh Mg – Ag (3,17 V)',
          presetPatch: { leftMetal: 'Mg', rightMetal: 'Ag', concLeft: 1.0, concRight: 1.0, saltBridge: true, switchClosed: true, resetWear: true }
        }
      ]
    },
    observations: {
      title: 'Kết quả quan sát',
      items: [
        { label: 'Số chỉ vôn kế đạt $1{,}10\\text{ V}$', text: 'Với pin chuẩn $\\mathrm{Zn - Cu}$, vôn kế chỉ đúng $1{,}10\\text{ V}$; cực âm nối với thanh $\\mathrm{Zn}$, cực dương nối với thanh $\\mathrm{Cu}$.' },
        { label: 'Thanh zinc ($\\mathrm{Zn}$) bị ăn mòn, khối lượng giảm', text: 'Nguyên tử $\\mathrm{Zn}$ liên tục bị oxi hóa tan vào dung dịch dưới dạng ion $\\mathrm{Zn^{2+}}$.' },
        { label: 'Thanh copper ($\\mathrm{Cu}$) dày lên, màu xanh $\\mathrm{CuSO_4}$ nhạt dần', text: 'Ion $\\mathrm{Cu^{2+}}$ nhận electron bám lớp kim loại $\\mathrm{Cu}$ đỏ tươi lên bề mặt thanh $\\mathrm{Cu}$, làm nồng độ $\\mathrm{Cu^{2+}}$ giảm.' },
        { label: 'Rút cầu muối làm mất dòng điện ngay lập tức', text: 'Không có cầu muối thì hai dung dịch mất cân bằng điện tích dương/âm, phản ứng tự dừng và $E = 0\\text{ V}$.' }
      ]
    },
    explanation: {
      title: 'Giải thích cơ chế điện hóa chuẩn GDPT 2018',
      points: [
        'So sánh thế điện cực chuẩn: $E^\\circ(\\mathrm{Zn^{2+}/Zn}) = -0{,}76\\text{ V} < E^\\circ(\\mathrm{Cu^{2+}/Cu}) = +0{,}34\\text{ V}$, nên $\\mathrm{Zn}$ có tính khử mạnh hơn và đóng vai trò cực âm (anode), còn $\\mathrm{Cu}$ đóng vai trò cực dương (cathode).',
        'Tại **Anode (cực âm — quá trình oxi hóa)**: $\\mathrm{Zn}(s) \\longrightarrow \\mathrm{Zn^{2+}}(aq) + 2\\mathrm{e^-}$.',
        'Tại **Cathode (cực dương — quá trình khử)**: $\\mathrm{Cu^{2+}}(aq) + 2\\mathrm{e^-} \\longrightarrow \\mathrm{Cu}(s)$.',
        'Electron giải phóng ở thanh $\\mathrm{Zn}$ chuyển qua dây dẫn mạch ngoài sang thanh $\\mathrm{Cu}$ tạo dòng điện một chiều. Phản ứng tổng cộng: $\\mathrm{Zn}(s) + \\mathrm{Cu^{2+}}(aq) \\longrightarrow \\mathrm{Zn^{2+}}(aq) + \\mathrm{Cu}(s)$.',
        'Sức điện động chuẩn của pin: $E^\\circ_{\\text{pin}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}} = +0{,}34 - (-0{,}76) = 1{,}10\\text{ V}$. Cầu muối cung cấp $\\mathrm{Cl^-}$ sang cốc anode (trung hòa $\\mathrm{Zn^{2+}}$ dư) và $\\mathrm{K^+}$ sang cốc cathode (bù $\\mathrm{Cu^{2+}}$ bị khử).'
      ]
    },
    conclusion: {
      title: 'Ý nghĩa, Ưu điểm – Hạn chế và Kết luận',
      conclusions: [
        'Pin Galvani chuyển hóa trực tiếp hóa năng của phản ứng oxi hóa – khử tự diễn biến thành điện năng nhờ tách riêng quá trình oxi hóa (anode) và quá trình khử (cathode).',
        'Luôn xác định đúng công thức chuẩn: $E^\\circ_{\\text{pin}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}} > 0$ và chiều dòng electron đi từ anode (−) sang cathode (+) qua mạch ngoài.'
      ],
      pros: [
        'Mô hình lý thuyết và thực nghiệm nền tảng giúp nắm chắc khái niệm anode, cathode, cầu muối và cách tính sức điện động chuẩn $E^\\circ_{\\text{pin}}$.',
        'Dễ lắp ráp, thay đổi cặp kim loại trong phòng thí nghiệm để kiểm chứng trực tiếp dãy thế điện cực chuẩn.'
      ],
      cons: [
        'Là pin sơ cấp (không sạc lại được bằng cách đơn giản): khi thanh kim loại anode mòn hết hoặc ion chất oxi hóa cạn dần thì pin hết điện.',
        'Cấu tạo dùng dung dịch lỏng cồng kềnh, dễ đổ vỡ, cường độ dòng và công suất nhỏ nên không thích hợp làm nguồn điện cơ động trong đời sống.'
      ],
      significance: 'Pin Galvani là nguyên lý gốc của mọi nguồn điện hóa học hiện đại (từ pin kiềm, ắc quy đến pin lithium-ion và pin nhiên liệu). Phép đo sức điện động pin Galvani ghép với điện cực hydrogen chuẩn là phương pháp thực nghiệm thiết lập bảng thế điện cực chuẩn $E^\\circ$.',
      misconception: 'Bẫy hay ra thi: (1) Trong pin điện hóa, chiều dòng **electron** đi từ cực âm (anode) → cực dương (cathode), còn chiều **dòng điện quy ước** ngược lại (từ dương → âm). (2) Cầu muối chỉ dẫn ion để trung hòa điện tích, KHÔNG dẫn electron. (3) Thanh $\\mathrm{Cu}$ không bị hòa tan; chính ion $\\mathrm{Cu^{2+}}$ trong dung dịch mới bị khử.',
      showComparisonTable: true
    }
  },

  // ============================================================================
  // 2. PIN CHANH (LEMON BATTERY)
  // ============================================================================
  {
    id: 'lemon-battery',
    subject: 'chemistry',
    subjectLabel: 'Hóa học',
    grade: 'Hóa học 12 · Thực hành nguồn điện hóa học',
    title: 'Pin chanh (Pin điện hóa đơn giản)',
    shortDesc: 'Cắm hai thanh kim loại khác nhau (Zn và Cu) vào quả chanh chứa citric acid làm chất điện li; mắc nối tiếp 2–4 quả để đạt hiệu điện thế thắp sáng đèn LED đỏ.',
    has3D: true,
    simBadge: 'Mô phỏng tương tác',
    simKind: 'electrochem-lemon',
    history: {
      title: 'Bối cảnh lịch sử',
      summary: 'Pin chanh là phiên bản trực quan, an toàn và gần gũi nhất của pin Volta (1800), được đưa vào bài thực hành Hóa học 12 GDPT 2018 (lắp ráp pin đơn giản từ quả chanh, củ khoai tây hoặc dung dịch muối ăn) nhằm giúp học sinh tự tạo ra dòng điện bằng vật liệu đời sống.',
      milestones: [
        '1800 — Nguyên lý pin hai kim loại tiếp xúc dung dịch acid của Alessandro Volta mở đường cho các pin điện hóa đơn giản.',
        'Chương trình GDPT 2018 — Bài thực hành "Lắp ráp pin điện hóa đơn giản (pin chanh)" trở thành thí nghiệm STEM kinh điển minh họa phản ứng oxi hóa – khử sinh dòng điện.'
      ]
    },
    setup: {
      title: 'Bố trí thí nghiệm',
      intro: 'Để làm sáng một bóng đèn LED đỏ (ngưỡng điện áp khoảng $1{,}75 - 2{,}0\\text{ V}$), cần bố trí các quả chanh mắc nối tiếp:',
      items: [
        { name: 'Quả chanh tươi (chứa citric acid)', detail: 'Dịch chanh giàu citric acid ($\\mathrm{C_6H_8O_7}$, $pH \\approx 2{,}2$) phân li tạo ion $\\mathrm{H^+}$ và các anion hữu cơ, đóng vai trò dung dịch chất điện li.' },
        { name: 'Điện cực âm — Đinh/thanh zinc ($\\mathrm{Zn}$)', detail: 'Thanh zinc (hoặc đinh thép mạ kẽm) cắm sâu vào múi chanh, đóng vai trò anode (−).' },
        { name: 'Điện cực dương — Thanh/đồng xu copper ($\\mathrm{Cu}$)', detail: 'Thanh copper sạch cắm cách thanh $\\mathrm{Zn}$ khoảng $2 - 3\\text{ cm}$ (không được chạm nhau bên trong quả chanh), đóng vai trò cathode (+).' },
        { name: 'Dây kẹp cá sấu, vôn kế và bóng đèn LED đỏ', detail: 'Nối cực dương ($\\mathrm{Cu}$) của quả trước với cực âm ($\\mathrm{Zn}$) của quả sau (mắc nối tiếp) để cộng dồn sức điện động.' }
      ]
    },
    procedure: {
      title: 'Tiến trình thí nghiệm',
      steps: [
        {
          step: 1,
          heading: 'Thử nghiệm với 1 quả chanh (cặp Zn – Cu)',
          detail: 'Lăn nhẹ quả chanh cho mọng nước bên trong, cắm thanh $\\mathrm{Zn}$ và thanh $\\mathrm{Cu}$ rồi nối vào bóng LED đỏ và vôn kế. Quan sát hiệu điện thế đạt khoảng $0{,}92\\text{ V}$ — kim vôn kế lệch nhưng LED chưa sáng.',
          actionLabel: 'Thử 1 quả chanh (~0,92 V)',
          presetPatch: { pairId: 'Zn-Cu', lemonCount: 1, switchClosed: true }
        },
        {
          step: 2,
          heading: 'Mắc nối tiếp 3 quả chanh để thắp sáng LED đỏ',
          detail: 'Ghép nối tiếp 3 quả chanh ($\\mathrm{Cu}$ quả 1 nối $\\mathrm{Zn}$ quả 2, $\\mathrm{Cu}$ quả 2 nối $\\mathrm{Zn}$ quả 3): tổng hiệu điện thế đạt $\\approx 2{,}76\\text{ V}$, vượt ngưỡng $1{,}75\\text{ V}$ nên bóng LED đỏ phát sáng rõ.',
          actionLabel: 'Ghép nối tiếp 3 quả chanh',
          presetPatch: { pairId: 'Zn-Cu', lemonCount: 3, switchClosed: true }
        },
        {
          step: 3,
          heading: 'Thay cặp kim loại Mg – Cu (hiệu thế lớn hơn)',
          detail: 'Đổi thanh $\\mathrm{Zn}$ sang dây magnesium ($\\mathrm{Mg}$, $E^\\circ = -2{,}37\\text{ V}$): chỉ cần 2 quả chanh đã cho trên $3{,}1\\text{ V}$, bóng LED sáng rực hơn rõ rệt.',
          actionLabel: 'Thử cặp Mg – Cu (2 quả)',
          presetPatch: { pairId: 'Mg-Cu', lemonCount: 2, switchClosed: true }
        },
        {
          step: 4,
          heading: 'Thử cặp Fe – Cu để so sánh sức điện động',
          detail: 'Thay $\\mathrm{Zn}$ bằng đinh sắt ($\mathrm{Fe}$, $E^\\circ = -0{,}44\\text{ V}$): do thế điện cực của $\\mathrm{Fe}$ gần $\\mathrm{Cu}$ hơn, mỗi quả chỉ đạt $\\approx 0{,}48\\text{ V}$, cần tới 4 quả mới xấp xỉ ngưỡng sáng LED.',
          actionLabel: 'So sánh cặp Fe – Cu (3 quả)',
          presetPatch: { pairId: 'Fe-Cu', lemonCount: 3, switchClosed: true }
        }
      ]
    },
    observations: {
      title: 'Kết quả quan sát',
      items: [
        { label: 'Mỗi quả chanh (Zn – Cu) tạo $\\approx 0{,}85 - 0{,}95\\text{ V}$', text: '1 quả chanh chỉ đủ làm lệch kim vôn kế hoặc chạy đồng hồ LCD công suất siêu nhỏ, không đủ thắp sáng bóng LED.' },
        { label: 'Mắc nối tiếp 2 – 3 quả làm sáng LED đỏ', text: 'Hiệu điện thế tổng bằng tổng các sức điện động thành phần ($E_{\\text{bộ}} = n \\cdot E_{\\text{quả}}$), nhưng ánh sáng LED vẫn dịu do dòng điện chỉ cỡ vài miliampe ($\\text{mA}$).' },
        { label: 'Xuất hiện bọt khí siêu nhỏ quanh thanh copper ($\\mathrm{Cu}$)', text: 'Ion $\\mathrm{H^+}$ của citric acid nhận electron tại bề mặt thanh $\\mathrm{Cu}$ giải phóng khí hydrogen ($\\mathrm{H_2}$).' },
        { label: 'Thanh zinc ($\\mathrm{Zn}$) xỉn màu và ăn mòn theo thời gian', text: 'Để lâu, bề mặt thanh $\\mathrm{Zn}$ mòn dần và pin yếu nhanh do sự phân cực khí $\\mathrm{H_2}$ bám trên thanh $\\mathrm{Cu}$.' }
      ]
    },
    explanation: {
      title: 'Giải thích cơ chế pin chanh',
      points: [
        'Nước chanh chứa citric acid đóng vai trò dung dịch chất điện li có chứa ion $\\mathrm{H^+}$.',
        'Tại **Anode (cực âm — thanh $\\mathrm{Zn}$)**: kim loại hoạt động mạnh hơn bị oxi hóa nhường electron: $\\mathrm{Zn}(s) \\longrightarrow \\mathrm{Zn^{2+}}(aq) + 2\\mathrm{e^-}$.',
        'Electron theo dây dẫn mạch ngoài đi qua bóng LED sang thanh copper ($\\mathrm{Cu}$), tạo thành dòng điện.',
        'Tại **Cathode (cực dương — thanh $\\mathrm{Cu}$)**: ion $\\mathrm{H^+}$ trong nước chanh nhận electron tạo khí hydrogen: $2\\mathrm{H^+}(aq) + 2\\mathrm{e^-} \\longrightarrow \\mathrm{H_2}(g)\\uparrow$.',
        'Phản ứng tổng cộng: $\\mathrm{Zn}(s) + 2\\mathrm{H^+}(aq) \\longrightarrow \\mathrm{Zn^{2+}}(aq) + \\mathrm{H_2}(g)\\uparrow$. Do điện trở trong của thịt quả chanh lớn (vài trăm $\\Omega$), cường độ dòng điện rất yếu nên không chạy được tải công suất lớn.'
      ]
    },
    conclusion: {
      title: 'Ý nghĩa, Ưu điểm – Hạn chế và Kết luận',
      conclusions: [
        'Bất kì cặp kim loại khác bản chất nào nhúng trong môi trường chất điện li (kể cả hoa quả chứa acid hữu cơ như chanh, cam, khoai tây) đều tạo thành pin điện hóa đơn giản.',
        'Hiệu điện thế phụ thuộc vào độ chênh lệch thế điện cực giữa hai kim loại; muốn tăng hiệu điện thế cần mắc nối tiếp nhiều quả.'
      ],
      pros: [
        'Nguyên liệu tự nhiên rất dễ tìm, rẻ tiền, an toàn tuyệt đối cho thí nghiệm STEM tại lớp học.',
        'Minh họa cực kỳ trực quan sự chuyển hóa hóa năng thành điện năng và nguyên tắc mắc nối tiếp nguồn điện.'
      ],
      cons: [
        'Sức điện động mỗi quả nhỏ ($\\approx 0{,}9\\text{ V}$) và cường độ dòng điện rất bé (vài $\\text{mA}$) do điện trở trong lớn — không thể cung cấp điện cho thiết bị gia dụng thực tế.',
        'Nhanh hỏng, giảm áp mạnh chỉ sau thời gian ngắn do điện cực bị ăn mòn hóa học và hiện tượng phân cực (bọt khí $\\mathrm{H_2}$ bao phủ bề mặt thanh $\\mathrm{Cu}$).'
      ],
      significance: 'Pin chanh giúp học sinh hiểu ngay tại sao trong thực tế kỹ thuật cần tối ưu chất điện li, diện tích điện cực và chống phân cực để chế tạo pin thương mại.',
      misconception: 'Bẫy hay ra thi: (1) Nếu cắm hai thanh **cùng một kim loại** (ví dụ hai thanh $\\mathrm{Cu}$ hoặc hai thanh $\\mathrm{Zn}$) vào quả chanh thì vôn kế chỉ $0\\text{ V}$. (2) Quả chanh KHÔNG "chứa sẵn điện" — năng lượng điện sinh ra từ phản ứng oxi hóa – khử giữa kim loại hoạt động ($\\mathrm{Zn}$) với ion $\\mathrm{H^+}$ của citric acid. (3) Không ăn quả chanh sau khi đã cắm kim loại nặng/đinh kẽm vì dung dịch đã nhiễm ion $\\mathrm{Zn^{2+}}$.',
      showComparisonTable: true
    }
  },

  // ============================================================================
  // 3. ẮC QUY CHÌ (LEAD-ACID BATTERY)
  // ============================================================================
  {
    id: 'lead-acid-battery',
    subject: 'chemistry',
    subjectLabel: 'Hóa học',
    grade: 'Hóa học 12 · Nguồn điện hóa học',
    title: 'Ắc quy chì (Pb – PbO₂ – H₂SO₄)',
    shortDesc: 'Pin thứ cấp (pin sạc) kinh điển dùng cho ô tô, xe máy và bộ lưu điện; quan sát quá trình phóng điện ↔ nạp sạc, lớp muối PbSO₄ và khối lượng riêng dung dịch sulfuric acid.',
    has3D: true,
    simBadge: 'Mô phỏng tương tác',
    simKind: 'electrochem-lead-acid',
    history: {
      title: 'Bối cảnh lịch sử',
      summary: 'Năm 1859, nhà vật lý người Pháp Gaston Planté phát minh ra ắc quy chì – sulfuric acid, trở thành loại pin có thể sạc lại đầu tiên trong lịch sử nhân loại. Hơn 160 năm sau, ắc quy chì vẫn giữ vai trò chủ lực làm bình khởi động $12\\text{ V}$ cho hầu hết ô tô, xe máy và hệ thống lưu điện dự phòng nhờ chi phí thấp và khả năng phóng dòng khởi động cực mạnh.',
      milestones: [
        '1859 — Gaston Planté chế tạo ắc quy chì đầu tiên dùng hai bản chì cuộn trong dung dịch sulfuric acid loãng.',
        '1881 — Camille Alphonse Faure cải tiến bản cực lưới chì trát bột lead oxide ($\\mathrm{PbO_2}$), tăng mạnh dung lượng và đưa ắc quy vào sản xuất công nghiệp.',
        'Hiện nay — Bình ắc quy $12\\text{ V}$ (ghép nối tiếp 6 ngăn $2\\text{ V}$) có mặt trên hàng tỷ phương tiện giao thông và hệ thống UPS toàn cầu.'
      ]
    },
    setup: {
      title: 'Cấu tạo ắc quy chì',
      intro: 'Mỗi ngăn ắc quy chì có sức điện động khoảng $2{,}05\\text{ V}$; bình $12\\text{ V}$ tiêu chuẩn ghép nối tiếp 6 ngăn giống nhau trong vỏ nhựa chịu acid:',
      items: [
        { name: 'Bản cực âm — Chì xốp ($\\mathrm{Pb}$)', detail: 'Tấm lưới hợp kim chì nhồi bột chì xốp ($\\mathrm{Pb}$) để tăng diện tích tiếp xúc với chất điện li.' },
        { name: 'Bản cực dương — Lead(IV) oxide ($\\mathrm{PbO_2}$)', detail: 'Tấm lưới chì phủ lớp lead(IV) oxide ($\\mathrm{PbO_2}$) màu nâu sẫm.' },
        { name: 'Dung dịch chất điện li — Sulfuric acid ($\\mathrm{H_2SO_4}$)', detail: 'Dung dịch $\\mathrm{H_2SO_4}$ nồng độ khoảng $30 - 38\\%$ (khối lượng riêng $d \\approx 1{,}28\\text{ g/cm}^3$ khi đầy điện).' },
        { name: 'Tấm ngăn xốp cách điện', detail: 'Ngăn cách vật lý giữa bản $\\mathrm{Pb}$ và bản $\\mathrm{PbO_2}$ để chống chập mạch nhưng vẫn cho ion $\\mathrm{H^+}$ và $\\mathrm{SO_4^{2-}}$ đi qua.' }
      ]
    },
    procedure: {
      title: 'Tiến trình phóng điện và nạp sạc',
      steps: [
        {
          step: 1,
          heading: 'Khảo sát 1 ngăn đơn (~2,05 V) khi đang phóng điện',
          detail: 'Chuyển sang cấu hình 1 ngăn, chế độ Phóng điện: electron đi từ bản $\\mathrm{Pb}$ (−) sang bản $\\mathrm{PbO_2}$ (+); lớp muối trắng $\\mathrm{PbSO_4}$ dần bám trên cả hai bản cực.',
          actionLabel: 'Xem 1 ngăn phóng điện (~2 V)',
          presetPatch: { mode: 'discharge', cellCount: 1, soc: 85 }
        },
        {
          step: 2,
          heading: 'Ghép 6 ngăn nối tiếp thành bình ắc quy 12 V (ô tô / xe máy)',
          detail: 'Ghép nối tiếp 6 ngăn đơn tạo điện áp $\\approx 12{,}3\\text{ V}$, cung cấp dòng khởi động lớn cho động cơ.',
          actionLabel: 'Ghép bình 6 ngăn (12 V)',
          presetPatch: { mode: 'discharge', cellCount: 6, soc: 80 }
        },
        {
          step: 3,
          heading: 'Trạng thái cạn điện (nhiều PbSO₄, H₂SO₄ loãng dần)',
          detail: 'Khi dung lượng giảm sâu (15%), lớp kết tủa $\\mathrm{PbSO_4}$ phủ dày cả hai bản cực và khối lượng riêng $\\mathrm{H_2SO_4}$ tụt xuống còn $\\approx 1{,}14\\text{ g/cm}^3$.',
          actionLabel: 'Xem trạng thái sắp cạn (15%)',
          presetPatch: { mode: 'discharge', cellCount: 6, soc: 15 }
        },
        {
          step: 4,
          heading: 'Cắm nguồn DC một chiều để nạp sạc tái tạo bản cực',
          detail: 'Bật chế độ Nạp sạc (DC): quá trình điện phân diễn ra ngược chiều phóng điện, hòa tan lớp $\\mathrm{PbSO_4}$, tái tạo lại $\\mathrm{Pb}$, $\\mathrm{PbO_2}$ và phục hồi nồng độ $\\mathrm{H_2SO_4}$.',
          actionLabel: 'Chuyển sang Nạp sạc (DC)',
          presetPatch: { mode: 'charge', cellCount: 6, soc: 25 }
        }
      ]
    },
    observations: {
      title: 'Kết quả quan sát',
      items: [
        { label: 'Phóng điện tạo lớp $\\mathrm{PbSO_4}$ trắng bám lên CẢ HAI bản cực', text: 'Khác với pin Galvani, khi ắc quy chì xả điện thì cả cực âm lẫn cực dương đều chuyển hóa thành muối ít tan lead(II) sulfate ($\\mathrm{PbSO_4}$).' },
        { label: 'Nồng độ và khối lượng riêng $\\mathrm{H_2SO_4}$ giảm khi xả, tăng lại khi sạc', text: 'Dùng tỷ trọng kế đo $d$ dung dịch $\\mathrm{H_2SO_4}$ là cách kỹ thuật kiểm tra độ đầy của ắc quy nước ($1{,}28 \\to 1{,}12\\text{ g/cm}^3$).' },
        { label: 'Chiều dòng electron đảo ngược hoàn toàn khi sạc', text: 'Khi phóng điện $e^-$ chạy từ $\\mathrm{Pb} \\to \\mathrm{PbO_2}$; khi cắm nguồn DC nạp điện, nguồn ngoài bơm $e^-$ ngược về bản cực âm $\\mathrm{Pb}$.' },
        { label: 'Ghép 6 ngăn nâng áp từ $\\approx 2{,}05\\text{ V}$ lên $\\approx 12{,}3\\text{ V}$', text: 'Bình có nội trở thấp nên xả được dòng tức thời hàng chục đến hàng trăm ampe khi đề máy.' }
      ]
    },
    explanation: {
      title: 'Giải thích phản ứng phóng điện và sạc điện',
      points: [
        'Khi **phóng điện** (hoạt động như pin Galvani), tại **cực âm (Anode — oxi hóa)**: $\\mathrm{Pb}(s) + \\mathrm{SO_4^{2-}}(aq) \\longrightarrow \\mathrm{PbSO_4}(s) + 2\\mathrm{e^-}$.',
        'Khi **phóng điện**, tại **cực dương (Cathode — khử)**: $\\mathrm{PbO_2}(s) + \\mathrm{SO_4^{2-}}(aq) + 4\\mathrm{H^+}(aq) + 2\\mathrm{e^-} \\longrightarrow \\mathrm{PbSO_4}(s) + 2\\mathrm{H_2O}(l)$.',
        'Phản ứng tổng cộng thuận nghịch hai chiều: $\\mathrm{Pb}(s) + \\mathrm{PbO_2}(s) + 2\\mathrm{H_2SO_4}(aq) \\underset{\\text{Sạc}}{\\overset{\\text{Phóng}}{\\rightleftharpoons}} 2\\mathrm{PbSO_4}(s) + 2\\mathrm{H_2O}(l)$.',
        'Sức điện động chuẩn mỗi ngăn đạt $E^\\circ_{\\text{ngăn}} \\approx 2{,}05\\text{ V}$ (6 ngăn nối tiếp $\\approx 12{,}3\\text{ V}$).',
        'Khi **nạp điện (sạc)**, ắc quy đóng vai trò bình điện phân: dòng điện một chiều ép phản ứng đi theo chiều nghịch để phục hồi lại $\\mathrm{Pb}$, $\\mathrm{PbO_2}$ và $\\mathrm{H_2SO_4}$.'
      ]
    },
    conclusion: {
      title: 'Ý nghĩa, Ưu điểm – Hạn chế và Kết luận',
      conclusions: [
        'Ắc quy chì là pin thứ cấp hoạt động theo cơ chế phản ứng oxi hóa – khử thuận nghịch, có thể phóng điện và nạp điện lại nhiều chu kỳ.',
        'Trong quá trình phóng điện, sulfuric acid bị tiêu thụ và tạo nước nên nồng độ dung dịch $\\mathrm{H_2SO_4}$ giảm dần.'
      ],
      pros: [
        'Dễ sản xuất, giá thành thấp nhất trong các loại pin sạc công suất lớn.',
        'Hoạt động ổn định, cung cấp được cường độ dòng điện khởi động rất lớn trong thời gian ngắn (đề máy ô tô, xe máy).',
        'Dễ thu hồi chì ($\\mathrm{Pb}$) và dung dịch sulfuric acid ($\\mathrm{H_2SO_4}$) để tái chế tại cơ sở đạt chuẩn.'
      ],
      cons: [
        'Trọng lượng rất nặng, kích thước cồng kềnh và mật độ năng lượng thấp so với pin Lithium-ion.',
        'Tuổi thọ tương đối thấp (dễ bị chai/sulfate hóa bản cực nếu để cạn kiệt quá lâu).',
        'Chứa kim loại nặng độc hại là chì ($\\mathrm{Pb}$) và acid ăn mòn mạnh ($\\mathrm{H_2SO_4}$) — nếu thải bỏ hoặc tái chế thủ công không đúng quy trình sẽ gây ô nhiễm môi trường nặng và ngộ độc chì.'
      ],
      significance: 'Ắc quy chì là nguồn điện thứ cấp đặt nền tảng cho ngành ô tô và điện dự phòng; hiểu rõ độc tính của chì cũng nâng cao ý thức thu gom pin/ắc quy hỏng đúng nơi quy định.',
      misconception: 'Bẫy hay ra thi: (1) Khi **phóng điện**, cực âm ($\\mathrm{Pb}$) là anode và cực dương ($\\mathrm{PbO_2}$) là cathode; nhưng khi **sạc điện** (điện phân), vai trò điện hóa đảo lại: cực âm xảy ra quá trình khử nên là cathode, còn cực dương xảy ra quá trình oxi hóa nên là anode! (2) Khi ắc quy phóng điện, **khối lượng cả hai bản cực đều tăng** do tạo lớp $\\mathrm{PbSO_4}$ bám lên bề mặt.',
      showComparisonTable: true
    }
  },

  // ============================================================================
  // 4. PIN LITHIUM-ION (Li-ion)
  // ============================================================================
  {
    id: 'lithium-ion-battery',
    subject: 'chemistry',
    subjectLabel: 'Hóa học',
    grade: 'Hóa học 12 · Nguồn điện hóa học hiện đại',
    title: 'Pin Lithium-ion (LiC₆ – LiCoO₂ / LiFePO₄)',
    shortDesc: 'Pin sạc công nghệ cao có mật độ năng lượng lớn và trọng lượng siêu nhẹ; mô phỏng ion Li⁺ di chuyển xen kẽ qua màng ngăn polymer giữa lớp Graphite và oxide kim loại chuyển tiếp.',
    has3D: true,
    simBadge: 'Mô phỏng tương tác',
    simKind: 'electrochem-li-ion',
    history: {
      title: 'Bối cảnh lịch sử',
      summary: 'Pin Lithium-ion là bước đột phá làm nên cuộc cách mạng điện thoại thông minh, máy tính xách tay và ô tô điện. Công trình phát triển loại pin này đã mang về Giải Nobel Hóa học năm 2019 cho ba nhà khoa học Stanley Whittingham, John B. Goodenough và Akira Yoshino.',
      milestones: [
        '1976 — M. Stanley Whittingham đề xuất pin lithium đầu tiên sử dụng vật liệu xen kẽ $\\mathrm{TiS_2}$.',
        '1980 — John B. Goodenough phát hiện vật liệu cực dương $\\mathrm{LiCoO_2}$ giúp nâng gấp đôi điện áp cell lên $\\approx 3{,}7 - 4\\text{ V}$, sau đó phát triển thêm $\\mathrm{LiFePO_4}$ (LFP) siêu bền.',
        '1985 & 1991 — Akira Yoshino thay lithium kim loại dễ cháy bằng cực âm carbon/graphite an toàn; Sony thương mại hóa pin Li-ion đầu tiên năm 1991. Năm 2019 cả ba cùng nhận giải Nobel Hóa học.'
      ]
    },
    setup: {
      title: 'Cấu tạo pin Lithium-ion',
      intro: 'Pin Li-ion không dùng dung dịch nước (vì lithium phản ứng mãnh liệt với nước) mà dùng hệ vật liệu xen kẽ (intercalation) kết hợp dung môi hữu cơ khan:',
      items: [
        { name: 'Cực âm (−) — Than chì Graphite ($\\mathrm{LiC_6}$)', detail: 'Cấu trúc carbon phân lớp phủ trên lá đồng ($\\mathrm{Cu}$), cho phép ion $\\mathrm{Li^+}$ chui vào nằm xen kẽ ổn định giữa các lớp khi sạc.' },
        { name: 'Cực dương (+) — Oxide chuyển tiếp chứa Li ($\\mathrm{LiCoO_2}$ / $\\mathrm{LiFePO_4}$)', detail: 'Phủ trên lá nhôm ($\\mathrm{Al}$). $\\mathrm{LiCoO_2}$ ($3{,}7\\text{ V}$) phổ biến trong điện thoại/laptop; $\\mathrm{LiFePO_4}$ ($3{,}25\\text{ V}$) rất bền nhiệt, dùng nhiều cho xe điện.' },
        { name: 'Chất điện li hữu cơ khan ($\\mathrm{LiPF_6}$)', detail: 'Muối lithium hòa tan trong hỗn hợp dung môi carbonate hữu cơ khan, dẫn truyền ion $\\mathrm{Li^+}$ ở điện áp cao mà không bị phân hủy như nước.' },
        { name: 'Màng ngăn polymer vi xốp (Separator)', detail: 'Tách rời hai điện cực tránh đoản mạch, chỉ cho ion $\\mathrm{Li^+}$ xuyên qua, chặn hoàn toàn electron.' }
      ]
    },
    procedure: {
      title: 'Tiến trình xả điện và sạc điện',
      steps: [
        {
          step: 1,
          heading: 'Xả điện pin LiCoO₂ (3,7 V) cấp nguồn cho thiết bị di động',
          detail: 'Khi sử dụng điện thoại/laptop, ion $\\mathrm{Li^+}$ tách khỏi các lớp Graphite đi qua màng ngăn về cực dương $\\mathrm{CoO_2}$, đồng thời electron chạy qua mạch ngoài sinh công điện.',
          actionLabel: 'Mô phỏng phóng điện LiCoO₂',
          presetPatch: { cathodeId: 'LCO', mode: 'discharge', soc: 80 }
        },
        {
          step: 2,
          heading: 'Cắm sạc để kéo ion Li⁺ quay trở lại lớp Graphite',
          detail: 'Khi kết nối bộ sạc, điện áp ngoài đẩy electron và kéo ion $\\mathrm{Li^+}$ từ cực dương $\\mathrm{LiCoO_2}$ vượt qua màng ngăn trở về xen kẽ trong cấu trúc lớp $\\mathrm{C_6}$ tạo $\\mathrm{LiC_6}$.',
          actionLabel: 'Bật chế độ Sạc điện',
          presetPatch: { cathodeId: 'LCO', mode: 'charge', soc: 25 }
        },
        {
          step: 3,
          heading: 'So sánh với hệ pin LiFePO₄ (LFP) trên xe điện',
          detail: 'Chuyển vật liệu cực dương sang $\\mathrm{LiFePO_4}$: điện áp danh định thấp hơn một chút ($\\approx 3{,}25\\text{ V}$) nhưng độ ổn định nhiệt và số chu kỳ sạc-xả vượt trội.',
          actionLabel: 'Chuyển cực dương LiFePO₄ (Xe điện)',
          presetPatch: { cathodeId: 'LFP', mode: 'discharge', soc: 75 }
        },
        {
          step: 4,
          heading: 'Chế độ nghỉ (kiểm chứng độ tự xả rất thấp)',
          detail: 'Ngắt mạch ngoài: ion $\\mathrm{Li^+}$ giữ nguyên vị trí trong mạng lớp, điện áp ổn định và tổn hao tự xả rất thấp so với ắc quy truyền thống.',
          actionLabel: 'Đưa pin về trạng thái Nghỉ',
          presetPatch: { cathodeId: 'LCO', mode: 'idle', soc: 75 }
        }
      ]
    },
    observations: {
      title: 'Kết quả quan sát',
      items: [
        { label: 'Điện áp cell đơn cao gấp ~3 lần pin thông thường', text: 'Mỗi cell Li-ion đạt $3{,}2 - 3{,}7\\text{ V}$ (sạc đầy tới $4{,}2\\text{ V}$ với $\\mathrm{LiCoO_2}$) nhờ thế điện cực cực âm của cặp $\\mathrm{Li^+/Li}$ ($E^\\circ = -3{,}04\\text{ V}$).' },
        { label: 'Cơ chế "ghế bập bênh" (Rocking-chair) bảo toàn cấu trúc điện cực', text: 'Ion $\\mathrm{Li^+}$ chỉ di chuyển qua lại xen kẽ giữa hai mạng tinh thể mà không phá hủy mạnh hình dạng điện cực như pin thông thường.' },
        { label: 'Màng ngăn bắt buộc phải nguyên vẹn', text: 'Nếu màng ngăn polymer bị thủng hoặc quá nhiệt làm chập hai bản cực, dung môi hữu cơ dễ cháy sẽ gây hiện tượng thoát nhiệt (thermal runaway).' },
        { label: 'Trọng lượng siêu nhẹ nhờ nguyên tử khối nhỏ nhất của Lithium', text: 'Lithium ($Z = 3$, $M = 6{,}94\\text{ g/mol}$) là kim loại nhẹ nhất bảng tuần hoàn, tối đa hóa năng lượng trên mỗi kilogam pin.' }
      ]
    },
    explanation: {
      title: 'Giải thích cơ chế xen kẽ ion Li⁺',
      points: [
        'Lithium có thế điện cực chuẩn thấp nhất ($E^\\circ(\\mathrm{Li^+/Li}) = -3{,}04\\text{ V}$) và nguyên tử khối nhỏ nhất trong các kim loại, giúp pin đạt điện áp cao và mật độ năng lượng vượt trội.',
        'Khi **phóng điện**, tại **Anode (cực âm — Graphite)**: $\\mathrm{LiC_6} \\longrightarrow \\mathrm{C_6} + \\mathrm{Li^+} + \\mathrm{e^-}$ (quá trình oxi hóa).',
        'Khi **phóng điện**, tại **Cathode (cực dương — oxide chuyển tiếp)**: $\\mathrm{CoO_2} + \\mathrm{Li^+} + \\mathrm{e^-} \\longrightarrow \\mathrm{LiCoO_2}$ (ion $\\mathrm{Co^{4+}}$ bị khử về $\\mathrm{Co^{3+}}$).',
        'Phương trình tổng cộng hai chiều: $\\mathrm{LiC_6} + \\mathrm{CoO_2} \\underset{\\text{Sạc}}{\\overset{\\text{Phóng}}{\\rightleftharpoons}} \\mathrm{C_6} + \\mathrm{LiCoO_2}$ ($E_{\\text{pin}} \\approx 3{,}7\\text{ V}$).',
        'Khi **sạc điện**, chiều chuyển động của cả ion $\\mathrm{Li^+}$ bên trong lẫn electron ở mạch ngoài đều đảo ngược để tích trữ lại hóa năng trong $\\mathrm{LiC_6}$.'
      ]
    },
    conclusion: {
      title: 'Ý nghĩa, Ưu điểm – Hạn chế và Kết luận',
      conclusions: [
        'Pin Lithium-ion là pin thứ cấp tiên tiến nhất hiện nay dựa trên sự di chuyển thuận nghịch của ion $\\mathrm{Li^+}$ giữa cực âm graphite và cực dương oxide kim loại chứa lithium.',
        'Nhờ nhẹ, gọn, điện áp cao và số chu kỳ sạc-xả lớn, pin Li-ion giữ vai trò trung tâm trong chuyển dịch sang thiết bị di động và giao thông xanh.'
      ],
      pros: [
        'Mật độ năng lượng rất cao, trọng lượng siêu nhẹ và kích thước nhỏ gọn — tính cơ động vượt trội.',
        'Điện áp cell lớn ($3{,}2 - 3{,}7\\text{ V}$), dòng xả ổn định.',
        'Tuổi thọ cao, số lần sạc – xả lớn (hàng trăm đến hàng nghìn chu kỳ), độ tự xả rất thấp khi không sử dụng và hầu như không bị hiệu ứng nhớ.'
      ],
      cons: [
        'Giá thành sản xuất cao hơn đáng kể so với ắc quy chì truyền thống.',
        'Nhạy cảm với nhiệt độ cao; tiềm ẩn nguy cơ phồng pin, cháy nổ nếu sạc sai quy cách, quá nhiệt, đoản mạch hoặc bị va đập/đâm thủng vỏ.',
        'Việc khai thác tài nguyên lithium/cobalt và thu gom, tái chế rác thải pin Li-ion hết hạn còn phức tạp, tốn kém.'
      ],
      significance: 'Pin Lithium-ion đã tạo nên xã hội không dây hiện đại và là trái tim của hệ thống lưu trữ năng lượng tái tạo (điện gió, điện mặt trời) cùng ô tô điện toàn cầu.',
      misconception: 'Bẫy hay ra thi: (1) Pin Lithium-ion KHÔNG dùng dung dịch nước làm chất điện li (vì $\\mathrm{Li}$ phản ứng mạnh với nước) mà dùng muối lithium trong dung môi hữu cơ khan. (2) Khi phóng điện, ion $\\mathrm{Li^+}$ đi từ cực âm (graphite) sang cực dương ($\\mathrm{LiCoO_2}$), cùng chiều đi tới cực dương của electron ở mạch ngoài.',
      showComparisonTable: true
    }
  },

  // ============================================================================
  // 5. PIN NHIÊN LIỆU HYDROGEN - OXYGEN (FUEL CELL)
  // ============================================================================
  {
    id: 'fuel-cell-h2o2',
    subject: 'chemistry',
    subjectLabel: 'Hóa học',
    grade: 'Hóa học 12 · Nguồn điện sạch tương lai',
    title: 'Pin nhiên liệu Hydrogen – Oxygen (H₂ – O₂)',
    shortDesc: 'Chuyển hóa trực tiếp hóa năng của phản ứng đốt cháy hydrogen thành điện năng với hiệu suất cao, hoạt động liên tục khi còn cấp khí và chỉ thải ra nước tinh khiết H₂O.',
    has3D: true,
    simBadge: 'Mô phỏng tương tác',
    simKind: 'electrochem-fuel-cell',
    history: {
      title: 'Bối cảnh lịch sử',
      summary: 'Ý tưởng pin nhiên liệu ra đời từ năm 1839 bởi nhà khoa học xứ Wales William Robert Grove khi ông đảo ngược thí nghiệm điện phân nước để phát điện. Bước ngoặt ứng dụng lớn nhất diễn ra thập niên 1960 khi NASA trang bị pin nhiên liệu $\\mathrm{H_2 - O_2}$ cho các tàu vũ trụ Gemini và Apollo — vừa phát điện vừa tạo nước tinh khiết cho phi hành gia uống.',
      milestones: [
        '1839 — William Robert Grove chế tạo "pin khí" (gas voltaic battery) đầu tiên từ hai điện cực platinum nhúng trong sulfuric acid với khí $\\mathrm{H_2}$ và $\\mathrm{O_2}$.',
        '1959 — Francis Thomas Bacon trình diễn tổ hợp pin nhiên liệu kiềm ($\\mathrm{KOH}$) công suất $5\\text{ kW}$, đặt nền tảng cho pin tàu vũ trụ Apollo của NASA.',
        'Thế kỉ XXI — Pin nhiên liệu màng trao đổi proton (PEMFC) được ứng dụng trên xe buýt, ô tô chạy khí hydrogen (FCEV), tàu hỏa và trạm phát điện không phát thải carbon.'
      ]
    },
    setup: {
      title: 'Cấu tạo pin nhiên liệu H₂ – O₂',
      intro: 'Khác với pin thường cất sẵn hóa chất bên trong vỏ kín, pin nhiên liệu hoạt động như một "nhà máy điện mini" nhận nhiên liệu liên tục từ bình chứa ngoài:',
      items: [
        { name: 'Cực âm (Anode xốp phủ xúc tác Pt)', detail: 'Tiếp nhận dòng khí nhiên liệu hydrogen ($\\mathrm{H_2}$) bơm vào liên tục; lớp xúc tác platinum giúp tách phân tử $\\mathrm{H_2}$ nhanh ở nhiệt độ thấp.' },
        { name: 'Cực dương (Cathode xốp phủ xúc tác Pt)', detail: 'Tiếp nhận dòng khí oxygen ($\\mathrm{O_2}$) hoặc không khí sạch; nơi diễn ra phản ứng khử $\\mathrm{O_2}$ tạo nước.' },
        { name: 'Chất điện li — Màng PEM acid hoặc kiềm KOH', detail: 'Ở pin PEMFC, màng polymer chỉ cho proton $\\mathrm{H^+}$ xuyên qua từ anode → cathode; ở pin kiềm (AFC), dung dịch $\\mathrm{KOH}$ dẫn ion $\\mathrm{OH^-}$ từ cathode → anode.' },
        { name: 'Bình cấp khí H₂ / O₂ và ống thoát nước H₂O', detail: 'Điều tiết tốc độ dòng khí giúp thay đổi linh hoạt công suất phát điện; sản phẩm phụ duy nhất thoát ra là nước tinh khiết.' }
      ]
    },
    procedure: {
      title: 'Tiến trình hoạt động của pin nhiên liệu',
      steps: [
        {
          step: 1,
          heading: 'Đo sức điện động chuẩn E° = 1,23 V (mạch ngoài mở)',
          detail: 'Mở van cấp khí $\\mathrm{H_2}$ và $\\mathrm{O_2}$ nhưng giữ công tắc mạch ngoài mở để đọc sức điện động chuẩn lý thuyết $E^\\circ_{\\text{pin}} = 1{,}23\\text{ V}$ ở $25^\\circ\\text{C}$.',
          actionLabel: 'Đo E° mạch hở (1,23 V)',
          presetPatch: { medium: 'acid', fuelFlow: 60, switchClosed: false }
        },
        {
          step: 2,
          heading: 'Đóng mạch tải ở chế độ màng PEM acid (dẫn proton H⁺)',
          detail: 'Đóng mạch tải ngoài: $\\mathrm{H_2}$ bị oxi hóa tạo $\\mathrm{H^+}$ xuyên màng sang cathode kết hợp $\\mathrm{O_2}$ và electron thành nước tinh khiết $\\mathrm{H_2O}$.',
          actionLabel: 'Chạy pin PEMFC (môi trường acid)',
          presetPatch: { medium: 'acid', fuelFlow: 70, switchClosed: true }
        },
        {
          step: 3,
          heading: 'Tăng lưu lượng khí nhiên liệu lên 100% để tăng dòng điện',
          detail: 'Mở rộng van cấp khí $\\mathrm{H_2/O_2}$: cường độ dòng điện và công suất phát điện tăng tỷ lệ thuận tức thì — ưu điểm điều khiển linh hoạt của pin nhiên liệu.',
          actionLabel: 'Tăng lưu lượng khí lên 100%',
          presetPatch: { medium: 'acid', fuelFlow: 100, switchClosed: true }
        },
        {
          step: 4,
          heading: 'Chuyển sang pin nhiên liệu môi trường kiềm KOH (AFC)',
          detail: 'Đổi chất điện li sang dung dịch $\\mathrm{KOH}$: lúc này ion $\\mathrm{OH^-}$ đi ngược từ cathode về anode, nhưng phương trình tổng cộng vẫn là $2\\mathrm{H_2} + \\mathrm{O_2} \\longrightarrow 2\\mathrm{H_2O}$ với $E^\\circ = 1{,}23\\text{ V}$!',
          actionLabel: 'Chuyển sang môi trường kiềm KOH',
          presetPatch: { medium: 'alkaline', fuelFlow: 75, switchClosed: true }
        }
      ]
    },
    observations: {
      title: 'Kết quả quan sát',
      items: [
        { label: 'Phát điện liên tục không bị cạn pin chừng nào còn cấp $\\mathrm{H_2}$ và $\\mathrm{O_2}$', text: 'Ngắt van khí ($0\\%$) thì pin ngừng phát điện ngay; mở lại van thì pin hoạt động trở lại lập tức.' },
        { label: 'Cường độ dòng điện thay đổi nhạy theo tốc độ bơm khí', text: 'Tăng lưu lượng khí $\\mathrm{H_2/O_2}$ làm dòng điện và công suất tải tăng tuyến tính mà không cần thay đổi cấu tạo cell.' },
        { label: 'Sản phẩm thải duy nhất là nước tinh khiết ($\\mathrm{H_2O}$)', text: 'Hoàn toàn không phát thải khí nhà kính $\\mathrm{CO_2}$, bụi mịn hay khí độc $\\mathrm{SO_2, NO_x}$.' },
        { label: 'Dù dùng môi trường acid hay kiềm, phản ứng tổng vẫn giống nhau', text: 'Cả PEMFC (dẫn $\\mathrm{H^+}$) lẫn AFC (dẫn $\\mathrm{OH^-}$) đều quy về $2\\mathrm{H_2} + \\mathrm{O_2} \\to 2\\mathrm{H_2O}$ với cùng $E^\\circ = 1{,}23\\text{ V}$.' }
      ]
    },
    explanation: {
      title: 'Giải thích cơ chế pin nhiên liệu H₂ – O₂',
      points: [
        'Pin nhiên liệu chuyển hóa **trực tiếp** biến thiên năng lượng của phản ứng oxi hóa $\\mathrm{H_2}$ thành điện năng mà không qua giai đoạn đốt cháy tạo nhiệt như động cơ nhiệt, nên hiệu suất năng lượng cao hơn hẳn.',
        '**Trong môi trường acid (PEMFC)**: Anode (−): $2\\mathrm{H_2} \\longrightarrow 4\\mathrm{H^+} + 4\\mathrm{e^-}$; Cathode (+): $\\mathrm{O_2} + 4\\mathrm{H^+} + 4\\mathrm{e^-} \\longrightarrow 2\\mathrm{H_2O}$.',
        '**Trong môi trường kiềm ($\\mathrm{KOH}$ — AFC)**: Anode (−): $2\\mathrm{H_2} + 4\\mathrm{OH^-} \\longrightarrow 4\\mathrm{H_2O} + 4\\mathrm{e^-}$; Cathode (+): $\\mathrm{O_2} + 2\\mathrm{H_2O} + 4\\mathrm{e^-} \\longrightarrow 4\\mathrm{OH^-}$.',
        'Cộng hai bán phản ứng trong cả hai môi trường đều thu được phương trình tổng cộng: $2\\mathrm{H_2}(g) + \\mathrm{O_2}(g) \\longrightarrow 2\\mathrm{H_2O}(l)$ với sức điện động chuẩn $E^\\circ_{\\text{pin}} = 1{,}23\\text{ V}$ ở $25^\\circ\\text{C}$.',
        'Trong thực tế xe điện hydrogen, hàng trăm cell đơn được ghép nối tiếp thành khối (fuel cell stack) để đạt điện áp hàng trăm volt.'
      ]
    },
    conclusion: {
      title: 'Ý nghĩa, Ưu điểm – Hạn chế và Kết luận',
      conclusions: [
        'Pin nhiên liệu là nguồn điện hóa học sạch chuyển hóa trực tiếp hóa năng của nhiên liệu ($\\mathrm{H_2}$, $\\mathrm{CH_4}$, $\\mathrm{CH_3OH}$…) và chất oxi hóa ($\\mathrm{O_2}$) cấp liên tục từ bên ngoài thành điện năng.',
        'Pin nhiên liệu $\\mathrm{H_2 - O_2}$ có sức điện động chuẩn $1{,}23\\text{ V}$ và chỉ sinh ra sản phẩm phụ là nước tinh khiết.'
      ],
      pros: [
        'Hiệu suất chuyển đổi năng lượng rất cao so với động cơ đốt trong truyền thống.',
        'Cực kỳ thân thiện với môi trường: pin nhiên liệu hydrogen – oxygen chỉ thải ra nước ($\\mathrm{H_2O}$), không phát thải $\\mathrm{CO_2}$ hay khí độc hại.',
        'Hoạt động liên tục, ổn định miễn là còn cấp nhiên liệu (chỉ cần nạp khí trong vài phút thay vì chờ sạc lâu), dễ dàng điều chỉnh cường độ dòng điện bằng tốc độ cấp nhiên liệu.'
      ],
      cons: [
        'Cấu tạo phức tạp (cần điện cực xốp phủ chất xúc tác đắt tiền như platinum $\\mathrm{Pt}$, màng trao đổi proton PEM chuyên dụng).',
        'Giá thành chế tạo rất cao nên khó phổ cập đại trà nhanh như pin Li-ion.',
        'Công nghệ sản xuất hydrogen xanh, lưu trữ ở áp suất cao/nhiệt độ thấp và mạng lưới trạm nạp nhiên liệu $\\mathrm{H_2}$ an toàn còn gặp nhiều thách thức về hạ tầng và chi phí.'
      ],
      significance: 'Pin nhiên liệu hydrogen là giải pháp chiến lược cho vận tải hạng nặng (xe tải, tàu thủy, máy bay, tàu vũ trụ) và phát điện không phát thải carbon trong thế kỉ XXI.',
      misconception: 'Bẫy hay ra thi: (1) Pin nhiên liệu KHÔNG đốt cháy trực tiếp $\\mathrm{H_2}$ bằng ngọn lửa (không biến thành nhiệt năng rồi cơ năng) mà thực hiện phản ứng oxi hóa – khử gián tiếp qua hai điện cực để sinh trực tiếp điện năng. (2) Khí $\\mathrm{H_2}$ luôn cấp vào **anode (cực âm)** (bị oxi hóa), còn khí $\\mathrm{O_2}$ luôn cấp vào **cathode (cực dương)** (bị khử). (3) Đừng nhầm pin nhiên liệu (hóa năng → điện năng) với pin mặt trời (quang năng → điện năng)!',
      showComparisonTable: true
    }
  }
];

// Pure GDPT 2018 / IUPAC Electrochemical Cell & Battery Simulation Engine
// Supports 5 interactive models: Galvani cell, Lemon battery, Lead-acid accumulator, Lithium-ion battery, H2-O2 Fuel cell.
// 0 DOM dependencies — shared between /experiments UI and Node verification suite.

export const ELECTROCHEM_METALS = Object.freeze({
  Mg: { symbol: 'Mg', name: 'Magnesium', ion: 'Mg^{2+}', n: 2, e0: -2.37, color: '#cbd5e1', solColor: 'rgba(226,232,240,0.38)', saltFormula: 'MgSO_4' },
  Al: { symbol: 'Al', name: 'Aluminium', ion: 'Al^{3+}', n: 3, e0: -1.66, color: '#e2e8f0', solColor: 'rgba(226,232,240,0.34)', saltFormula: 'Al_2(SO_4)_3' },
  Zn: { symbol: 'Zn', name: 'Zinc', ion: 'Zn^{2+}', n: 2, e0: -0.76, color: '#94a3b8', solColor: 'rgba(203,213,225,0.40)', saltFormula: 'ZnSO_4' },
  Fe: { symbol: 'Fe', name: 'Iron', ion: 'Fe^{2+}', n: 2, e0: -0.44, color: '#64748b', solColor: 'rgba(134,239,172,0.42)', saltFormula: 'FeSO_4' },
  Ni: { symbol: 'Ni', name: 'Nickel', ion: 'Ni^{2+}', n: 2, e0: -0.26, color: '#a8a29e', solColor: 'rgba(74,222,128,0.36)', saltFormula: 'NiSO_4' },
  Pb: { symbol: 'Pb', name: 'Lead', ion: 'Pb^{2+}', n: 2, e0: -0.13, color: '#475569', solColor: 'rgba(203,213,225,0.36)', saltFormula: 'Pb(NO_3)_2' },
  Cu: { symbol: 'Cu', name: 'Copper', ion: 'Cu^{2+}', n: 2, e0: +0.34, color: '#d97706', solColor: 'rgba(56,189,248,0.48)', saltFormula: 'CuSO_4' },
  Ag: { symbol: 'Ag', name: 'Silver', ion: 'Ag^{+}', n: 1, e0: +0.80, color: '#f1f5f9', solColor: 'rgba(226,232,240,0.32)', saltFormula: 'AgNO_3' }
});

export const LEMON_PAIRS = Object.freeze({
  'Zn-Cu': { id: 'Zn-Cu', label: 'Zinc (Zn) – Copper (Cu)', anode: 'Zn', cathode: 'Cu', emfPerLemon: 0.92, internalOhm: 420 },
  'Mg-Cu': { id: 'Mg-Cu', label: 'Magnesium (Mg) – Copper (Cu)', anode: 'Mg', cathode: 'Cu', emfPerLemon: 1.56, internalOhm: 380 },
  'Fe-Cu': { id: 'Fe-Cu', label: 'Iron (Fe) – Copper (Cu)', anode: 'Fe', cathode: 'Cu', emfPerLemon: 0.48, internalOhm: 460 },
  'Zn-Fe': { id: 'Zn-Fe', label: 'Zinc (Zn) – Iron (Fe)', anode: 'Zn', cathode: 'Fe', emfPerLemon: 0.32, internalOhm: 480 }
});

export const LIION_CATHODES = Object.freeze({
  LCO: {
    id: 'LCO',
    label: 'LiCoO₂ (Điện thoại, laptop — 3,7 V)',
    formula: 'LiCoO_2',
    delithiated: 'CoO_2',
    nominalV: 3.70,
    minV: 3.20,
    maxV: 4.20,
    energyDensity: '200 – 250 Wh/kg',
    safetyNote: 'Mật độ năng lượng cao, nhạy nhiệt hơn LFP.'
  },
  LFP: {
    id: 'LFP',
    label: 'LiFePO₄ / LFP (Xe điện — 3,25 V)',
    formula: 'LiFePO_4',
    delithiated: 'FePO_4',
    nominalV: 3.25,
    minV: 2.85,
    maxV: 3.60,
    energyDensity: '150 – 190 Wh/kg',
    safetyNote: 'Độ bền chu kỳ rất cao, ổn định nhiệt tốt, ít nguy cơ cháy nổ.'
  }
});

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function lcm(a, b) {
  return Math.abs((a * b) / gcd(a, b));
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function round(v, d = 2) {
  const f = 10 ** d;
  return Math.round(v * f) / f;
}

/**
 * 1) Galvani Cell (Zn-Cu default, extensible to any metal pair from ELECTROCHEM_METALS)
 */
export function computeGalvaniCell({
  leftMetal = 'Zn',
  rightMetal = 'Cu',
  saltBridge = true,
  switchClosed = true,
  concLeft = 1.0,
  concRight = 1.0,
  tempC = 25
} = {}) {
  const mL = ELECTROCHEM_METALS[leftMetal] || ELECTROCHEM_METALS.Zn;
  const mR = ELECTROCHEM_METALS[rightMetal] || ELECTROCHEM_METALS.Cu;
  const cL = clamp(Number(concLeft) || 1.0, 0.01, 2.0);
  const cR = clamp(Number(concRight) || 1.0, 0.01, 2.0);
  const tK = clamp(Number(tempC) || 25, 5, 80) + 273.15;

  if (mL.symbol === mR.symbol) {
    return {
      kind: 'galvani',
      sameMetal: true,
      leftMetal: mL,
      rightMetal: mR,
      anodeSide: 'none',
      cathodeSide: 'none',
      standardEmf: 0,
      cellVoltage: 0,
      currentMa: 0,
      electronDirection: 0,
      saltBridge: Boolean(saltBridge),
      switchClosed: Boolean(switchClosed),
      anodeLatex: `\\text{Hai điện cực giống nhau (${mL.symbol}) nên không chênh lệch thế điện cực}`,
      cathodeLatex: `E^{\\circ}(\\mathrm{${mL.ion}}/${mL.symbol}) = ${mL.e0 >= 0 ? '+' : ''}${mL.e0.toFixed(2)}\\text{ V}`,
      overallLatex: `E^{\\circ}_{\\text{pin}} = 0{,}00\\text{ V}`,
      statusText: 'Hai điện cực cùng bản chất kim loại — không phát sinh dòng điện.'
    };
  }

  const leftIsAnode = mL.e0 < mR.e0;
  const anode = leftIsAnode ? mL : mR;
  const cathode = leftIsAnode ? mR : mL;
  const cAnode = leftIsAnode ? cL : cR;
  const cCathode = leftIsAnode ? cR : cL;

  const standardEmf = round(cathode.e0 - anode.e0, 2);
  const nElec = lcm(anode.n, cathode.n);
  const aCoeff = nElec / anode.n;
  const cCoeff = nElec / cathode.n;

  // Nernst equation: E = E° - (RT / nF) * ln(Q)
  const R = 8.314462618;
  const F = 96485.33212;
  const Q = (cAnode ** aCoeff) / (cCathode ** cCoeff);
  const nernstV = Math.max(0, standardEmf - ((R * tK) / (nElec * F)) * Math.log(Q));

  const openCircuitV = saltBridge ? round(nernstV, 2) : 0;
  const activeFlow = Boolean(saltBridge && switchClosed && openCircuitV > 0.01);
  // Simulate modest external load resistance (~10 ohm)
  const currentMa = activeFlow ? round((openCircuitV / 12) * 1000, 1) : 0;
  const electronDirection = activeFlow ? (leftIsAnode ? 1 : -1) : 0; // +1: left -> right, -1: right -> left

  const fmtC = (k) => (k > 1 ? String(k) : '');
  const anodeLatex = `\\mathrm{${anode.symbol}}(s) \\longrightarrow \\mathrm{${anode.ion}}(aq) + ${anode.n}\\mathrm{e^-}`;
  const cathodeLatex = `\\mathrm{${cathode.ion}}(aq) + ${cathode.n}\\mathrm{e^-} \\longrightarrow \\mathrm{${cathode.symbol}}(s)`;
  const overallLatex = `${fmtC(aCoeff)}\\mathrm{${anode.symbol}}(s) + ${fmtC(cCoeff)}\\mathrm{${cathode.ion}}(aq) \\longrightarrow ${fmtC(aCoeff)}\\mathrm{${anode.ion}}(aq) + ${fmtC(cCoeff)}\\mathrm{${cathode.symbol}}(s)`;

  let statusText = '';
  if (!saltBridge) {
    statusText = 'Đã rút cầu muối KCl — mạch ion bị hở, dung dịch mất trung hòa điện nên kim vôn kế về 0 V và không có dòng điện.';
  } else if (!switchClosed) {
    statusText = `Khóa K đang mở: vôn kế đo sức điện động mạch hở E = ${openCircuitV.toFixed(2)} V (chưa có dòng electron qua tải).`;
  } else {
    statusText = `Pin hoạt động: e⁻ chạy từ cực âm ${anode.symbol} (anode) sang cực dương ${cathode.symbol} (cathode); thanh ${anode.symbol} mòn dần, thanh ${cathode.symbol} bám thêm kim loại.`;
  }

  return {
    kind: 'galvani',
    sameMetal: false,
    leftMetal: mL,
    rightMetal: mR,
    anode,
    cathode,
    anodeSide: leftIsAnode ? 'left' : 'right',
    cathodeSide: leftIsAnode ? 'right' : 'left',
    standardEmf,
    cellVoltage: openCircuitV,
    currentMa,
    electronDirection,
    saltBridge: Boolean(saltBridge),
    switchClosed: Boolean(switchClosed),
    concLeft: cL,
    concRight: cR,
    tempC: Math.round(tK - 273.15),
    anodeLatex,
    cathodeLatex,
    overallLatex,
    statusText
  };
}

/**
 * 2) Lemon Battery (Simple Electrochemical Cell in Series)
 */
export function computeLemonCell({
  pairId = 'Zn-Cu',
  lemonCount = 3,
  switchClosed = true
} = {}) {
  const pair = LEMON_PAIRS[pairId] || LEMON_PAIRS['Zn-Cu'];
  const count = clamp(Math.round(Number(lemonCount) || 1), 1, 4);
  const totalOpenV = round(pair.emfPerLemon * count, 2);
  const totalInternalR = pair.internalOhm * count;
  const ledThresholdV = 1.75; // Typical red LED forward voltage

  const active = Boolean(switchClosed);
  // Load current through LED (~1.75V drop + 220 ohm series resistance) or voltmeter load
  const ledLit = active && totalOpenV >= ledThresholdV;
  const currentMa = active
    ? (ledLit
      ? round(((totalOpenV - 1.55) / (totalInternalR + 220)) * 1000, 2)
      : round((totalOpenV / (totalInternalR + 2000)) * 1000, 2))
    : 0;
  const ledBrightness = ledLit ? clamp((totalOpenV - ledThresholdV) / 1.4 + 0.32, 0.25, 1) : 0;

  const anodeMeta = ELECTROCHEM_METALS[pair.anode];
  const cathodeMeta = ELECTROCHEM_METALS[pair.cathode];

  let statusText = '';
  if (!active) {
    statusText = `Mạch hở: ${count} quả chanh mắc nối tiếp cho hiệu điện thế ${totalOpenV.toFixed(2)} V.`;
  } else if (ledLit) {
    statusText = `Đèn LED phát sáng! ${count} quả chanh nối tiếp đạt ${totalOpenV.toFixed(2)} V (vượt ngưỡng ~1,75 V), dòng nhỏ I ≈ ${currentMa} mA do điện trở trong lớn.`;
  } else {
    statusText = `Hiệu điện thế ${totalOpenV.toFixed(2)} V chưa đủ ngưỡng ~1,75 V để thắp sáng LED đỏ — hãy mắc nối tiếp thêm quả chanh hoặc chọn cặp Mg–Cu!`;
  }

  return {
    kind: 'lemon',
    pair,
    anode: anodeMeta,
    cathode: cathodeMeta,
    lemonCount: count,
    switchClosed: active,
    cellVoltage: totalOpenV,
    currentMa,
    ledLit,
    ledBrightness: round(ledBrightness, 2),
    electronDirection: active ? 1 : 0,
    anodeLatex: `\\mathrm{${anodeMeta.symbol}}(s) \\longrightarrow \\mathrm{${anodeMeta.ion}}(aq) + ${anodeMeta.n}\\mathrm{e^-}`,
    cathodeLatex: `2\\mathrm{H^+}(\\text{citric acid}) + 2\\mathrm{e^-} \\longrightarrow \\mathrm{H_2}(g)\\uparrow`,
    overallLatex: `\\mathrm{${anodeMeta.symbol}}(s) + 2\\mathrm{H^+}(aq) \\longrightarrow \\mathrm{${anodeMeta.ion}}(aq) + \\mathrm{H_2}(g)\\uparrow`,
    statusText
  };
}

/**
 * 3) Lead-Acid Accumulator (Pb - PbO2 - H2SO4)
 */
export function computeLeadAcidCell({
  mode = 'discharge', // 'discharge' | 'charge' | 'idle'
  cellCount = 6,      // 1 (2V) or 6 (12V car battery)
  soc = 75            // 0..100 %
} = {}) {
  const safeMode = mode === 'charge' || mode === 'idle' ? mode : 'discharge';
  const cells = cellCount === 1 ? 1 : 6;
  const pct = clamp(Number(soc) || 0, 0, 100);

  // Single cell EMF varies with H2SO4 concentration (~1.92 V empty to ~2.12 V full)
  const perCellBase = 1.92 + (pct / 100) * 0.20;
  const perCellV = safeMode === 'charge' ? perCellBase + 0.28 : perCellBase;
  const cellVoltage = round(perCellV * cells, 2);

  // H2SO4 density ~1.12 g/cm³ (discharged) to ~1.28 g/cm³ (charged)
  const acidDensity = round(1.12 + (pct / 100) * 0.16, 2);
  const pbso4Layer = round((100 - pct) / 100, 2); // 0 = clean plates, 1 = heavy PbSO4 coating

  let electronDirection = 0;
  let currentA = 0;
  if (safeMode === 'discharge' && pct > 0) {
    electronDirection = 1; // Pb (-) -> PbO2 (+)
    currentA = round(4.5 + (pct / 100) * 8.5, 1);
  } else if (safeMode === 'charge' && pct < 100) {
    electronDirection = -1; // DC charger pushes e- back into Pb (-)
    currentA = round(3.0 + ((100 - pct) / 100) * 4.0, 1);
  }

  const isCharging = safeMode === 'charge';
  const anodeLatex = isCharging
    ? `\\text{Cực dương (Anode khi sạc): } \\mathrm{PbSO_4} + 2\\mathrm{H_2O} \\longrightarrow \\mathrm{PbO_2} + \\mathrm{SO_4^{2-}} + 4\\mathrm{H^+} + 2\\mathrm{e^-}`
    : `\\text{Cực âm (Anode khi phóng): } \\mathrm{Pb} + \\mathrm{SO_4^{2-}} \\longrightarrow \\mathrm{PbSO_4} + 2\\mathrm{e^-}`;
  const cathodeLatex = isCharging
    ? `\\text{Cực âm (Cathode khi sạc): } \\mathrm{PbSO_4} + 2\\mathrm{e^-} \\longrightarrow \\mathrm{Pb} + \\mathrm{SO_4^{2-}}`
    : `\\text{Cực dương (Cathode khi phóng): } \\mathrm{PbO_2} + \\mathrm{SO_4^{2-}} + 4\\mathrm{H^+} + 2\\mathrm{e^-} \\longrightarrow \\mathrm{PbSO_4} + 2\\mathrm{H_2O}`;
  const overallLatex = `\\mathrm{Pb}(s) + \\mathrm{PbO_2}(s) + 2\\mathrm{H_2SO_4}(aq) \\underset{\\text{Sạc}}{\\overset{\\text{Phóng}}{\\rightleftharpoons}} 2\\mathrm{PbSO_4}(s) + 2\\mathrm{H_2O}(l)`;

  let statusText = '';
  if (safeMode === 'idle') {
    statusText = `Ắc quy nghỉ (${cells} ngăn, ${Math.round(pct)}%): khối lượng riêng dung dịch H₂SO₄ là ${acidDensity} g/cm³.`;
  } else if (safeMode === 'discharge') {
    statusText = pct <= 0
      ? 'Ắc quy đã cạn điện (PbSO₄ phủ kín hai bản cực, nồng độ H₂SO₄ giảm mạnh) — hãy chuyển sang chế độ Nạp sạc!'
      : `Đang phóng điện (${cells} ngăn → ${cellVoltage} V): tiêu thụ H₂SO₄ và tạo lớp PbSO₄ bám lên cả hai bản cực.`;
  } else {
    statusText = pct >= 100
      ? 'Ắc quy đã nạp đầy 100%! Hai bản cực tái tạo sạch Pb và PbO₂, dung dịch H₂SO₄ đạt nồng độ chuẩn.'
      : `Đang nạp điện bằng nguồn DC một chiều: phản ứng đảo ngược, tái tạo Pb, PbO₂ và phục hồi nồng độ H₂SO₄.`;
  }

  return {
    kind: 'lead-acid',
    mode: safeMode,
    cellCount: cells,
    soc: pct,
    cellVoltage,
    currentA,
    acidDensity,
    pbso4Layer,
    electronDirection,
    anodeLatex,
    cathodeLatex,
    overallLatex,
    statusText
  };
}

/**
 * 4) Lithium-ion Battery (Graphite LiC6 <-> LiCoO2 / LiFePO4)
 */
export function computeLithiumIonCell({
  cathodeId = 'LCO',
  mode = 'discharge', // 'discharge' | 'charge' | 'idle'
  soc = 70
} = {}) {
  const cathode = LIION_CATHODES[cathodeId] || LIION_CATHODES.LCO;
  const safeMode = mode === 'charge' || mode === 'idle' ? mode : 'discharge';
  const pct = clamp(Number(soc) || 0, 0, 100);

  const cellVoltage = round(cathode.minV + (pct / 100) * (cathode.maxV - cathode.minV), 2);
  let electronDirection = 0;
  let liIonDirection = 0; // +1: graphite -> cathode (discharge), -1: cathode -> graphite (charge)
  let currentMa = 0;

  if (safeMode === 'discharge' && pct > 0) {
    electronDirection = 1;
    liIonDirection = 1;
    currentMa = round(850 + (pct / 100) * 650, 0);
  } else if (safeMode === 'charge' && pct < 100) {
    electronDirection = -1;
    liIonDirection = -1;
    currentMa = round(1000 + ((100 - pct) / 100) * 800, 0);
  }

  const isCharging = safeMode === 'charge';
  const anodeLatex = isCharging
    ? `\\text{Cực dương (Anode khi sạc): } \\mathrm{${cathode.formula}} \\longrightarrow \\mathrm{${cathode.delithiated}} + \\mathrm{Li^+} + \\mathrm{e^-}`
    : `\\text{Cực âm Graphite (Anode khi phóng): } \\mathrm{LiC_6} \\longrightarrow \\mathrm{C_6} + \\mathrm{Li^+} + \\mathrm{e^-}`;
  const cathodeLatex = isCharging
    ? `\\text{Cực âm Graphite (Cathode khi sạc): } \\mathrm{C_6} + \\mathrm{Li^+} + \\mathrm{e^-} \\longrightarrow \\mathrm{LiC_6}`
    : `\\text{Cực dương (Cathode khi phóng): } \\mathrm{${cathode.delithiated}} + \\mathrm{Li^+} + \\mathrm{e^-} \\longrightarrow \\mathrm{${cathode.formula}}`;
  const overallLatex = `\\mathrm{LiC_6} + \\mathrm{${cathode.delithiated}} \\underset{\\text{Sạc}}{\\overset{\\text{Phóng}}{\\rightleftharpoons}} \\mathrm{C_6} + \\mathrm{${cathode.formula}}`;

  let statusText = '';
  if (safeMode === 'idle') {
    statusText = `Pin Li-ion (${cathode.id}) đang nghỉ ở ${Math.round(pct)}% (${cellVoltage} V) — tốc độ tự xả rất thấp.`;
  } else if (safeMode === 'discharge') {
    statusText = pct <= 0
      ? 'Pin Li-ion đã xả cạn (ion Li⁺ đã xen kẽ hết sang cực dương) — hãy bật chế độ Sạc điện!'
      : `Đang phóng điện (${cellVoltage} V): ion Li⁺ thoát khỏi lớp graphite đi qua màng ngăn sang cực dương ${cathode.id}, e⁻ chạy qua mạch ngoài cấp điện.`;
  } else {
    statusText = pct >= 100
      ? 'Pin Li-ion đã sạc đầy 100% — mạch quản lý BMS tự ngắt để tránh quá áp và mất an toàn nhiệt.'
      : `Đang sạc điện: nguồn ngoài đẩy e⁻ và kéo ion Li⁺ từ cực dương ${cathode.id} quay trở lại xen kẽ vào lớp graphite.`;
  }

  return {
    kind: 'li-ion',
    cathode,
    mode: safeMode,
    soc: pct,
    cellVoltage,
    currentMa,
    electronDirection,
    liIonDirection,
    anodeLatex,
    cathodeLatex,
    overallLatex,
    statusText
  };
}

/**
 * 5) Hydrogen - Oxygen Fuel Cell (PEMFC acid vs AFC alkaline)
 */
export function computeFuelCell({
  medium = 'acid', // 'acid' (PEMFC H+) | 'alkaline' (AFC KOH OH-)
  fuelFlow = 65,   // 0..100 %
  switchClosed = true
} = {}) {
  const safeMedium = medium === 'alkaline' ? 'alkaline' : 'acid';
  const flow = clamp(Number(fuelFlow) || 0, 0, 100);
  const active = Boolean(switchClosed && flow > 0);

  // Theoretical E° = 1.23 V at 25°C; practical loaded voltage ~0.85–1.18 V
  const cellVoltage = flow > 0 ? round(active ? 0.92 + (flow / 100) * 0.24 : 1.23, 2) : 0;
  const currentA = active ? round((flow / 100) * 18.0, 1) : 0;
  const powerW = round(cellVoltage * currentA, 1);
  const waterMlPerMin = active ? round((flow / 100) * 6.4, 1) : 0;

  const isAcid = safeMedium === 'acid';
  const anodeLatex = isAcid
    ? `\\text{Anode (−, PEM acid): } 2\\mathrm{H_2}(g) \\longrightarrow 4\\mathrm{H^+}(aq) + 4\\mathrm{e^-}`
    : `\\text{Anode (−, kiềm KOH): } 2\\mathrm{H_2}(g) + 4\\mathrm{OH^-}(aq) \\longrightarrow 4\\mathrm{H_2O}(l) + 4\\mathrm{e^-}`;
  const cathodeLatex = isAcid
    ? `\\text{Cathode (+, PEM acid): } \\mathrm{O_2}(g) + 4\\mathrm{H^+}(aq) + 4\\mathrm{e^-} \\longrightarrow 2\\mathrm{H_2O}(l)`
    : `\\text{Cathode (+, kiềm KOH): } \\mathrm{O_2}(g) + 2\\mathrm{H_2O}(l) + 4\\mathrm{e^-} \\longrightarrow 4\\mathrm{OH^-}(aq)`;
  const overallLatex = `2\\mathrm{H_2}(g) + \\mathrm{O_2}(g) \\longrightarrow 2\\mathrm{H_2O}(l) \\quad (E^{\\circ}_{\\text{pin}} = 1{,}23\\text{ V})`;

  let statusText = '';
  if (flow <= 0) {
    statusText = 'Van cấp khí H₂ và O₂ đang đóng (0%) — không có nhiên liệu vào nên pin ngừng phát điện.';
  } else if (!switchClosed) {
    statusText = 'Khóa mạch ngoài đang mở: vôn kế đo sức điện động chuẩn E° = 1,23 V.';
  } else {
    statusText = isAcid
      ? `Pin PEMFC đang phát ${powerW} W (I = ${currentA} A): proton H⁺ xuyên màng từ anode sang cathode kết hợp O₂ tạo nước tinh khiết H₂O.`
      : `Pin kiềm AFC (KOH) đang phát ${powerW} W (I = ${currentA} A): ion OH⁻ di chuyển từ cathode về anode, sản phẩm duy nhất là nước tinh khiết H₂O.`;
  }

  return {
    kind: 'fuel-cell',
    medium: safeMedium,
    fuelFlow: flow,
    switchClosed: Boolean(switchClosed),
    cellVoltage,
    currentA,
    powerW,
    waterMlPerMin,
    electronDirection: active ? 1 : 0,
    ionCarrier: isAcid ? 'H⁺' : 'OH⁻',
    ionDirection: active ? (isAcid ? 1 : -1) : 0,
    anodeLatex,
    cathodeLatex,
    overallLatex,
    statusText
  };
}

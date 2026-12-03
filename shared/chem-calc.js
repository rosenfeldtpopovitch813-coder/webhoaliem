// Pure GDPT 2018 / IUPAC Chemistry Calculator, Exact Rational Equation Balancer & Chemical Feasibility Engine
// 0 DOM dependencies — shared by Handbook UI and Node regression suite.

import { ELEMENT_RECORDS } from './chem-data.js';

export const STANDARD_MOLAR_VOLUME_DKC = 24.79; // L/mol at 25°C, 1 bar (GDPT 2018 standard condition — đkc)

// Rounded atomic masses commonly taught in Vietnamese GDPT 2018 curriculum
const SCHOOL_ATOMIC_MASSES = Object.freeze({
  H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20,
  Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, Ar: 40,
  K: 39, Ca: 40, Ti: 48, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 59,
  Cu: 64, Zn: 65, Br: 80, Rb: 85.5, Sr: 88, Ag: 108, Cd: 112, Sn: 119,
  I: 127, Cs: 133, Ba: 137, Pt: 195, Au: 197, Hg: 201, Pb: 207
});

const ELEMENT_BY_SYMBOL = new Map(
  ELEMENT_RECORDS.map((el) => [
    el.symbol,
    {
      z: el.z,
      symbol: el.symbol,
      iupacName: el.name,
      iupacMass: el.mass,
      schoolMass: SCHOOL_ATOMIC_MASSES[el.symbol] ?? Math.round(el.mass)
    }
  ])
);

// Standard electrode potentials E°(M^{n+}/M) in Volts (GDPT 2018 Chemistry 12 Electrochemical Series)
const METAL_POTENTIALS = Object.freeze({
  Li: -3.04, K: -2.93, Ba: -2.91, Ca: -2.87, Na: -2.71,
  Mg: -2.37, Al: -1.66, Mn: -1.18, Zn: -0.76, Cr: -0.74,
  Fe: -0.44, Cd: -0.40, Co: -0.28, Ni: -0.26, Sn: -0.14, Pb: -0.13,
  H: 0.00,
  Cu: +0.34, Ag: +0.80, Hg: +0.85, Pt: +1.18, Au: +1.50
});

const ALKALI_AND_ALKALINE_EARTH = new Set(['Li', 'Na', 'K', 'Rb', 'Cs', 'Ca', 'Sr', 'Ba']);
const PASSIVATED_METALS = new Set(['Al', 'Fe', 'Cr']);
const HALOGEN_RANK = Object.freeze({ F2: 4, Cl2: 3, Br2: 2, I2: 1 });
const HALOGEN_ANION_RANK = Object.freeze({ F: 4, Cl: 3, Br: 2, I: 1 });

const NON_OXIDIZING_ACIDS = Object.freeze({
  HCl: { name: 'hydrochloric acid (HCl)', anion: 'Cl', strong: true },
  HBr: { name: 'hydrobromic acid (HBr)', anion: 'Br', strong: true },
  HI: { name: 'hydroiodic acid (HI)', anion: 'I', strong: true },
  H3PO4: { name: 'phosphoric acid (H₃PO₄)', anion: 'PO4', strong: false },
  CH3COOH: { name: 'acetic acid (CH₃COOH)', anion: 'CH3COO', strong: false },
  HCOOH: { name: 'formic acid (HCOOH)', anion: 'HCOO', strong: false },
  H2CO3: { name: 'carbonic acid (H₂CO₃)', anion: 'CO3', strong: false },
  H2SO3: { name: 'sulfurous acid (H₂SO₃)', anion: 'SO3', strong: false },
  H2S: { name: 'hydrosulfuric acid (H₂S)', anion: 'S', strong: false }
});

const STRONG_ACIDS = new Set(['HCl', 'HBr', 'HI', 'HNO3', 'H2SO4', 'HClO4', 'HClO3']);
const WEAK_ACIDS = new Set(['HF', 'H2S', 'H2CO3', 'H2SO3', 'H3PO4', 'CH3COOH', 'HCOOH', 'HClO', 'HNO2']);
const GAS_PRODUCTS = new Set(['H2', 'O2', 'N2', 'Cl2', 'CO2', 'SO2', 'H2S', 'NH3', 'NO', 'NO2', 'N2O', 'CO', 'CH4', 'C2H4', 'C2H2', 'HCl']);
const INSOLUBLE_SULFIDES_IN_DILUTE_ACID = new Set(['CuS', 'Ag2S', 'PbS', 'HgS']);

const COMMON_COMPOUND_NAMES = Object.freeze({
  H2O: 'water (H₂O)',
  H2: 'hydrogen (H₂)',
  O2: 'oxygen (O₂)',
  N2: 'nitrogen (N₂)',
  Cl2: 'chlorine (Cl₂)',
  Br2: 'bromine (Br₂)',
  I2: 'iodine (I₂)',
  F2: 'fluorine (F₂)',
  CO2: 'carbon dioxide (CO₂)',
  SO2: 'sulfur dioxide (SO₂)',
  H2S: 'hydrogen sulfide (H₂S)',
  NH3: 'ammonia (NH₃)',
  HCl: 'hydrochloric acid (HCl)',
  H2SO4: 'sulfuric acid (H₂SO₄)',
  HNO3: 'nitric acid (HNO₃)',
  H3PO4: 'phosphoric acid (H₃PO₄)',
  CH3COOH: 'acetic acid (CH₃COOH)',
  NaOH: 'sodium hydroxide (NaOH)',
  KOH: 'potassium hydroxide (KOH)',
  'Ca(OH)2': 'calcium hydroxide (Ca(OH)₂)',
  'Ba(OH)2': 'barium hydroxide (Ba(OH)₂)',
  'Cu(OH)2': 'copper(II) hydroxide (Cu(OH)₂)',
  'Fe(OH)2': 'iron(II) hydroxide (Fe(OH)₂)',
  'Fe(OH)3': 'iron(III) hydroxide (Fe(OH)₃)',
  'Al(OH)3': 'aluminium hydroxide (Al(OH)₃)',
  NaCl: 'sodium chloride (NaCl)',
  KCl: 'potassium chloride (KCl)',
  AgCl: 'silver chloride (AgCl)',
  BaSO4: 'barium sulfate (BaSO₄)',
  CaCO3: 'calcium carbonate (CaCO₃)',
  BaCO3: 'barium carbonate (BaCO₃)',
  CuSO4: 'copper(II) sulfate (CuSO₄)',
  FeSO4: 'iron(II) sulfate (FeSO₄)',
  FeCl2: 'iron(II) chloride (FeCl₂)',
  FeCl3: 'iron(III) chloride (FeCl₃)',
  CuCl2: 'copper(II) chloride (CuCl₂)',
  CuS: 'copper(II) sulfide (CuS)',
  Ag2S: 'silver sulfide (Ag₂S)',
  PbS: 'lead(II) sulfide (PbS)',
  HgS: 'mercury(II) sulfide (HgS)',
  AgNO3: 'silver nitrate (AgNO₃)',
  KNO3: 'potassium nitrate (KNO₃)',
  NaNO3: 'sodium nitrate (NaNO₃)'
});

function formatElementLabel(symbol) {
  const el = ELEMENT_BY_SYMBOL.get(symbol);
  return el ? `${el.iupacName.toLowerCase()} (${symbol})` : symbol;
}

function formatCompoundLabel(formula) {
  if (COMMON_COMPOUND_NAMES[formula]) return COMMON_COMPOUND_NAMES[formula];
  if (ELEMENT_BY_SYMBOL.has(formula)) return formatElementLabel(formula);
  return formula;
}

// ============================================================================
// 1. CHEMICAL FORMULA PARSER & MOLAR MASS CALCULATOR
// ============================================================================

const SUB_TO_ASCII = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
const SUP_TO_ASCII = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-' };

function normalizeFormulaInput(raw) {
  let s = String(raw ?? '').trim();
  // Strip trailing sentence punctuation and state annotations like (s), (l), (g), (aq), (r), (k), (dd) and arrows ↓ ↑
  s = s
    .replace(/[;,]+$/, '')
    .replace(/\(\s*(?:s|l|g|aq|r|k|dd)\s*\)$/i, '')
    .replace(/[↓↑]/g, '')
    .trim();
  // Normalize Unicode subscripts/superscripts & dot symbols
  s = s
    .replace(/[₀-₉]/g, (c) => SUB_TO_ASCII[c] || c)
    .replace(/[⁰-⁹⁺⁻]+/g, (seq) => '^' + [...seq].map((c) => SUP_TO_ASCII[c] || c).join(''))
    .replace(/[·•∗*]/g, '.')
    .replace(/−|–/g, '-')
    .replace(/\s+/g, '');
  return s;
}

const SIMPLE_MONATOMIC_IONS = Object.freeze({
  fe: 'Fe', cu: 'Cu', zn: 'Zn', mg: 'Mg', ca: 'Ca', ba: 'Ba', al: 'Al',
  cr: 'Cr', mn: 'Mn', ni: 'Ni', sn: 'Sn', pb: 'Pb', hg: 'Hg', ag: 'Ag',
  co: 'Co', cd: 'Cd', sr: 'Sr', li: 'Li', na: 'Na', k: 'K', h: 'H',
  o: 'O', s: 'S', n: 'N', p: 'P', cl: 'Cl', br: 'Br', i: 'I', f: 'F'
});

function extractTrailingCharge(str) {
  // Handle explicit electron token e- or e^-
  if (/^e(?:\^?\{?-1?\}?|-)$/i.test(str)) {
    return { body: '', charge: -1, isElectron: true };
  }
  // ^{2+}, ^{3-}, ^2+, ^+, ^-
  const caretMatch = /\^\{?(\d*)([+-])\}?$/.exec(str);
  if (caretMatch) {
    const mag = caretMatch[1] ? Number(caretMatch[1]) : 1;
    const sign = caretMatch[2] === '+' ? 1 : -1;
    return { body: str.slice(0, caretMatch.index), charge: sign * mag, isElectron: false };
  }
  // Trailing + or - without caret: NH4+, OH-, Fe3+, fe2+, SO4^2-
  const bareSign = /([+-])$/.exec(str);
  if (bareSign) {
    const beforeSign = str.slice(0, -1);
    const sign = bareSign[1] === '+' ? 1 : -1;
    // Only interpret preceding digit as charge magnitude for explicit monatomic ions (e.g. Fe3+, fe2+, Cu2+, S2-) — never NH4+!
    const simpleIon = /^([A-Za-z]{1,2})([2-7])$/.exec(beforeSign);
    if (simpleIon) {
      const canonicalSym = SIMPLE_MONATOMIC_IONS[simpleIon[1].toLowerCase()];
      if (canonicalSym) {
        return { body: canonicalSym, charge: sign * Number(simpleIon[2]), isElectron: false };
      }
    }
    return { body: beforeSign, charge: sign, isElectron: false };
  }
  return { body: str, charge: 0, isElectron: false };
}

// Smart case-recovery tables (used ONLY when strict IUPAC casing parse fails, or Caps Lock equation mismatch)
const EXACT_LOWER_FORMULAS = Object.freeze({
  co: 'CO', co2: 'CO2', no: 'NO', no2: 'NO2', n2o: 'N2O', n2o5: 'N2O5',
  hf: 'HF', hcl: 'HCl', hbr: 'HBr', hi: 'HI', h2s: 'H2S', hcn: 'HCN',
  h2o: 'H2O', h2o2: 'H2O2', h2so4: 'H2SO4', h2so3: 'H2SO3', hno3: 'HNO3', hno2: 'HNO2',
  h3po4: 'H3PO4', h2co3: 'H2CO3', h2sio3: 'H2SiO3', hclo: 'HClO', hclo3: 'HClO3', hclo4: 'HClO4',
  ch3cooh: 'CH3COOH', hcooh: 'HCOOH', ch3cooc2h5: 'CH3COOC2H5', ch3coona: 'CH3COONa', ch3cook: 'CH3COOK',
  nh3: 'NH3', nh4: 'NH4', nh4cl: 'NH4Cl', nh4no3: 'NH4NO3', nh4oh: 'NH4OH',
  naoh: 'NaOH', koh: 'KOH', lioh: 'LiOH', nacl: 'NaCl', kcl: 'KCl', nabr: 'NaBr', kbr: 'KBr',
  nai: 'NaI', ki: 'KI', nano3: 'NaNO3', kno3: 'KNO3', na2so4: 'Na2SO4', k2so4: 'K2SO4',
  na2co3: 'Na2CO3', k2co3: 'K2CO3', nahco3: 'NaHCO3', khco3: 'KHCO3', na2so3: 'Na2SO3',
  na2sio3: 'Na2SiO3', naalo2: 'NaAlO2', na2zno2: 'Na2ZnO2', naclo: 'NaClO', kclo3: 'KClO3',
  feso4: 'FeSO4', fe2o3: 'Fe2O3', fe3o4: 'Fe3O4', feo: 'FeO', fecl2: 'FeCl2', fecl3: 'FeCl3',
  fes: 'FeS', fes2: 'FeS2', cuso4: 'CuSO4', cucl2: 'CuCl2', cuo: 'CuO', cu2o: 'Cu2O', cus: 'CuS',
  kmno4: 'KMnO4', k2mno4: 'K2MnO4', mno2: 'MnO2', mnso4: 'MnSO4', mncl2: 'MnCl2',
  k2cr2o7: 'K2Cr2O7', k2cro4: 'K2CrO4', cr2o3: 'Cr2O3', crcl3: 'CrCl3',
  cocl2: 'CoCl2', cs2: 'CS2', sio2: 'SiO2', sicl4: 'SiCl4', p2o5: 'P2O5',
  c6h12o6: 'C6H12O6', c2h5oh: 'C2H5OH', ch3oh: 'CH3OH', c6h6: 'C6H6'
});

const CHEM_MOTIFS = [
  ['ch3cooh', 'CH3COOH', 36], ['hcooh', 'HCOOH', 28], ['ch3coo', 'CH3COO', 30], ['hcoo', 'HCOO', 24],
  ['cr2o7', 'Cr2O7', 34], ['mno4', 'MnO4', 32], ['h2po4', 'H2PO4', 30], ['hpo4', 'HPO4', 28],
  ['hso4', 'HSO4', 28], ['hso3', 'HSO3', 28], ['hco3', 'HCO3', 28],
  ['so4', 'SO4', 24], ['so3', 'SO3', 24], ['no3', 'NO3', 24], ['no2', 'NO2', 24],
  ['co3', 'CO3', 24], ['po4', 'PO4', 24], ['nh4', 'NH4', 24], ['nh3', 'NH3', 22],
  ['clo4', 'ClO4', 28], ['clo3', 'ClO3', 28], ['clo2', 'ClO2', 26], ['clo', 'ClO', 22],
  ['sio4', 'SiO4', 28], ['sio3', 'SiO3', 28], ['sio2', 'SiO2', 26],
  ['alo2', 'AlO2', 26], ['zno2', 'ZnO2', 26],
  ['h2o2', 'H2O2', 24], ['h2o', 'H2O', 22], ['co2', 'CO2', 22],
  ['n2o5', 'N2O5', 24], ['n2o', 'N2O', 20], ['p2o5', 'P2O5', 24],
  ['ch4', 'CH4', 22], ['ch3', 'CH3', 20], ['ch2', 'CH2', 18],
  ['cooh', 'COOH', 28], ['coo', 'COO', 22], ['cho', 'CHO', 20], ['oh', 'OH', 14]
];

const TIER1_TWO_LETTER = new Set([
  'Fe', 'Cu', 'Zn', 'Mg', 'Al', 'Na', 'Ca', 'Ba', 'Ag', 'Au',
  'Hg', 'Pb', 'Mn', 'Cr', 'Cl', 'Br', 'Si', 'Li', 'Ni', 'Sn', 'Pt'
]);
const TIER2_TWO_LETTER_HIGH = new Set([
  'Be', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Ti', 'Ga', 'Ge', 'As', 'Se',
  'Rb', 'Sr', 'Zr', 'Mo', 'Pd', 'Cd', 'Sb', 'Te', 'Bi'
]);
const TIER2_TWO_LETTER_LOW = new Set(['Co', 'Cs']);
const TIER1_ONE_LETTER = new Set(['H', 'C', 'N', 'O', 'F', 'P', 'S', 'K', 'I']);
const TIER2_ONE_LETTER = new Set(['B', 'V', 'W']);

function elementCaseWeight(sym) {
  if (sym.length === 2) {
    if (TIER1_TWO_LETTER.has(sym)) return 12;
    if (TIER2_TWO_LETTER_HIGH.has(sym)) return 9;
    if (TIER2_TWO_LETTER_LOW.has(sym)) return 8;
    return -8;
  }
  if (TIER1_ONE_LETTER.has(sym)) return 5;
  if (TIER2_ONE_LETTER.has(sym)) return 3;
  return -6;
}

function autoCaseFormulaSegment(segBody) {
  const lower = segBody.toLowerCase();
  if (EXACT_LOWER_FORMULAS[lower]) return EXACT_LOWER_FORMULAS[lower];

  const n = lower.length;
  const dp = new Array(n + 1).fill(-Infinity);
  const out = new Array(n + 1).fill('');
  dp[0] = 0;

  for (let i = 0; i < n; i++) {
    if (dp[i] === -Infinity) continue;
    const ch = lower[i];

    // Structural characters: brackets and digits pass through verbatim
    if (ch === '(' || ch === ')' || ch === '[' || ch === ']' || (ch >= '0' && ch <= '9')) {
      if (dp[i] > dp[i + 1]) {
        dp[i + 1] = dp[i];
        out[i + 1] = out[i] + ch;
      }
      continue;
    }

    if (ch < 'a' || ch > 'z') continue;

    // Try high-confidence chemical motifs first
    for (const [mLower, mCanon, bonus] of CHEM_MOTIFS) {
      if (lower.startsWith(mLower, i)) {
        const nextIdx = i + mLower.length;
        const score = dp[i] + bonus;
        if (score > dp[nextIdx]) {
          dp[nextIdx] = score;
          out[nextIdx] = out[i] + mCanon;
        }
      }
    }

    // Try 2-letter IUPAC element
    if (i + 1 < n && lower[i + 1] >= 'a' && lower[i + 1] <= 'z') {
      const sym2 = ch.toUpperCase() + lower[i + 1];
      if (ELEMENT_BY_SYMBOL.has(sym2)) {
        const score = dp[i] + elementCaseWeight(sym2);
        if (score > dp[i + 2]) {
          dp[i + 2] = score;
          out[i + 2] = out[i] + sym2;
        }
      }
    }

    // Try 1-letter IUPAC element
    const sym1 = ch.toUpperCase();
    if (ELEMENT_BY_SYMBOL.has(sym1)) {
      const score = dp[i] + elementCaseWeight(sym1);
      if (score > dp[i + 1]) {
        dp[i + 1] = score;
        out[i + 1] = out[i] + sym1;
      }
    }
  }

  return dp[n] > -Infinity ? out[n] : null;
}

function parseGroupAtoms(str) {
  const stack = [new Map()];
  const openers = [];
  let i = 0;

  const readInt = () => {
    let digits = '';
    while (i < str.length && str[i] >= '0' && str[i] <= '9') {
      digits += str[i++];
    }
    if (!digits) return 1;
    const n = Number(digits);
    if (!Number.isSafeInteger(n) || n <= 0 || n > 1000) {
      throw new Error(`Chỉ số nguyên tử không hợp lệ: "${digits}"`);
    }
    return n;
  };

  while (i < str.length) {
    const ch = str[i];
    if (ch === '(' || ch === '[') {
      openers.push(ch === '(' ? ')' : ']');
      stack.push(new Map());
      i += 1;
      continue;
    }
    if (ch === ')' || ch === ']') {
      const expected = openers.pop();
      if (expected !== ch || stack.length < 2) {
        throw new Error(`Dấu ngoặc trong công thức "${str}" không khớp.`);
      }
      i += 1;
      const mult = readInt();
      const popped = stack.pop();
      const top = stack[stack.length - 1];
      for (const [sym, cnt] of popped.entries()) {
        top.set(sym, (top.get(sym) || 0) + cnt * mult);
      }
      continue;
    }
    if (ch >= 'A' && ch <= 'Z') {
      let sym = ch;
      i += 1;
      if (i < str.length && str[i] >= 'a' && str[i] <= 'z') {
        sym += str[i];
        i += 1;
      }
      if (!ELEMENT_BY_SYMBOL.has(sym)) {
        throw new Error(`Không tìm thấy ký hiệu nguyên tố "${sym}" trong bảng tuần hoàn IUPAC.`);
      }
      const mult = readInt();
      const top = stack[stack.length - 1];
      top.set(sym, (top.get(sym) || 0) + mult);
      continue;
    }
    throw new Error(`Ký tự không hợp lệ "${ch}" trong công thức "${str}".`);
  }

  if (openers.length > 0) {
    throw new Error(`Thiếu dấu đóng ngoặc "${openers[openers.length - 1]}" trong công thức "${str}".`);
  }
  return stack[0];
}

export function formulaToLatex(normalizedFormula) {
  const { body, charge, isElectron } = extractTrailingCharge(normalizedFormula);
  if (isElectron) return '\\mathrm{e^-}';
  const dotParts = body.split('.').filter(Boolean);
  const renderedParts = dotParts.map((part) => {
    const leadMatch = /^(\d+)(.+)$/.exec(part);
    const leadNum = leadMatch ? leadMatch[1] : '';
    const expr = leadMatch ? leadMatch[2] : part;
    const subbed = expr.replace(/([A-Za-z)\]])(\d+)/g, '$1_{$2}');
    return `${leadNum}\\mathrm{${subbed}}`;
  });
  let out = renderedParts.join('\\cdot ');
  if (charge !== 0) {
    const abs = Math.abs(charge);
    const sign = charge > 0 ? '+' : '-';
    out += `^{${abs > 1 ? abs : ''}${sign}}`;
  }
  return out;
}

function formatChargeSuffix(charge) {
  if (!charge) return '';
  const abs = Math.abs(charge);
  const sign = charge > 0 ? '+' : '-';
  return `^${abs > 1 ? abs : ''}${sign}`;
}

export function parseChemicalFormula(rawInput, { forceAutoCase = false } = {}) {
  const normalizedInput = normalizeFormulaInput(rawInput);
  if (!normalizedInput || normalizedInput.length > 120) {
    throw new Error('Hãy nhập công thức hóa học hợp lệ (VD: Fe2(SO4)3, CuSO4.5H2O, CH3COOC2H5).');
  }
  const { body, charge, isElectron } = extractTrailingCharge(normalizedInput);
  if (isElectron) {
    return {
      raw: String(rawInput).trim(),
      normalized: 'e^-',
      body: 'e',
      charge: -1,
      isElectron: true,
      autoCorrected: false,
      atoms: {},
      latex: '\\mathrm{e^-}'
    };
  }
  if (!body) {
    throw new Error(`Công thức "${rawInput}" chưa có ký hiệu nguyên tố.`);
  }

  const totalAtoms = new Map();
  const hydrateSegments = body.split('.');
  const canonicalSegments = [];
  let autoCorrected = false;

  for (const seg of hydrateSegments) {
    if (!seg) throw new Error(`Dấu chấm ngậm nước thừa trong công thức "${rawInput}".`);
    const leadNumMatch = /^(\d+)(.+)$/.exec(seg);
    const segMult = leadNumMatch ? Number(leadNumMatch[1]) : 1;
    const segBody = leadNumMatch ? leadNumMatch[2] : seg;
    if (!Number.isSafeInteger(segMult) || segMult <= 0 || segMult > 100) {
      throw new Error(`Hệ số ngậm nước không hợp lệ trong "${rawInput}".`);
    }

    let finalSegBody = segBody;
    let segAtoms = null;
    if (!forceAutoCase) {
      try {
        segAtoms = parseGroupAtoms(segBody);
      } catch {
        segAtoms = null;
      }
    }
    if (!segAtoms) {
      const recovered = autoCaseFormulaSegment(segBody);
      if (recovered) {
        try {
          segAtoms = parseGroupAtoms(recovered);
          finalSegBody = recovered;
          if (recovered !== segBody) autoCorrected = true;
        } catch {
          segAtoms = null;
        }
      }
    }
    if (!segAtoms) {
      // Re-run strict parser to produce the clearest diagnostic error
      parseGroupAtoms(segBody);
    }

    canonicalSegments.push(`${leadNumMatch ? leadNumMatch[1] : ''}${finalSegBody}`);
    for (const [sym, cnt] of segAtoms.entries()) {
      totalAtoms.set(sym, (totalAtoms.get(sym) || 0) + cnt * segMult);
    }
  }

  if (totalAtoms.size === 0) {
    throw new Error(`Không nhận diện được nguyên tố nào trong "${rawInput}".`);
  }

  const canonicalBody = canonicalSegments.join('.');
  const canonicalNormalized = `${canonicalBody}${formatChargeSuffix(charge)}`;
  if (canonicalBody !== body) autoCorrected = true;

  return {
    raw: String(rawInput).trim(),
    normalized: canonicalNormalized,
    body: canonicalBody,
    charge,
    isElectron: false,
    autoCorrected,
    atoms: Object.fromEntries(totalAtoms.entries()),
    latex: formulaToLatex(canonicalNormalized)
  };
}

export function calculateMolarMass(rawFormula, { precision = 'school' } = {}) {
  const parsed = parseChemicalFormula(rawFormula);
  if (parsed.isElectron) {
    throw new Error('Hãy nhập công thức phân tử hoặc ion có nguyên tử để tính phân tử khối.');
  }
  const entries = Object.entries(parsed.atoms);
  let totalSchool = 0;
  let totalIupac = 0;

  const rows = entries.map(([symbol, count]) => {
    const meta = ELEMENT_BY_SYMBOL.get(symbol);
    const schoolSub = meta.schoolMass * count;
    const iupacSub = meta.iupacMass * count;
    totalSchool += schoolSub;
    totalIupac += iupacSub;
    return {
      symbol,
      z: meta.z,
      iupacName: meta.iupacName,
      count,
      schoolAtomicMass: meta.schoolMass,
      iupacAtomicMass: meta.iupacMass,
      schoolSubtotal: Number(schoolSub.toFixed(4)),
      iupacSubtotal: Number(iupacSub.toFixed(4))
    };
  });

  const activeTotal = precision === 'iupac' ? totalIupac : totalSchool;
  const composition = rows.map((r) => {
    const activeAtomic = precision === 'iupac' ? r.iupacAtomicMass : r.schoolAtomicMass;
    const activeSub = precision === 'iupac' ? r.iupacSubtotal : r.schoolSubtotal;
    return {
      ...r,
      atomicMass: activeAtomic,
      subtotal: activeSub,
      percent: activeTotal > 0 ? Number(((activeSub / activeTotal) * 100).toFixed(2)) : 0
    };
  });

  return {
    formula: parsed.normalized,
    latex: parsed.latex,
    charge: parsed.charge,
    autoCorrected: parsed.autoCorrected,
    atoms: parsed.atoms,
    precision,
    molarMass: Number(activeTotal.toFixed(precision === 'iupac' ? 3 : 2)),
    molarMassSchool: Number(totalSchool.toFixed(2)),
    molarMassIupac: Number(totalIupac.toFixed(3)),
    composition
  };
}

// ============================================================================
// 2. EXACT BIGINT RATIONAL LINEAR ALGEBRA (NULLSPACE BALANCER)
// ============================================================================

function bigAbs(x) { return x < 0n ? -x : x; }
function bigGcd(a, b) {
  let x = bigAbs(a);
  let y = bigAbs(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1n;
}
function bigLcm(a, b) {
  if (a === 0n || b === 0n) return 0n;
  return bigAbs(a / bigGcd(a, b) * b);
}

function frac(n, d = 1n) {
  if (d === 0n) throw new Error('Division by zero');
  if (n === 0n) return { n: 0n, d: 1n };
  const sign = d < 0n ? -1n : 1n;
  const g = bigGcd(n, d);
  return { n: (sign * n) / g, d: (sign * d) / g };
}
function fracAdd(a, b) { return frac(a.n * b.d + b.n * a.d, a.d * b.d); }
function fracSub(a, b) { return frac(a.n * b.d - b.n * a.d, a.d * b.d); }
function fracMul(a, b) { return frac(a.n * b.n, a.d * b.d); }
function fracDiv(a, b) { return frac(a.n * b.d, a.d * b.n); }

function solveSingleNullspaceVector(intMatrix) {
  const rows = intMatrix.length;
  const cols = intMatrix[0].length;
  const M = intMatrix.map((row) => row.map((v) => frac(BigInt(v), 1n)));

  const pivotCols = [];
  let pivotRow = 0;

  for (let col = 0; col < cols && pivotRow < rows; col++) {
    let found = -1;
    for (let r = pivotRow; r < rows; r++) {
      if (M[r][col].n !== 0n) { found = r; break; }
    }
    if (found < 0) continue;
    if (found !== pivotRow) [M[pivotRow], M[found]] = [M[found], M[pivotRow]];

    const pv = M[pivotRow][col];
    for (let c = col; c < cols; c++) M[pivotRow][c] = fracDiv(M[pivotRow][c], pv);

    for (let r = 0; r < rows; r++) {
      if (r === pivotRow || M[r][col].n === 0n) continue;
      const factor = M[r][col];
      for (let c = col; c < cols; c++) {
        M[r][c] = fracSub(M[r][c], fracMul(factor, M[pivotRow][c]));
      }
    }
    pivotCols.push(col);
    pivotRow += 1;
  }

  const pivotSet = new Set(pivotCols);
  const freeCols = [];
  for (let c = 0; c < cols; c++) {
    if (!pivotSet.has(c)) freeCols.push(c);
  }

  if (freeCols.length === 0) {
    return { status: 'no-solution', freeCount: 0, vector: null };
  }
  if (freeCols.length > 1) {
    return { status: 'multiple-solutions', freeCount: freeCols.length, vector: null };
  }

  const freeCol = freeCols[0];
  const vec = Array.from({ length: cols }, () => frac(0n, 1n));
  vec[freeCol] = frac(1n, 1n);
  for (let r = 0; r < pivotCols.length; r++) {
    const pCol = pivotCols[r];
    vec[pCol] = frac(-M[r][freeCol].n, M[r][freeCol].d);
  }

  // Convert rational vector to smallest positive integers
  let commonDen = 1n;
  for (const f of vec) commonDen = bigLcm(commonDen, f.d);
  let ints = vec.map((f) => (f.n * commonDen) / f.d);

  // Flip sign if all negative
  if (ints.every((v) => v < 0n)) ints = ints.map((v) => -v);
  if (ints.some((v) => v <= 0n)) {
    return { status: 'non-positive', freeCount: 1, vector: null };
  }

  let g = ints[0];
  for (let i = 1; i < ints.length; i++) g = bigGcd(g, ints[i]);
  const reduced = ints.map((v) => Number(v / g));
  return { status: 'unique', freeCount: 1, vector: reduced };
}

// ============================================================================
// 3. GDPT 2018 / IUPAC SOLUBILITY TABLE & CHEMICAL FEASIBILITY ENGINE
// ============================================================================

const KNOWN_ANIONS = [
  { key: 'CH3COO', formula: 'CH3COO', charge: -1, weakAcid: true },
  { key: 'HCOO', formula: 'HCOO', charge: -1, weakAcid: true },
  { key: 'HCO3', formula: 'HCO3', charge: -1, weakAcid: true },
  { key: 'HSO4', formula: 'HSO4', charge: -1, weakAcid: false },
  { key: 'HSO3', formula: 'HSO3', charge: -1, weakAcid: true },
  { key: 'MnO4', formula: 'MnO4', charge: -1, weakAcid: false },
  { key: 'Cr2O7', formula: 'Cr2O7', charge: -2, weakAcid: false },
  { key: 'SO4', formula: 'SO4', charge: -2, weakAcid: false },
  { key: 'SO3', formula: 'SO3', charge: -2, weakAcid: true },
  { key: 'CO3', formula: 'CO3', charge: -2, weakAcid: true },
  { key: 'PO4', formula: 'PO4', charge: -3, weakAcid: true },
  { key: 'NO3', formula: 'NO3', charge: -1, weakAcid: false },
  { key: 'NO2', formula: 'NO2', charge: -1, weakAcid: true },
  { key: 'ClO4', formula: 'ClO4', charge: -1, weakAcid: false },
  { key: 'ClO3', formula: 'ClO3', charge: -1, weakAcid: false },
  { key: 'ClO', formula: 'ClO', charge: -1, weakAcid: true },
  { key: 'OH', formula: 'OH', charge: -1, weakAcid: false },
  { key: 'Cl', formula: 'Cl', charge: -1, weakAcid: false },
  { key: 'Br', formula: 'Br', charge: -1, weakAcid: false },
  { key: 'I', formula: 'I', charge: -1, weakAcid: false },
  { key: 'F', formula: 'F', charge: -1, weakAcid: true },
  { key: 'S', formula: 'S', charge: -2, weakAcid: true }
];

const KNOWN_CATIONS = [
  { key: 'NH4', formula: 'NH4', charges: [1] },
  { key: 'Li', formula: 'Li', charges: [1] },
  { key: 'Na', formula: 'Na', charges: [1] },
  { key: 'K', formula: 'K', charges: [1] },
  { key: 'Ag', formula: 'Ag', charges: [1] },
  { key: 'Mg', formula: 'Mg', charges: [2] },
  { key: 'Ca', formula: 'Ca', charges: [2] },
  { key: 'Ba', formula: 'Ba', charges: [2] },
  { key: 'Zn', formula: 'Zn', charges: [2] },
  { key: 'Cu', formula: 'Cu', charges: [2, 1] },
  { key: 'Fe', formula: 'Fe', charges: [2, 3] },
  { key: 'Al', formula: 'Al', charges: [3] },
  { key: 'Cr', formula: 'Cr', charges: [3, 2] },
  { key: 'Mn', formula: 'Mn', charges: [2] },
  { key: 'Ni', formula: 'Ni', charges: [2] },
  { key: 'Sn', formula: 'Sn', charges: [2, 4] },
  { key: 'Pb', formula: 'Pb', charges: [2] },
  { key: 'Hg', formula: 'Hg', charges: [2] }
];

function parseIonicCompound(formula) {
  if (!formula || formula.includes('.')) return null;
  // Special organic salts like CH3COONa, CH3COOK, (CH3COO)2Ca
  const orgSalt = /^(?:\((CH3COO|HCOO)\)(\d*)|(CH3COO|HCOO))([A-Z][a-z]?|NH4)$/.exec(formula);
  if (orgSalt) {
    const anionKey = orgSalt[1] || orgSalt[3];
    const anionCount = orgSalt[2] ? Number(orgSalt[2]) : 1;
    const cationKey = orgSalt[4];
    const cat = KNOWN_CATIONS.find((c) => c.key === cationKey);
    const an = KNOWN_ANIONS.find((a) => a.key === anionKey);
    if (cat && an) {
      return {
        kind: 'salt',
        cation: cat.key,
        cationCharge: anionCount,
        anion: an.key,
        anionCharge: -1,
        soluble: isIonicSoluble(cat.key, an.key)
      };
    }
  }

  for (const cat of KNOWN_CATIONS) {
    for (const an of KNOWN_ANIONS) {
      for (const qCat of cat.charges) {
        const qAn = Math.abs(an.charge);
        const g = Number(bigGcd(BigInt(qCat), BigInt(qAn)));
        const nCat = qAn / g;
        const nAn = qCat / g;
        const catPart = nCat === 1
          ? cat.formula
          : (cat.formula.length > 2 || /\d/.test(cat.formula) ? `(${cat.formula})${nCat}` : `${cat.formula}${nCat}`);
        const anPart = nAn === 1
          ? an.formula
          : (an.formula.length > 1 && /[A-Z].*[A-Z0-9]/.test(an.formula) ? `(${an.formula})${nAn}` : `${an.formula}${nAn}`);
        if (formula === `${catPart}${anPart}`) {
          return {
            kind: an.key === 'OH' ? 'base' : 'salt',
            cation: cat.key,
            cationCharge: qCat,
            anion: an.key,
            anionCharge: an.charge,
            soluble: isIonicSoluble(cat.key, an.key)
          };
        }
      }
    }
  }
  return null;
}

export function isIonicSoluble(cation, anion) {
  if (['Na', 'K', 'Li', 'NH4'].includes(cation)) return true;
  if (['NO3', 'CH3COO', 'HCOO', 'ClO3', 'ClO4', 'HCO3', 'HSO4', 'MnO4'].includes(anion)) return true;
  if (anion === 'OH') return ['Ba', 'Ca', 'Sr'].includes(cation); // Na, K, Li already true
  if (['Cl', 'Br', 'I'].includes(anion)) return !['Ag', 'Pb', 'Hg'].includes(cation);
  if (anion === 'SO4') return !['Ba', 'Pb', 'Ca', 'Ag'].includes(cation);
  if (['CO3', 'PO4', 'SO3'].includes(anion)) return false; // Only alkali & NH4+ soluble (handled above)
  if (anion === 'S') return ['Ca', 'Ba', 'Mg'].includes(cation);
  if (anion === 'F') return !['Ca', 'Ba', 'Mg', 'Pb'].includes(cation);
  return true;
}

function classifySpecies(parsed) {
  const f = parsed.normalized;
  if (parsed.charge !== 0 || parsed.isElectron) return { role: 'ion', formula: f };
  if (f === 'H2O') return { role: 'water', formula: f };
  if (f === 'H2') return { role: 'hydrogen', formula: f };
  if (f in HALOGEN_RANK) return { role: 'halogen', formula: f, rank: HALOGEN_RANK[f] };
  if (f in METAL_POTENTIALS && f !== 'H') {
    return { role: 'metal', formula: f, potential: METAL_POTENTIALS[f] };
  }
  if (f === 'H2SO4' || f === 'HNO3') {
    return { role: 'oxidizing-or-strong-acid', formula: f, anion: f === 'HNO3' ? 'NO3' : 'SO4', strong: true };
  }
  if (f in NON_OXIDIZING_ACIDS) {
    return { role: 'acid', formula: f, ...NON_OXIDIZING_ACIDS[f] };
  }
  const ionic = parseIonicCompound(f);
  if (ionic) {
    return { role: ionic.kind, formula: f, ...ionic };
  }
  if (GAS_PRODUCTS.has(f)) return { role: 'gas', formula: f };
  return { role: 'other', formula: f };
}

/**
 * Assess chemical feasibility according to GDPT 2018 / IUPAC high-school chemistry rules.
 * Returns { status: 'impossible' | 'caution' | 'feasible' | 'verify-conditions', title, reason, suggestion }
 */
export function assessReactionFeasibility(reactants, products) {
  const rClass = reactants.map(classifySpecies);
  const pClass = products.map(classifySpecies);
  const rSet = new Set(reactants.map((r) => r.normalized));
  const pSet = new Set(products.map((p) => p.normalized));

  // Skip ionic half-reactions or pure electron transfers from molecular solubility rules
  if (rClass.some((x) => x.role === 'ion') || pClass.some((x) => x.role === 'ion')) {
    return {
      status: 'verify-conditions',
      title: 'Phương trình ion đã cân bằng bảo toàn nguyên tố & điện tích',
      reason: 'Hệ số cân bằng bảo đảm tổng nguyên tử mỗi nguyên tố và tổng điện tích hai vế bằng nhau.',
      suggestion: 'Hãy đối chiếu thế điện cực chuẩn (E°) hoặc điều kiện môi trường (acid / base) để xác định chiều tự diễn biến.'
    };
  }

  // --------------------------------------------------------------------------
  // RULE 1: Metal + Acid -> Salt + H2 (Electrochemical Series E° vs 0.00 V)
  // --------------------------------------------------------------------------
  if (rClass.length === 2) {
    const metal = rClass.find((x) => x.role === 'metal');
    const acid = rClass.find((x) => x.role === 'acid' || x.role === 'oxidizing-or-strong-acid');
    if (metal && acid) {
      const producesH2 = pSet.has('H2');
      const isDiluteNonOx = acid.role === 'acid' || (acid.formula === 'H2SO4' && producesH2);

      // 1a. Metal after H (Cu, Ag, Hg, Pt, Au) + HCl / H2SO4 dilute / non-oxidizing acid
      if (metal.potential > 0 && isDiluteNonOx) {
        let suggestion = `Gợi ý phản ứng có xảy ra: cho ${metal.formula} tác dụng với acid có tính oxi hóa mạnh như nitric acid (HNO₃) hoặc sulfuric acid (H₂SO₄) đặc, đun nóng (VD: ${metal.formula} + 4HNO3 -> ${metal.formula}(NO3)2 + 2NO2 + 2H2O).`;
        let suggestedEquation = `${metal.formula} + HNO3 -> ${metal.formula}(NO3)2 + NO2 + H2O`;
        if (metal.formula === 'Ag') {
          suggestion = 'Gợi ý phản ứng có xảy ra: cho silver (Ag) tác dụng với nitric acid (HNO₃) đặc nóng (Ag + 2HNO3 -> AgNO3 + NO2 + H2O) hoặc H₂SO₄ đặc nóng.';
          suggestedEquation = 'Ag + HNO3 -> AgNO3 + NO2 + H2O';
        } else if (metal.formula === 'Au' || metal.formula === 'Pt') {
          suggestion = `${formatElementLabel(metal.formula)} là kim loại quý trơ hóa học, không tan cả trong HNO₃ hay H₂SO₄ đặc; chỉ tan trong nước cường toan (hỗn hợp HCl đặc và HNO₃ đặc theo tỉ lệ thể tích 3 : 1).`;
          suggestedEquation = '';
        }
        return {
          status: 'impossible',
          title: 'Phản ứng KHÔNG xảy ra',
          reason: `${formatElementLabel(metal.formula)} có thế điện cực chuẩn E° = +${metal.potential.toFixed(2)} V > 0,00 V (đứng sau hydrogen trong dãy điện hóa), nên không thể khử ion H⁺ của ${formatCompoundLabel(acid.formula)} để giải phóng khí hydrogen (H₂).`,
          suggestion,
          suggestedEquation
        };
      }

      // 1b. HNO3 does NOT release H2 with metals in standard curriculum
      if (acid.formula === 'HNO3' && producesH2) {
        return {
          status: 'impossible',
          title: 'Phản ứng KHÔNG tạo khí H₂ theo cơ chế thông thường',
          reason: `Nitric acid (HNO₃) là acid có tính oxi hóa mạnh do ion NO₃⁻ trong môi trường acid: sản phẩm khử thường là NO₂, NO, N₂O, N₂ hoặc NH₄NO₃ chứ không phải khí H₂ (trừ trường hợp rất loãng với Mg/Zn tạo một lượng nhỏ).`,
          suggestion: `Gợi ý: ${metal.formula} + HNO3 -> muối nitrate + NO (hoặc NO2) + H2O.`
        };
      }

      // 1c. Iron (Fe) + non-oxidizing acid producing iron(III) salt (FeCl3 / Fe2(SO4)3)
      if (metal.formula === 'Fe' && isDiluteNonOx) {
        const hasFe3 = pClass.some((p) => p.role === 'salt' && p.cation === 'Fe' && p.cationCharge === 3);
        if (hasFe3) {
          return {
            status: 'impossible',
            title: 'Sai hóa trị sản phẩm (Phản ứng KHÔNG tạo muối iron(III))',
            reason: `Ion H⁺ trong ${formatCompoundLabel(acid.formula)} chỉ có tính oxi hóa trung bình, chỉ oxi hóa iron (Fe) lên số oxi hóa +2 (tạo muối iron(II) như FeCl₂ hoặc FeSO₄), không tạo muối iron(III).`,
            suggestion: acid.formula === 'HCl'
              ? 'Phương trình đúng: Fe + 2HCl -> FeCl2 + H2'
              : 'Phương trình đúng: Fe + H2SO4 -> FeSO4 + H2',
            suggestedEquation: acid.formula === 'HCl' ? 'Fe + HCl -> FeCl2 + H2' : 'Fe + H2SO4 -> FeSO4 + H2'
          };
        }
      }

      // 1d. Passivation notice for Al, Fe, Cr + HNO3 / H2SO4
      if (PASSIVATED_METALS.has(metal.formula) && (acid.formula === 'HNO3' || (acid.formula === 'H2SO4' && !producesH2))) {
        return {
          status: 'caution',
          title: 'Xảy ra có điều kiện (Lưu ý thụ động hóa)',
          reason: `${formatElementLabel(metal.formula)} bị thụ động hóa trong dung dịch ${formatCompoundLabel(acid.formula)} đặc, nguội. Phản ứng chỉ xảy ra khi dùng acid loãng hoặc đun nóng.`,
          suggestion: 'Ghi rõ điều kiện (loãng hoặc đặc, t°) khi viết phương trình trong bài thi.'
        };
      }

      // 1e. Cu, Ag, Hg + H2SO4 -> SO2 (requires hot concentrated sulfuric acid)
      if (metal.potential > 0 && acid.formula === 'H2SO4' && pSet.has('SO2')) {
        return {
          status: 'caution',
          title: 'Xảy ra với sulfuric acid đặc, đun nóng',
          reason: `${formatElementLabel(metal.formula)} không phản ứng với H₂SO₄ loãng nhưng phản ứng được với H₂SO₄ đặc, đun nóng tạo muối sulfate, khí sulfur dioxide (SO₂) và water (H₂O).`,
          suggestion: 'Nhớ ghi điều kiện "đặc, t°" trên mũi tên phản ứng.'
        };
      }

      // 1f. Pb + HCl / H2SO4 dilute passivation
      if (metal.formula === 'Pb' && (acid.formula === 'HCl' || (acid.formula === 'H2SO4' && producesH2))) {
        return {
          status: 'caution',
          title: 'Phản ứng nhanh chóng dừng lại ở điều kiện thường',
          reason: `Lead (Pb) tạo lớp muối ít tan (${acid.formula === 'HCl' ? 'PbCl₂' : 'PbSO₄'}) bám kín bề mặt kim loại, ngăn cản phản ứng tiếp diễn trong dung dịch acid loãng, nguội.`,
          suggestion: 'Phản ứng chỉ tiếp tục khi dùng dung dịch đặc nóng hoặc HNO₃.'
        };
      }

      // 1g. Active metal (E° < 0) + non-oxidizing acid -> Feasible!
      if (metal.potential < 0 && isDiluteNonOx && producesH2) {
        return {
          status: 'feasible',
          title: 'Phản ứng xảy ra thuận lợi',
          reason: `${formatElementLabel(metal.formula)} (E° = ${metal.potential.toFixed(2)} V) đứng trước hydrogen (0,00 V) trong dãy điện hóa nên khử được ion H⁺ của ${formatCompoundLabel(acid.formula)} thành khí H₂.`,
          suggestion: ''
        };
      }
    }
  }

  // --------------------------------------------------------------------------
  // RULE 2: Metal + Salt -> New Salt + Metal (Electrochemical Series)
  // --------------------------------------------------------------------------
  if (rClass.length === 2 && pClass.length === 2) {
    const rMetal = rClass.find((x) => x.role === 'metal');
    const rSalt = rClass.find((x) => x.role === 'salt');
    const pMetal = pClass.find((x) => x.role === 'metal');
    const pSalt = pClass.find((x) => x.role === 'salt');

    if (rMetal && rSalt && pMetal && pSalt) {
      // 2a. Alkali / Alkaline earth metal in aqueous salt solution
      if (ALKALI_AND_ALKALINE_EARTH.has(rMetal.formula)) {
        return {
          status: 'impossible',
          title: 'KHÔNG xảy ra phản ứng đẩy kim loại trực tiếp trong dung dịch',
          reason: `${formatElementLabel(rMetal.formula)} là kim loại hoạt động rất mạnh: khi cho vào dung dịch muối ${formatCompoundLabel(rSalt.formula)}, kim loại sẽ phản ứng với nước (H₂O) trước tạo base tan và khí H₂, sau đó base mới phản ứng trao đổi với muối.`,
          suggestion: `Phương trình thực tế gồm 2 bước: 2${rMetal.formula} + 2H2O -> base + H2↑, rồi base + ${rSalt.formula} -> kết tủa hydroxide (nếu có).`
        };
      }
      // 2b. Cu + FeCl3 -> CuCl2 + Fe (cannot reduce Fe3+ all the way to Fe metal)
      if (rMetal.formula === 'Cu' && rSalt.cation === 'Fe' && rSalt.cationCharge === 3 && pMetal.formula === 'Fe') {
        return {
          status: 'impossible',
          title: 'Phản ứng KHÔNG tạo ra kim loại iron (Fe)',
          reason: `Copper (Cu, E° = +0,34 V) chỉ khử được ion Fe³⁺ xuống Fe²⁺ (vì E°(Fe³⁺/Fe²⁺) = +0,77 V > +0,34 V), không thể khử tiếp Fe²⁺ thành kim loại Fe (E° = -0,44 V).`,
          suggestion: 'Phương trình đúng: Cu + 2FeCl3 -> CuCl2 + 2FeCl2 (hoặc với Fe₂(SO₄)₃ tạo CuSO₄ + 2FeSO₄).',
          suggestedEquation: 'Cu + FeCl3 -> CuCl2 + FeCl2'
        };
      }
      // 2c. Insoluble reactant salt
      if (!rSalt.soluble) {
        return {
          status: 'impossible',
          title: 'Phản ứng KHÔNG xảy ra trong dung dịch',
          reason: `Muối ${formatCompoundLabel(rSalt.formula)} là chất không tan trong nước nên không phân li thành ion tự do để phản ứng trao đổi electron với ${formatElementLabel(rMetal.formula)}.`,
          suggestion: 'Muối tham gia phản ứng đẩy kim loại phải là dung dịch muối tan.'
        };
      }
      // 2d. Weaker metal displacing stronger metal
      if (rMetal.potential >= pMetal.potential) {
        return {
          status: 'impossible',
          title: 'Phản ứng KHÔNG xảy ra',
          reason: `${formatElementLabel(rMetal.formula)} (E° = ${rMetal.potential >= 0 ? '+' : ''}${rMetal.potential.toFixed(2)} V) có tính khử yếu hơn ${formatElementLabel(pMetal.formula)} (E° = ${pMetal.potential >= 0 ? '+' : ''}${pMetal.potential.toFixed(2)} V), nên không thể đẩy ${pMetal.formula} ra khỏi dung dịch muối ${formatCompoundLabel(rSalt.formula)}.`,
          suggestion: `Phản ứng chỉ xảy ra theo chiều ngược lại: ${pMetal.formula} đẩy ion của ${rMetal.formula} ra khỏi dung dịch muối.`
        };
      }
      return {
        status: 'feasible',
        title: 'Phản ứng đẩy kim loại xảy ra thuận lợi',
        reason: `${formatElementLabel(rMetal.formula)} (E° = ${rMetal.potential >= 0 ? '+' : ''}${rMetal.potential.toFixed(2)} V) có tính khử mạnh hơn ${formatElementLabel(pMetal.formula)} (E° = ${pMetal.potential >= 0 ? '+' : ''}${pMetal.potential.toFixed(2)} V) nên đẩy được ${pMetal.formula} ra khỏi dung dịch muối tan.`,
        suggestion: ''
      };
    }

    // 2e. Classic GDPT 2018 redox: Cu + iron(III) salt -> copper(II) salt + iron(II) salt
    if (rMetal && rSalt && rMetal.formula === 'Cu' && rSalt.cation === 'Fe' && rSalt.cationCharge === 3) {
      const hasCu2 = pClass.some((p) => p.role === 'salt' && p.cation === 'Cu' && p.cationCharge === 2);
      const hasFe2 = pClass.some((p) => p.role === 'salt' && p.cation === 'Fe' && p.cationCharge === 2);
      if (hasCu2 && hasFe2) {
        return {
          status: 'feasible',
          title: 'Phản ứng oxi hóa – khử xảy ra thuận lợi',
          reason: 'Do thế điện cực chuẩn E°(Fe³⁺/Fe²⁺) = +0,77 V > E°(Cu²⁺/Cu) = +0,34 V nên ion Fe³⁺ oxi hóa được copper (Cu) thành Cu²⁺ và bản thân bị khử về Fe²⁺.',
          suggestion: ''
        };
      }
    }
  }

  // --------------------------------------------------------------------------
  // RULE 3: Halogen + Halide Salt -> New Salt + Halogen (F2 > Cl2 > Br2 > I2)
  // --------------------------------------------------------------------------
  if (rClass.length === 2 && pClass.length === 2) {
    const rHal = rClass.find((x) => x.role === 'halogen');
    const rSalt = rClass.find((x) => x.role === 'salt' && x.anion in HALOGEN_ANION_RANK);
    const pHal = pClass.find((x) => x.role === 'halogen');
    const pSalt = pClass.find((x) => x.role === 'salt' && x.anion in HALOGEN_ANION_RANK);

    if (rHal && rSalt && pHal && pSalt) {
      if (rHal.formula === 'F2') {
        return {
          status: 'caution',
          title: 'KHÔNG xảy ra trong dung dịch nước (Fluorine phản ứng với nước trước)',
          reason: `Fluorine (F₂) có tính oxi hóa quá mạnh nên trong dung dịch nước nó phản ứng mãnh liệt với H₂O giải phóng O₂ (2F₂ + 2H₂O → 4HF + O₂↑) chứ không đẩy halogen ra khỏi dung dịch muối.`,
          suggestion: 'Chỉ xét phản ứng đẩy halogen với Cl₂, Br₂ trong dung dịch nước.'
        };
      }
      if (rHal.rank <= pHal.rank) {
        return {
          status: 'impossible',
          title: 'Phản ứng KHÔNG xảy ra',
          reason: `Tính oxi hóa của các halogen giảm dần từ fluorine đến iodine (F₂ > Cl₂ > Br₂ > I₂). Vì vậy ${formatCompoundLabel(rHal.formula)} yếu hơn không thể đẩy ${formatCompoundLabel(pHal.formula)} ra khỏi dung dịch muối ${formatCompoundLabel(rSalt.formula)}.`,
          suggestion: `Chiều đúng phải là halogen mạnh hơn (${pHal.formula}) đẩy ion halogen yếu hơn.`
        };
      }
      return {
        status: 'feasible',
        title: 'Phản ứng đẩy halogen xảy ra thuận lợi',
        reason: `${formatCompoundLabel(rHal.formula)} có tính oxi hóa mạnh hơn ${formatCompoundLabel(pHal.formula)} nên oxi hóa được ion halide trong dung dịch muối.`,
        suggestion: ''
      };
    }
  }

  // --------------------------------------------------------------------------
  // RULE 4: Insoluble Sulfide (CuS, Ag2S, PbS, HgS) + Dilute Acid
  // --------------------------------------------------------------------------
  if (rClass.length === 2) {
    const badSulfide = reactants.find((r) => INSOLUBLE_SULFIDES_IN_DILUTE_ACID.has(r.normalized));
    const acid = rClass.find((x) => x.role === 'acid' || (x.formula === 'H2SO4' && pSet.has('H2S')));
    if (badSulfide && acid) {
      return {
        status: 'impossible',
        title: 'Phản ứng KHÔNG xảy ra',
        reason: `Muối sulfide ${formatCompoundLabel(badSulfide.normalized)} có tích số tan rất nhỏ, không tan trong dung dịch ${formatCompoundLabel(acid.formula)} loãng (không tạo khí H₂S).`,
        suggestion: `Chỉ các muối sulfide như FeS, ZnS, Na₂S mới phản ứng với HCl / H₂SO₄ loãng. ${badSulfide.normalized} chỉ tan trong acid có tính oxi hóa mạnh như HNO₃ đặc nóng.`
      };
    }
  }

  // --------------------------------------------------------------------------
  // RULE 5: Double Replacement / Ion Exchange (Salt/Base/Acid)
  // --------------------------------------------------------------------------
  const isIonExchangeSide = (list) => list.every((x) =>
    x.role === 'salt' || x.role === 'base' || x.role === 'acid' || x.role === 'oxidizing-or-strong-acid' || x.role === 'water' || x.role === 'gas'
  );
  const hasElectrolyteR = rClass.some((x) =>
    x.role === 'salt' || x.role === 'base' || x.role === 'acid' || x.role === 'oxidizing-or-strong-acid'
  );
  if (rClass.length === 2 && hasElectrolyteR && isIonExchangeSide(rClass) && isIonExchangeSide(pClass)) {
    const hasAcidR = rClass.some((x) => x.role === 'acid' || x.role === 'oxidizing-or-strong-acid');
    const hasBaseR = rClass.some((x) => x.role === 'base');
    const bothSaltOrBase = !hasAcidR && rClass.every((x) => x.role === 'salt' || x.role === 'base');

    // 5a. Salt + Salt or Base + Salt: BOTH reactants must be soluble in water!
    if (bothSaltOrBase) {
      const insolubleReactant = rClass.find((x) => (x.role === 'salt' || x.role === 'base') && !x.soluble);
      if (insolubleReactant) {
        return {
          status: 'impossible',
          title: 'Phản ứng trao đổi KHÔNG xảy ra',
          reason: `${formatCompoundLabel(insolubleReactant.formula)} là chất không tan trong nước. Điều kiện để xảy ra phản ứng trao đổi giữa muối – muối hoặc base – muối là cả hai chất tham gia đều phải tan.`,
          suggestion: 'Hãy kiểm tra lại bảng tính tan của các chất tham gia.'
        };
      }
    }

    // 5b. Check driving force in products: precipitate (↓), gas (↑), water (H2O), or weak acid
    const precipitates = pClass.filter((x) => (x.role === 'salt' || x.role === 'base') && !x.soluble);
    const gases = pClass.filter((x) => x.role === 'gas' || GAS_PRODUCTS.has(x.formula));
    const hasWater = pSet.has('H2O');
    const weakAcidProduced = pClass.find((x) => WEAK_ACIDS.has(x.formula));

    // Check weak acid trying to form strong acid WITHOUT precipitate (e.g. CH3COOH + NaCl -> CH3COONa + HCl)
    const reactantWeakAcid = rClass.find((x) => WEAK_ACIDS.has(x.formula));
    const productStrongAcid = pClass.find((x) => STRONG_ACIDS.has(x.formula));
    if (reactantWeakAcid && productStrongAcid && precipitates.length === 0) {
      return {
        status: 'impossible',
        title: 'Phản ứng KHÔNG xảy ra',
        reason: `Acid yếu hơn (${formatCompoundLabel(reactantWeakAcid.formula)}) không thể đẩy acid mạnh hơn (${formatCompoundLabel(productStrongAcid.formula)}) ra khỏi muối khi không tạo thành kết tủa không tan trong acid mạnh.`,
        suggestion: 'Phản ứng chỉ xảy ra khi tạo kết tủa bền không tan trong acid mạnh (VD: H₂S + CuSO₄ → CuS↓ + H₂SO₄).'
      };
    }

    // No precipitate, no gas, no water, no weak acid -> No ion exchange!
    if (precipitates.length === 0 && gases.length === 0 && !hasWater && !weakAcidProduced) {
      return {
        status: 'impossible',
        title: 'Phản ứng trao đổi ion KHÔNG xảy ra',
        reason: 'Các chất sản phẩm đều là chất điện li mạnh tan hoàn toàn trong nước — không tạo thành kết tủa (↓), chất khí (↑) hay chất điện li yếu (như H₂O). Các ion chỉ tồn tại tự do trong dung dịch.',
        suggestion: 'Điều kiện phản ứng trao đổi ion trong dung dịch: sản phẩm phải có ít nhất 1 kết tủa, 1 chất khí hoặc 1 chất điện li yếu.'
      };
    }

    // Feasible ion exchange — tell the student WHY!
    const reasons = [];
    if (hasAcidR && hasBaseR && hasWater) reasons.push('phản ứng trung hòa acid – base tạo nước (H₂O)');
    if (precipitates.length) reasons.push(`tạo kết tủa ${precipitates.map((p) => p.formula + '↓').join(', ')}`);
    if (gases.length) reasons.push(`giải phóng khí ${gases.map((g) => g.formula + '↑').join(', ')}`);
    if (weakAcidProduced) reasons.push(`tạo chất điện li yếu (${weakAcidProduced.formula})`);
    if (reasons.length) {
      return {
        status: 'feasible',
        title: 'Phản ứng trao đổi ion xảy ra thuận lợi',
        reason: `Thỏa mãn điều kiện phản ứng trao đổi trong dung dịch: ${reasons.join('; ')}.`,
        suggestion: ''
      };
    }
  }

  // --------------------------------------------------------------------------
  // RULE 6: Classic Redox (Permanganate / Dichromate in Acid), Combustion & Decomposition
  // --------------------------------------------------------------------------
  if (
    (rSet.has('KMnO4') && (rSet.has('H2SO4') || rSet.has('HCl')) && (pSet.has('MnSO4') || pSet.has('MnCl2')) && pSet.has('H2O')) ||
    (rSet.has('K2Cr2O7') && (rSet.has('H2SO4') || rSet.has('HCl')) && (pSet.has('Cr2(SO4)3') || pSet.has('CrCl3')) && pSet.has('H2O'))
  ) {
    const oxLabel = rSet.has('KMnO4') ? 'potassium permanganate (KMnO₄, ion MnO₄⁻)' : 'potassium dichromate (K₂Cr₂O₇, ion Cr₂O₇²⁻)';
    return {
      status: 'feasible',
      title: 'Phản ứng oxi hóa – khử xảy ra thuận lợi trong môi trường acid',
      reason: `Chất oxi hóa mạnh ${oxLabel} trong môi trường acid dễ dàng oxi hóa chất khử (như Fe²⁺ → Fe³⁺ hoặc Cl⁻ → Cl₂), đồng thời bị khử về muối manganese(II) / chromium(III) và water (H₂O).`,
      suggestion: rSet.has('FeSO4') && rSet.has('KMnO4')
        ? 'Đây là phản ứng chuẩn độ kinh điển trong chương trình Hóa học 12 GDPT 2018 (xác định hàm lượng muối iron(II) bằng dung dịch KMnO₄ chuẩn trong môi trường H₂SO₄ loãng).'
        : ''
    };
  }
  if (rSet.has('O2') && pSet.has('CO2') && pSet.has('H2O')) {
    return {
      status: 'feasible',
      title: 'Phản ứng cháy hoàn toàn (cần khơi mào / t°)',
      reason: 'Hợp chất hữu cơ cháy hoàn toàn trong khí oxygen (O₂) tạo carbon dioxide (CO₂) và water (H₂O).',
      suggestion: 'Ghi điều kiện nhiệt độ (t°) trên mũi tên phản ứng.'
    };
  }
  if (reactants.length === 1 && products.length >= 2) {
    return {
      status: 'caution',
      title: 'Phản ứng phân hủy (thường cần nhiệt độ t° hoặc điện phân)',
      reason: 'Hệ số đã cân bằng chính xác theo bảo toàn nguyên tố.',
      suggestion: 'Đối chiếu điều kiện nhiệt phân (t°), xúc tác (xt) hoặc điện phân (đp) trong SGK GDPT 2018.'
    };
  }

  return {
    status: 'verify-conditions',
    title: 'Đã cân bằng chính xác theo định luật bảo toàn nguyên tố',
    reason: 'Chưa phát hiện dấu hiệu vi phạm các quy tắc phổ thông (dãy điện hóa, bảng tính tan, halogen).',
    suggestion: 'Hãy đối chiếu thêm điều kiện nhiệt độ (t°), áp suất (p), xúc tác (xt) hoặc hỏi Trợ lý AI nếu đây là phản ứng đặc thù.'
  };
}

// ============================================================================
// 4. MAIN EQUATION BALANCER API
// ============================================================================

function splitEquationSides(rawInput) {
  const s = String(rawInput ?? '').trim();
  if (!s) throw new Error('Hãy nhập phương trình phản ứng (VD: Fe + HCl -> FeCl2 + H2).');
  // Support ->, -->, =>, <=>, ⇌, ↔, ⇄, ⇆, →, ⟶, ⇒, ⟹, or =
  const arrowRe = /<=>|⇌|↔|⇄|⇆|-->|->|=>|⇒|⟶|⟹|→|=/;
  const match = arrowRe.exec(s);
  if (!match) {
    throw new Error('Phương trình cần có mũi tên "->" hoặc dấu "=" phân tách chất tham gia và sản phẩm.');
  }
  const arrow = match[0];
  const leftRaw = s.slice(0, match.index).trim();
  const rightRaw = s.slice(match.index + arrow.length).trim();
  if (!leftRaw || !rightRaw) {
    throw new Error('Hãy nhập đầy đủ cả vế trái (chất tham gia) và vế phải (sản phẩm).');
  }
  if (arrowRe.test(rightRaw)) {
    throw new Error('Chỉ nhập một mũi tên phản ứng trong mỗi phương trình.');
  }
  return { leftRaw, rightRaw, isReversible: arrow === '<=>' || arrow === '⇌' || arrow === '↔' || arrow === '⇄' || arrow === '⇆' };
}

function splitSpeciesTerms(sideStr) {
  // Split by '+' that is NOT part of an ion charge (like Fe^3+ or NH4+ or fe2+ + mno4-)
  const tokens = [];
  let cur = '';
  let braceDepth = 0;
  for (let i = 0; i < sideStr.length; i++) {
    const ch = sideStr[i];
    if (ch === '{') braceDepth++;
    else if (ch === '}' && braceDepth > 0) braceDepth--;

    if (ch === '+' && braceDepth === 0) {
      const prev = sideStr[i - 1] || '';
      const restAfter = sideStr.slice(i + 1);
      // An ion charge '+' is only followed by end-of-side OR whitespace + another '+' separator (never directly followed by a species like "Fe+ HCl")
      const followedByPlusOrEnd = /^\s*(?:\+|$)/.test(restAfter);
      const isChargePlus =
        prev === '^' ||
        (/[0-9A-Za-z)\]]/.test(prev) && followedByPlusOrEnd && cur.trim().length > 0 && (
          /\^\d*$/.test(cur) ||
          /^(?:NH4|H|Na|K|Ag|Li|Cu|Fe|Al|Zn|Mg|Ca|Ba|Pb|Cr|Mn|Hg|Sn)[2-7]?$/i.test(cur.trim())
        ));
      if (isChargePlus) {
        cur += ch;
        continue;
      }
      if (cur.trim()) tokens.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) tokens.push(cur.trim());
  if (!tokens.length) throw new Error('Thiếu công thức chất ở một vế của phương trình.');
  // Strip any leading user-typed stoichiometric coefficient (e.g. "2HCl" -> "HCl", "10feso4" -> "feso4")
  return tokens.map((tok) => tok.replace(/^\d+\s*(?=[A-Za-z(\[])/, ''));
}

export function balanceChemicalEquation(rawEquation) {
  const { leftRaw, rightRaw, isReversible } = splitEquationSides(rawEquation);
  const leftTerms = splitSpeciesTerms(leftRaw);
  const rightTerms = splitSpeciesTerms(rightRaw);

  if (leftTerms.length + rightTerms.length > 16) {
    throw new Error('Phương trình quá dài (tối đa 16 chất).');
  }

  let reactants = leftTerms.map((t) => parseChemicalFormula(t));
  let products = rightTerms.map((t) => parseChemicalFormula(t));

  const getMissingElements = (rs, ps) => {
    const lEls = new Set();
    const rEls = new Set();
    for (const r of rs) Object.keys(r.atoms).forEach((el) => lEls.add(el));
    for (const p of ps) Object.keys(p.atoms).forEach((el) => rEls.add(el));
    return {
      leftEls: lEls,
      rightEls: rEls,
      missingOnRight: [...lEls].filter((el) => !rEls.has(el)),
      missingOnLeft: [...rEls].filter((el) => !lEls.has(el))
    };
  };

  let elemCheck = getMissingElements(reactants, products);

  // Caps Lock recovery: e.g. "CU + HCL -> CUCL2 + H2" where "CU" strictly parsed as C + U while "CUCL2" auto-cased to CuCl2
  if (elemCheck.missingOnRight.length || elemCheck.missingOnLeft.length) {
    const hasSuspiciousCaps = [...leftTerms, ...rightTerms].some((t) => /^[A-Z]{2,}/.test(t.trim()));
    if (hasSuspiciousCaps) {
      try {
        const retryR = leftTerms.map((t) => parseChemicalFormula(t, { forceAutoCase: true }));
        const retryP = rightTerms.map((t) => parseChemicalFormula(t, { forceAutoCase: true }));
        const retryCheck = getMissingElements(retryR, retryP);
        if (!retryCheck.missingOnRight.length && !retryCheck.missingOnLeft.length) {
          reactants = retryR;
          products = retryP;
          elemCheck = retryCheck;
        }
      } catch {
        // Keep original parse error diagnostics
      }
    }
  }

  const { leftEls, missingOnRight, missingOnLeft } = elemCheck;
  if (missingOnRight.length || missingOnLeft.length) {
    const msgs = [];
    if (missingOnRight.length) msgs.push(`Vế phải đang thiếu nguyên tố: ${missingOnRight.join(', ')}`);
    if (missingOnLeft.length) msgs.push(`Vế trái đang thiếu nguyên tố: ${missingOnLeft.join(', ')}`);
    throw new Error(`Không thể cân bằng vì vi phạm bảo toàn nguyên tố. ${msgs.join('. ')}.`);
  }

  const elements = [...leftEls].sort();
  const allSpecies = [...reactants, ...products];
  const leftCount = reactants.length;
  const hasCharge = allSpecies.some((sp) => sp.charge !== 0);
  const autoCorrected = allSpecies.some((sp) => sp.autoCorrected);

  // Build integer matrix: each row is an element (+ optional charge row)
  // Reactants positive, products negative so sum(c_i * atoms) = 0
  const matrix = elements.map((el) =>
    allSpecies.map((sp, idx) => {
      const cnt = sp.atoms[el] || 0;
      return idx < leftCount ? cnt : -cnt;
    })
  );
  if (hasCharge) {
    matrix.push(allSpecies.map((sp, idx) => (idx < leftCount ? sp.charge : -sp.charge)));
  }

  const solved = solveSingleNullspaceVector(matrix);
  if (solved.status === 'multiple-solutions') {
    throw new Error('Phương trình này là tổ hợp của nhiều phản ứng độc lập nên có vô số bộ hệ số cân bằng khác nhau. Hãy tách thành từng phản ứng riêng.');
  }
  if (solved.status !== 'unique' || !solved.vector) {
    throw new Error('Không tìm được bộ hệ số nguyên dương hợp lệ (hãy kiểm tra lại công thức chất hoặc vị trí chất tham gia / sản phẩm).');
  }

  const leftCoeffs = solved.vector.slice(0, leftCount);
  const rightCoeffs = solved.vector.slice(leftCount);

  const fmtTermPlain = (sp, c) => `${c > 1 ? c : ''}${sp.normalized}`;
  const fmtTermLatex = (sp, c) => `${c > 1 ? c : ''}${sp.latex}`;

  const arrowPlain = isReversible ? ' ⇌ ' : ' → ';
  const arrowLatex = isReversible ? ' \\rightleftharpoons ' : ' \\longrightarrow ';

  const balancedPlain =
    reactants.map((sp, i) => fmtTermPlain(sp, leftCoeffs[i])).join(' + ') +
    arrowPlain +
    products.map((sp, i) => fmtTermPlain(sp, rightCoeffs[i])).join(' + ');

  const balancedLatex =
    reactants.map((sp, i) => fmtTermLatex(sp, leftCoeffs[i])).join(' + ') +
    arrowLatex +
    products.map((sp, i) => fmtTermLatex(sp, rightCoeffs[i])).join(' + ');

  // Conservation verification table
  const atomBalance = elements.map((el) => {
    const leftTotal = reactants.reduce((s, sp, i) => s + (sp.atoms[el] || 0) * leftCoeffs[i], 0);
    const rightTotal = products.reduce((s, sp, i) => s + (sp.atoms[el] || 0) * rightCoeffs[i], 0);
    const meta = ELEMENT_BY_SYMBOL.get(el);
    return {
      symbol: el,
      iupacName: meta?.iupacName || el,
      left: leftTotal,
      right: rightTotal,
      balanced: leftTotal === rightTotal
    };
  });

  const feasibility = assessReactionFeasibility(reactants, products);

  return {
    reactants: reactants.map((sp, i) => ({ ...sp, coeff: leftCoeffs[i] })),
    products: products.map((sp, i) => ({ ...sp, coeff: rightCoeffs[i] })),
    leftCoeffs,
    rightCoeffs,
    isReversible,
    autoCorrected,
    balancedPlain,
    balancedLatex,
    atomBalance,
    feasibility
  };
}

export const CHEM_EQUATION_PRESETS = Object.freeze([
  { label: 'Fe + HCl (Xảy ra)', eq: 'Fe + HCl -> FeCl2 + H2', kind: 'ok' },
  { label: 'Cu + HNO₃ đặc (Oxi hóa – khử)', eq: 'Cu + HNO3 -> Cu(NO3)2 + NO2 + H2O', kind: 'ok' },
  { label: 'Fe + HNO₃ loãng → NO', eq: 'Fe + HNO3 -> Fe(NO3)3 + NO + H2O', kind: 'ok' },
  { label: 'AgNO₃ + NaCl (Kết tủa)', eq: 'AgNO3 + NaCl -> AgCl + NaNO3', kind: 'ok' },
  { label: 'KMnO₄ + HCl', eq: 'KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O', kind: 'ok' },
  { label: 'Cu + HCl (Bẫy không xảy ra)', eq: 'Cu + HCl -> CuCl2 + H2', kind: 'trap' },
  { label: 'NaCl + KNO₃ (Bẫy trao đổi)', eq: 'NaCl + KNO3 -> NaNO3 + KCl', kind: 'trap' },
  { label: 'Ag + CuSO₄ (Bẫy điện hóa)', eq: 'Ag + CuSO4 -> Ag2SO4 + Cu', kind: 'trap' },
  { label: 'CuS + HCl (Bẫy sulfide)', eq: 'CuS + HCl -> CuCl2 + H2S', kind: 'trap' }
]);

export const MOLAR_MASS_PRESETS = Object.freeze([
  'H2SO4',
  'Fe2(SO4)3',
  'CuSO4.5H2O',
  'CH3COOC2H5',
  'KMnO4',
  'Ca3(PO4)2',
  'C6H12O6',
  '[Cu(NH3)4](OH)2'
]);

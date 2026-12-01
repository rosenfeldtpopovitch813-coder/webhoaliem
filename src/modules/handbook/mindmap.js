import katex from 'katex';
import { splitRichExamSegments, prepareExamMathForKatex } from '../../../shared/exam-rich-text.js';
import {
  MINDMAP_DIRECTIONS,
  MINDMAP_BRANCH_STYLES,
  BRANCH_STYLE_META,
  DIRECTION_META,
  MASTERY_META,
  MIN_DRAW_BRANCH_DISTANCE,
  createMindMapId,
  createDefaultMindMap,
  createEmptyMindMap,
  sanitizeMindMapDocument,
  findNodeWithMeta,
  countAllNodes,
  updateNode,
  addChildNode,
  addSiblingNode,
  deleteNode,
  toggleNodeExpand,
  setNodeMastery,
  applySoloFocus,
  collectMasteryMatches,
  expandAncestorsForFilter,
  inferDirectionFromVector,
  computeFourDirectionLayout,
  buildOutlineStructuredData,
  buildMindMapOutlineDocxBytes
} from '../../../shared/mindmap-core.js';
import { element, button } from '../../core/dom.js';
import { icon } from '../../core/icons.js';

const STORAGE_KEY = 'htvvm-handbook-mindmaps-v1';
const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_HISTORY = 50;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.5;

const COLOR_SWATCHES = [
  { label: 'Xanh dương', hex: '#0284c7' },
  { label: 'Ngọc lục', hex: '#0d9488' },
  { label: 'Hổ phách', hex: '#d97706' },
  { label: 'Tím hoa', hex: '#7c3aed' },
  { label: 'Hồng đỏ', hex: '#e11d48' },
  { label: 'Xanh lá', hex: '#16a34a' }
];

const QUICK_FORMULAS = [
  { label: 'a/b', snippet: '$\\frac{a}{b}$', title: 'Phân số' },
  { label: '√x', snippet: '$\\sqrt{x}$', title: 'Căn bậc hai' },
  { label: 'x²', snippet: '$x^2$', title: 'Số mũ' },
  { label: 'H₂O', snippet: '$\\ce{H2O}$', title: 'Công thức hóa học' },
  { label: '→', snippet: '$\\ce{A + B ->[t^\\circ] C + D}$', title: 'Phản ứng một chiều' },
  { label: '⇌', snippet: '$\\ce{A + B <=>[t^\\circ] C + D}$', title: 'Phản ứng thuận nghịch' },
  { label: 'Δ', snippet: '$\\Delta$', title: 'Delta' }
];

const QUICK_EDGE_CHIPS = [
  { label: 'H⁺, t°', value: '$H^+,\\, t^\\circ$' },
  { label: 'xt, t°', value: '$\\text{xt},\\, t^\\circ$' },
  { label: 'Điều kiện', value: 'Điều kiện' },
  { label: 'Hệ quả', value: 'Hệ quả' },
  { label: 'Hay bẫy', value: 'Hay bẫy' }
];

function cloneDoc(doc) {
  return JSON.parse(JSON.stringify(doc));
}

function isDarkTheme() {
  const t = document.documentElement.dataset.theme || 'aurora';
  return t === 'aurora' || t === 'midnight';
}

function resolveBranchColor(placed) {
  if (!placed || placed.depth === 0) return '';
  const dirMeta = DIRECTION_META[placed.direction] || DIRECTION_META.right;
  const raw = (placed.node?.style?.color || '').toLowerCase();
  const isDefaultDirColor = !raw || raw === dirMeta.color.toLowerCase();
  if (isDefaultDirColor) {
    return isDarkTheme() ? dirMeta.darkColor : dirMeta.color;
  }
  return raw;
}

function hexWithAlpha(hex, alpha = 0.16) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return `rgba(2, 132, 199, ${alpha})`;
  const num = parseInt(m[1], 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getDirectionLabel(dir, layoutMode) {
  const meta = DIRECTION_META[dir];
  if (!meta) return dir;
  return layoutMode === 'diagonal' ? meta.diagonalLabel : meta.label;
}

function isEditableTarget(target) {
  if (!target || typeof target.closest !== 'function') return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"], .mm-modal-backdrop'));
}

/**
 * Safely render mixed plain text + KaTeX math/chemistry into a DOM container.
 * Uses textContent for all prose segments (zero XSS) and KaTeX with trust: false.
 */
function renderRichMathInto(container, rawText) {
  container.replaceChildren();
  const lines = String(rawText ?? '').split(/\r?\n/);
  lines.forEach((line, lineIdx) => {
    if (lineIdx > 0) container.append(document.createElement('br'));
    const segs = splitRichExamSegments(line);
    for (const seg of segs) {
      if (seg.type === 'text') {
        container.append(document.createTextNode(seg.raw));
      } else {
        const span = document.createElement('span');
        span.className = 'mm-math';
        try {
          const prepared = prepareExamMathForKatex(seg.tex);
          span.innerHTML = katex.renderToString(prepared, {
            displayMode: false,
            throwOnError: false,
            trust: false,
            strict: 'ignore'
          });
        } catch {
          span.textContent = seg.raw;
        }
        container.append(span);
      }
    }
  });
}

function slugifyFileName(title) {
  return String(title || 'so-do-tu-duy')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 60) || 'so-do-tu-duy';
}

const SUP_MAP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', 'n': 'ⁿ' };
const SUB_MAP = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', 'n': 'ₙ', 's': 'ₛ' };

function toSub(s) { return [...s].map((c) => SUB_MAP[c] || c).join(''); }
function toSup(s) { return [...s].map((c) => SUP_MAP[c] || c).join(''); }

function formatFormulaForCanvas(rawText) {
  return String(rawText ?? '')
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\$([^$\n]+?)\$/g, '$1')
    .replace(/\\ce\{((?:[^{}]|\{[^{}]*\})*)\}/g, (_m, inner) => {
      const cleanedCond = (cond) => cond
        .replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, '$1')
        .replace(/([A-Za-z)])(\d+)/g, (_m3, b, n) => b + toSub(n))
        .replace(/\^\\circ|\\circ/g, '°')
        .replace(/\^([0-9+\-])/g, (_m3, g) => toSup(g))
        .replace(/\\,/g, ' ')
        .replace(/[{}]/g, '')
        .trim();
      return inner
        .replace(/<=>\[([^\]]*)\]/g, (_m2, c) => ` ⇌(${cleanedCond(c)}) `)
        .replace(/<=>/g, ' ⇌ ')
        .replace(/->\[([^\]]*)\]/g, (_m2, c) => ` →(${cleanedCond(c)}) `)
        .replace(/->/g, ' → ')
        .replace(/([A-Za-z)\]])(\d+)/g, (_m2, base, num) => base + toSub(num));
    })
    .replace(/\\xrightarrow\{([^{}]*)\}/g, (_m, c) => ` →(${c.replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\^\\circ|\\circ/g, '°')}) `)
    .replace(/\\xrightleftharpoons\{([^{}]*)\}/g, (_m, c) => ` ⇌(${c.replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\^\\circ|\\circ/g, '°')}) `)
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\\mathrm\{([^{}]*)\}/g, '$1')
    .replace(/\^\\circ|\\circ/g, '°')
    .replace(/\\ge/g, '≥')
    .replace(/\\le/g, '≤')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\pi/g, 'π')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\,|\\;|\\!/g, ' ')
    .replace(/\^\{([^{}]+)\}/g, (_m, g) => toSup(g))
    .replace(/\^([0-9+\-n])/g, (_m, g) => toSup(g))
    .replace(/_\{([^{}]+)\}/g, (_m, g) => toSub(g))
    .replace(/_([0-9ns])/g, (_m, g) => toSub(g))
    .replace(/\\([A-Za-z]+)/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function buildOutlinePlainText(doc, { showEdgeLabels = true, showMastery = true } = {}) {
  const data = buildOutlineStructuredData(doc);
  const lines = [
    'ĐỀ CƯƠNG TỔNG HỢP KIẾN THỨC',
    formatFormulaForCanvas(data.rootText),
    '========================================',
    ''
  ];
  for (const sec of data.sections) {
    const secEdge = showEdgeLabels && sec.edgeLabel ? ` (${formatFormulaForCanvas(sec.edgeLabel)})` : '';
    const secMas = showMastery && sec.mastery !== 'none' && MASTERY_META[sec.mastery]?.short ? ` [${MASTERY_META[sec.mastery].short}]` : '';
    lines.push(`${sec.roman}. Hướng ${sec.dirLabel}: ${formatFormulaForCanvas(sec.headingText)}${secEdge}${secMas}`);
    if (!sec.items.length) {
      lines.push('   (Chưa có nhánh con)');
    } else {
      for (const it of sec.items) {
        const indent = '   '.repeat(it.level);
        const edge = showEdgeLabels && it.edgeLabel ? `[${formatFormulaForCanvas(it.edgeLabel)}] ` : '';
        const mas = showMastery && it.mastery !== 'none' && MASTERY_META[it.mastery]?.short ? ` [${MASTERY_META[it.mastery].short}]` : '';
        lines.push(`${indent}${it.marker} ${edge}${formatFormulaForCanvas(it.text)}${mas}`);
      }
    }
    lines.push('');
  }
  return lines.join('\n').trim() + '\n';
}

function loadSavedMaps() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const def = createDefaultMindMap();
      return { activeMapId: def.id, maps: [def] };
    }
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed?.maps) ? parsed.maps : [];
    const maps = [];
    for (const item of list.slice(0, 30)) {
      try { maps.push(sanitizeMindMapDocument(item)); } catch {}
    }
    if (!maps.length) {
      const def = createDefaultMindMap();
      return { activeMapId: def.id, maps: [def] };
    }
    const activeMapId = maps.some((m) => m.id === parsed?.activeMapId) ? parsed.activeMapId : maps[0].id;
    return { activeMapId, maps };
  } catch {
    const def = createDefaultMindMap();
    return { activeMapId: def.id, maps: [def] };
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapCanvasLines(ctx, text, maxWidth) {
  const out = [];
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const words = rawLine.trim().split(/\s+/).filter(Boolean);
    if (!words.length) { out.push(''); continue; }
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = `${cur} ${words[i]}`;
      if (ctx.measureText(next).width <= maxWidth) {
        cur = next;
      } else {
        out.push(cur);
        cur = words[i];
      }
    }
    out.push(cur);
  }
  return out.length ? out : [''];
}

function renderMindMapToCanvas(doc, layout, { scale = 2, printLight = false } = {}) {
  const styles = getComputedStyle(document.documentElement);
  const bg = printLight ? '#ffffff' : (styles.getPropertyValue('--bg').trim() || '#0f172a');
  const panel = printLight ? '#f8fafc' : (styles.getPropertyValue('--panel').trim() || '#1e293b');
  const textCol = printLight ? '#0f172a' : (styles.getPropertyValue('--text').trim() || '#f8fafc');
  const mutedCol = printLight ? '#475569' : (styles.getPropertyValue('--muted').trim() || '#94a3b8');
  const strokeCol = printLight ? '#cbd5e1' : (styles.getPropertyValue('--stroke').trim() || 'rgba(148,163,184,0.35)');
  const accent = styles.getPropertyValue('--accent').trim() || '#0284c7';
  const accentText = styles.getPropertyValue('--accent-text').trim() || '#ffffff';

  const pad = 64;
  const headerH = 44;
  const worldW = Math.max(420, layout.bounds.width + pad * 2);
  const worldH = Math.max(300, layout.bounds.height + pad * 2 + headerH);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(worldW * scale);
  canvas.height = Math.round(worldH * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, worldW, worldH);

  ctx.fillStyle = printLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(148, 163, 184, 0.14)';
  for (let gx = 20; gx < worldW; gx += 28) {
    for (let gy = 20; gy < worldH; gy += 28) {
      ctx.fillRect(gx, gy, 1.4, 1.4);
    }
  }

  ctx.fillStyle = textCol;
  ctx.font = '700 16px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(doc.title || 'Sơ đồ tư duy 4 hướng', 24, 24);
  ctx.fillStyle = mutedCol;
  ctx.font = '500 11px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`HTVVM Studio · ${new Date().toLocaleDateString('vi-VN')}`, worldW - 24, 24);

  const offsetX = pad - layout.bounds.minX;
  const offsetY = pad + headerH - layout.bounds.minY;
  ctx.save();
  ctx.translate(offsetX, offsetY);

  // Edges
  for (const edge of layout.edges) {
    const targetPlaced = layout.nodeMap.get(edge.toId);
    const col = printLight
      ? (targetPlaced?.node?.style?.color || DIRECTION_META[edge.direction]?.color || '#0284c7')
      : (resolveBranchColor(targetPlaced) || edge.color || '#0284c7');
    ctx.strokeStyle = col;
    ctx.lineWidth = targetPlaced && targetPlaced.depth === 1 ? 3 : 2.1;
    ctx.lineCap = 'round';
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(edge.startX, edge.startY);
    ctx.bezierCurveTo(edge.c1x, edge.c1y, edge.c2x, edge.c2y, edge.endX, edge.endY);
    ctx.stroke();

    if (edge.label) {
      const labelTxt = formatFormulaForCanvas(edge.label);
      ctx.font = '600 11px "Be Vietnam Pro", system-ui, sans-serif';
      const tw = ctx.measureText(labelTxt).width;
      const pw = tw + 14;
      const ph = 20;
      drawRoundedRect(ctx, edge.midX - pw / 2, edge.midY - ph / 2, pw, ph, 10);
      ctx.fillStyle = panel;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = textCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelTxt, edge.midX, edge.midY + 0.5);
    }
  }

  // Nodes (all 6 variants: box, pill, card, soft, dashed, line)
  for (const placed of layout.nodes) {
    const rawVar = placed.node.style?.variant;
    const effectiveVariant = placed.depth === 0
      ? (rawVar && rawVar !== 'inherit' && rawVar !== 'line' ? rawVar : 'box')
      : (rawVar && rawVar !== 'inherit' ? rawVar : doc.branchStyle);
    const branchColor = printLight
      ? (placed.node?.style?.color || DIRECTION_META[placed.direction]?.color || accent)
      : (resolveBranchColor(placed) || accent);
    const labelText = formatFormulaForCanvas(placed.node.text);
    ctx.setLineDash([]);

    if (placed.depth === 0) {
      const r = effectiveVariant === 'pill' ? placed.h / 2 : 16;
      drawRoundedRect(ctx, placed.left, placed.top, placed.w, placed.h, r);
      ctx.fillStyle = accent;
      ctx.fill();
      if (effectiveVariant === 'dashed') ctx.setLineDash([6, 4]);
      ctx.strokeStyle = printLight ? 'rgba(15,23,42,0.22)' : 'rgba(255,255,255,0.24)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (effectiveVariant === 'line') {
      ctx.strokeStyle = branchColor;
      ctx.lineWidth = placed.depth === 1 ? 3 : 2.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(placed.left, placed.bottom - 2);
      ctx.lineTo(placed.right, placed.bottom - 2);
      ctx.stroke();
    } else if (effectiveVariant === 'pill') {
      drawRoundedRect(ctx, placed.left, placed.top, placed.w, placed.h, placed.h / 2);
      ctx.fillStyle = hexWithAlpha(branchColor, printLight ? 0.12 : 0.18);
      ctx.fill();
      ctx.strokeStyle = branchColor;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (effectiveVariant === 'card') {
      drawRoundedRect(ctx, placed.left, placed.top, placed.w, placed.h, 10);
      ctx.fillStyle = panel;
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1;
      ctx.stroke();
      // Accent bar on incoming edge side
      ctx.fillStyle = branchColor;
      if (placed.visualSide === 'left') {
        drawRoundedRect(ctx, placed.right - 5, placed.top, 5, placed.h, 3);
      } else if (placed.visualSide === 'top') {
        drawRoundedRect(ctx, placed.left, placed.bottom - 4, placed.w, 4, 2);
      } else if (placed.visualSide === 'bottom') {
        drawRoundedRect(ctx, placed.left, placed.top, placed.w, 4, 2);
      } else {
        drawRoundedRect(ctx, placed.left, placed.top, 5, placed.h, 3);
      }
      ctx.fill();
    } else if (effectiveVariant === 'soft') {
      drawRoundedRect(ctx, placed.left, placed.top, placed.w, placed.h, 12);
      ctx.fillStyle = hexWithAlpha(branchColor, printLight ? 0.15 : 0.22);
      ctx.fill();
    } else if (effectiveVariant === 'dashed') {
      drawRoundedRect(ctx, placed.left, placed.top, placed.w, placed.h, 12);
      ctx.fillStyle = panel;
      ctx.fill();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = branchColor;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      drawRoundedRect(ctx, placed.left, placed.top, placed.w, placed.h, 12);
      ctx.fillStyle = panel;
      ctx.fill();
      ctx.strokeStyle = branchColor;
      ctx.lineWidth = placed.depth === 1 ? 2.2 : 1.5;
      ctx.stroke();
    }

    if (placed.depth >= 1 && placed.node.mastery && placed.node.mastery !== 'none') {
      const mCol = MASTERY_META[placed.node.mastery]?.color;
      if (mCol) {
        ctx.fillStyle = mCol;
        ctx.beginPath();
        ctx.arc(placed.right - 9, placed.top + 9, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = placed.depth === 0 ? accentText : textCol;
    ctx.font = placed.depth === 0
      ? '700 14px "Be Vietnam Pro", system-ui, sans-serif'
      : (placed.depth === 1 ? '700 13px "Be Vietnam Pro", system-ui, sans-serif' : '500 12.5px "Be Vietnam Pro", system-ui, sans-serif');
    ctx.textAlign = placed.depth === 0 ? 'center' : 'left';
    ctx.textBaseline = 'middle';
    const maxTextW = Math.max(60, placed.w - 28);
    const lines = wrapCanvasLines(ctx, labelText, maxTextW);
    const lineH = placed.depth === 0 ? 18 : 16.5;
    const totalH = lines.length * lineH;
    const startY = placed.y - totalH / 2 + lineH / 2 - (effectiveVariant === 'line' ? 2 : 0);
    const textX = placed.depth === 0 ? placed.x : placed.left + 14;
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, textX, startY + idx * lineH, maxTextW);
    });

    if (placed.hiddenCount > 0) {
      const badgeTxt = `+${placed.hiddenCount}`;
      ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
      const bw = Math.max(24, ctx.measureText(badgeTxt).width + 10);
      const bx = placed.visualSide === 'left' ? placed.left - bw - 4 : placed.right + 4;
      const by = placed.y - 9;
      drawRoundedRect(ctx, bx, by, bw, 18, 9);
      ctx.fillStyle = branchColor;
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(badgeTxt, bx + bw / 2, by + 9.5);
    }
  }

  ctx.restore();
  return canvas;
}

/**
 * Render multi-page A4 Portrait Study Outline onto high-DPI canvases so Vietnamese
 * diacritics and chemical/math formulas print crystal-clear in jsPDF.
 */
function renderOutlinePagesToCanvases(doc, { showEdgeLabels = true, showMastery = true, scale = 2.2 } = {}) {
  const data = buildOutlineStructuredData(doc);
  const pageW = 794;  // A4 @ 96dpi width
  const pageH = 1123; // A4 @ 96dpi height
  const marginX = 62;
  const topMargin = 58;
  const bottomLimit = pageH - 58;
  const contentW = pageW - marginX * 2;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');

  // Build flat drawable operations with exact heights for clean multi-page pagination
  const ops = [];
  ops.push({ kind: 'doc-header', height: 92 });

  for (const sec of data.sections) {
    const secTitle = `${sec.roman}. Hướng ${sec.dirLabel}: ${formatFormulaForCanvas(sec.headingText)}`;
    const secEdge = showEdgeLabels && sec.edgeLabel ? ` (${formatFormulaForCanvas(sec.edgeLabel)})` : '';
    const secMastery = showMastery && sec.mastery !== 'none' ? MASTERY_META[sec.mastery]?.short || '' : '';
    mCtx.font = '700 15.5px "Be Vietnam Pro", "Times New Roman", sans-serif';
    const secLines = wrapCanvasLines(mCtx, secTitle + secEdge, contentW - (secMastery ? 95 : 16));
    ops.push({
      kind: 'section-head',
      color: sec.color || '#0284c7',
      lines: secLines,
      mastery: sec.mastery,
      masteryLabel: secMastery,
      height: secLines.length * 22 + 22
    });

    if (!sec.items.length) {
      ops.push({
        kind: 'empty-note',
        text: '(Chưa có nhánh con trong phần này)',
        height: 28
      });
      continue;
    }

    for (const item of sec.items) {
      const indentPx = Math.min(140, (item.level - 1) * 26 + 10);
      const isLevel1 = item.level === 1;
      mCtx.font = `${isLevel1 ? '600' : '400'} 13.5px "Be Vietnam Pro", "Times New Roman", sans-serif`;
      const edgePart = showEdgeLabels && item.edgeLabel ? `[${formatFormulaForCanvas(item.edgeLabel)}] ` : '';
      const masShort = showMastery && item.mastery !== 'none' ? (MASTERY_META[item.mastery]?.short || '') : '';
      const fullTxt = `${item.marker} ${edgePart}${formatFormulaForCanvas(item.text)}${masShort ? `  [${masShort}]` : ''}`;
      const wrapped = wrapCanvasLines(mCtx, fullTxt, contentW - indentPx - 8);
      ops.push({
        kind: 'item',
        indentPx,
        isLevel1,
        color: sec.color || '#0284c7',
        mastery: item.mastery,
        lines: wrapped,
        height: wrapped.length * 20.5 + (isLevel1 ? 9 : 5)
      });
    }
    ops.push({ kind: 'spacer', height: 10 });
  }

  // Paginate ops across A4 pages (keeping section-head attached to its first item)
  const pages = [[]];
  let curY = topMargin;
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    const nextOp = ops[i + 1];
    const needed = op.kind === 'section-head' && nextOp ? op.height + nextOp.height : op.height;
    if (curY + needed > bottomLimit && pages[pages.length - 1].length > 0) {
      pages.push([]);
      curY = topMargin;
    }
    pages[pages.length - 1].push(op);
    curY += op.height;
  }

  const dateStr = new Date(data.updatedAt).toLocaleDateString('vi-VN');
  return pages.map((pageOps, pageIdx) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(pageW * scale);
    canvas.height = Math.round(pageH * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pageW, pageH);

    let y = topMargin;
    for (const op of pageOps) {
      if (op.kind === 'doc-header') {
        ctx.fillStyle = '#64748b';
        ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('ĐỀ CƯƠNG TỔNG HỢP KIẾN THỨC · HTVVM STUDIO', pageW / 2, y);

        ctx.fillStyle = '#0f172a';
        ctx.font = '800 20px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.fillText(formatFormulaForCanvas(data.rootText).slice(0, 75), pageW / 2, y + 20, contentW);

        ctx.fillStyle = '#64748b';
        ctx.font = '500 11.5px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.fillText(`Tổng số ${data.totalNodes} mục · Ngày xuất: ${dateStr}`, pageW / 2, y + 50);

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(marginX, y + 74);
        ctx.lineTo(pageW - marginX, y + 74);
        ctx.stroke();
        y += op.height;
      } else if (op.kind === 'section-head') {
        y += 8;
        drawRoundedRect(ctx, marginX, y, contentW, op.lines.length * 22 + 10, 7);
        ctx.fillStyle = hexWithAlpha(op.color, 0.1);
        ctx.fill();
        ctx.fillStyle = op.color;
        drawRoundedRect(ctx, marginX, y, 4.5, op.lines.length * 22 + 10, 2.5);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.font = '700 15px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        op.lines.forEach((ln, idx) => {
          ctx.fillText(ln, marginX + 14, y + 6 + idx * 22);
        });

        if (op.masteryLabel) {
          const mCol = MASTERY_META[op.mastery]?.color || '#475569';
          ctx.font = '700 10.5px "Be Vietnam Pro", system-ui, sans-serif';
          const bw = ctx.measureText(op.masteryLabel).width + 14;
          drawRoundedRect(ctx, pageW - marginX - bw - 8, y + 6, bw, 20, 10);
          ctx.fillStyle = mCol;
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.fillText(op.masteryLabel, pageW - marginX - bw / 2 - 8, y + 10);
        }
        y += op.height - 8;
      } else if (op.kind === 'empty-note') {
        ctx.fillStyle = '#64748b';
        ctx.font = 'italic 12.5px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(op.text, marginX + 16, y + 4);
        y += op.height;
      } else if (op.kind === 'item') {
        if (op.isLevel1) y += 4;
        ctx.fillStyle = '#0f172a';
        ctx.font = `${op.isLevel1 ? '600' : '400'} 13.5px "Be Vietnam Pro", system-ui, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        op.lines.forEach((ln, idx) => {
          const lx = marginX + op.indentPx + (idx > 0 ? 16 : 0);
          ctx.fillText(ln, lx, y + idx * 20.5, contentW - op.indentPx - (idx > 0 ? 16 : 0));
        });
        y += op.height - (op.isLevel1 ? 4 : 0);
      } else if (op.kind === 'spacer') {
        y += op.height;
      }
    }

    // Footer
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(marginX, pageH - 42);
    ctx.lineTo(pageW - marginX, pageH - 42);
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '500 10.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(data.title, marginX, pageH - 26);
    ctx.textAlign = 'right';
    ctx.fillText(`Trang ${pageIdx + 1} / ${pages.length}`, pageW - marginX, pageH - 26);

    return canvas;
  });
}

export function mountMindMapTab(host) {
  const initialStore = loadSavedMaps();
  let savedMaps = initialStore.maps;
  let activeMapId = initialStore.activeMapId;
  let doc = cloneDoc(savedMaps.find((m) => m.id === activeMapId) || savedMaps[0]);

  let undoStack = [];
  let redoStack = [];
  let selectedId = 'root';
  let drawBranchMode = false;
  let soloFocusMode = false;
  let soloFocusDir = 'right';
  let activeRecallMode = false;
  const revealedIds = new Set();
  let masteryFilter = 'all';
  let isFullscreen = false;

  // Viewport transform state
  let tx = 0;
  let ty = 0;
  let zoom = 1;
  let currentLayout = computeFourDirectionLayout(doc);
  const measuredSizes = new Map();
  let measurePassCount = 0;
  let rafMeasureId = 0;
  let needsInitialFit = true;

  // Active interaction states
  let isSpaceDown = false;
  let spacePanUsed = false;
  let panDrag = null;
  let drawGesture = null;
  let suppressNextClick = false;
  const activeTouches = new Map();
  let pinchState = null;

  let activeEditor = null; // { type: 'node' | 'edge', nodeId, el, commit }
  let activeModal = null;
  let saveTimer = 0;
  let statusTimer = 0;

  // Build root workspace
  const shell = element('div', 'mm-shell');
  const toolbar = element('div', 'mm-toolbar');
  const row1 = element('div', 'mm-toolbar-row');
  const row2 = element('div', 'mm-toolbar-row mm-toolbar-row--sub');

  // ============================================================================
  // ROW 1: SƠ ĐỒ · BỐ CỤC · 6 KIỂU HỘP · THÊM NHÁNH · ĐỀ CƯƠNG (WORD/PDF) · XUẤT SƠ ĐỒ
  // ============================================================================

  const mapGroup = element('div', 'mm-group');
  const mapSelect = document.createElement('select');
  mapSelect.className = 'mm-select';
  mapSelect.setAttribute('aria-label', 'Chọn sơ đồ tư duy');

  const newMapBtn = button('', 'mm-btn', () => openTextPromptModal({
    title: 'Tạo sơ đồ tư duy mới',
    label: 'Tên chủ đề trung tâm',
    initialValue: 'Chủ đề ôn tập mới',
    confirmLabel: 'Tạo sơ đồ',
    onConfirm: (title) => {
      const fresh = createEmptyMindMap(title);
      savedMaps.unshift(fresh);
      switchActiveMap(fresh.id, true);
      showStatus(`Đã tạo "${fresh.title}"`);
    }
  }));
  newMapBtn.append(icon('plus', 15), element('span', 'mm-btn-label', 'Mới'));
  newMapBtn.title = 'Tạo một sơ đồ tư duy 4 hướng mới';

  const renameMapBtn = button('', 'mm-btn mm-btn--icon', () => openTextPromptModal({
    title: 'Đổi tên sơ đồ',
    label: 'Tên hiển thị của sơ đồ',
    initialValue: doc.title,
    confirmLabel: 'Lưu tên',
    onConfirm: (title) => {
      commitMutation((cur) => ({ ...cur, title: title.slice(0, 120) || cur.title, updatedAt: Date.now() }));
      showStatus('Đã đổi tên sơ đồ');
    }
  }));
  renameMapBtn.append(icon('edit', 15));
  renameMapBtn.title = 'Đổi tên sơ đồ';

  const dupMapBtn = button('', 'mm-btn mm-btn--icon', () => {
    const copy = cloneDoc(doc);
    copy.id = createMindMapId('mm');
    copy.title = `${doc.title} (bản sao)`.slice(0, 120);
    copy.updatedAt = Date.now();
    savedMaps.unshift(copy);
    switchActiveMap(copy.id, true);
    showStatus('Đã nhân bản sơ đồ');
  });
  dupMapBtn.append(icon('copy', 15));
  dupMapBtn.title = 'Nhân bản sơ đồ hiện tại';

  const delMapBtn = button('', 'mm-btn mm-btn--icon mm-btn--danger', () => {
    if (savedMaps.length <= 1) {
      const resetDoc = createEmptyMindMap('Sơ đồ tư duy mới');
      savedMaps = [resetDoc];
      switchActiveMap(resetDoc.id, true);
      showStatus('Đã làm mới sơ đồ trống');
      return;
    }
    savedMaps = savedMaps.filter((m) => m.id !== activeMapId);
    switchActiveMap(savedMaps[0].id, true);
    showStatus('Đã xóa sơ đồ');
  });
  delMapBtn.append(icon('trash', 15));
  delMapBtn.title = 'Xóa sơ đồ hiện tại';

  mapGroup.append(mapSelect, newMapBtn, renameMapBtn, dupMapBtn, delMapBtn);

  // Center controls: Layout segmented switch + 6 Box Style Picker + Quick Add Child + Draw Pen
  const buildGroup = element('div', 'mm-group');

  const layoutSeg = element('div', 'mm-seg');
  const crossLayoutBtn = button('Chữ thập', 'mm-seg-btn', () => setLayoutMode('cross'));
  crossLayoutBtn.title = '4 hướng Trên – Phải – Dưới – Trái';
  const diagLayoutBtn = button('4 góc chéo', 'mm-seg-btn', () => setLayoutMode('diagonal'));
  diagLayoutBtn.title = '4 góc chéo (Đông Bắc – Đông Nam – Tây Nam – Tây Bắc)';
  layoutSeg.append(crossLayoutBtn, diagLayoutBtn);

  function setLayoutMode(mode) {
    if (doc.layoutMode === mode) return;
    closeAllPopovers();
    commitMutation((cur) => ({ ...cur, layoutMode: mode, updatedAt: Date.now() }));
    measuredSizes.clear();
    needsInitialFit = true;
    renderAll();
    showStatus(mode === 'diagonal' ? 'Bố cục: 4 góc chéo' : 'Bố cục: Chữ thập 4 hướng');
  }

  // Visual 6-Box-Style Picker Dropdown
  const stylePickerWrap = element('div', 'mm-menu-wrap');
  const stylePickerBtn = button('', 'mm-btn', (e) => {
    e.stopPropagation();
    const open = styleMenu.hidden;
    closeAllPopovers();
    styleMenu.hidden = !open;
  });
  stylePickerBtn.title = 'Chọn kiểu khung hiển thị cho các nhánh (6 kiểu)';

  const styleMenu = element('div', 'mm-dropdown mm-style-dropdown');
  styleMenu.hidden = true;
  const styleMenuButtons = new Map();
  for (const styleId of MINDMAP_BRANCH_STYLES) {
    const meta = BRANCH_STYLE_META[styleId];
    const item = button('', 'mm-style-option', () => {
      styleMenu.hidden = true;
      commitMutation((cur) => ({ ...cur, branchStyle: styleId, updatedAt: Date.now() }));
      measuredSizes.clear();
      renderAll();
      showStatus(`Kiểu hộp nhánh: ${meta.label}`);
    });
    const sample = element('span', `mm-style-preview mm-style-preview--${styleId}`, 'Abc');
    const copy = element('div', 'mm-style-copy');
    copy.append(element('strong', '', meta.label), element('small', '', meta.desc));
    item.append(sample, copy);
    styleMenuButtons.set(styleId, item);
    styleMenu.append(item);
  }
  stylePickerWrap.append(stylePickerBtn, styleMenu);

  const quickAddChildBtn = button('', 'mm-btn', () => {
    createChildAndEdit(selectedId || 'root');
  });
  quickAddChildBtn.append(icon('plus', 15), element('span', 'mm-btn-label', 'Thêm nhánh'));
  quickAddChildBtn.title = 'Thêm nhánh con vào mục đang chọn (phím Tab)';

  const drawModeBtn = button('', 'mm-btn mm-btn--draw', () => {
    drawBranchMode = !drawBranchMode;
    syncToolbarState();
    stage.classList.toggle('is-draw-mode', drawBranchMode);
    showStatus(drawBranchMode
      ? 'Bút kéo nhánh BẬT: Kéo từ bất kỳ nút nào ra ngoài để tự uốn thành nhánh mới!'
      : 'Đã tắt Bút kéo nhánh (bạn vẫn có thể bấm hoặc kéo từ nút + trên mép hộp)');
  });
  drawModeBtn.append(icon('pen', 15), element('span', 'mm-btn-label', 'Kéo vẽ nhánh'));
  drawModeBtn.title = 'Đặt trỏ lên nút bất kỳ rồi kéo ra để vẽ nhánh mới';

  buildGroup.append(layoutSeg, stylePickerWrap, quickAddChildBtn, drawModeBtn);

  // Right Row 1: Prominent Outline (Word/PDF) button + Export Diagram menu
  const outputGroup = element('div', 'mm-group');
  const outlinePrimaryBtn = button('', 'mm-btn mm-btn--accent', () => {
    closeAllPopovers();
    openOutlineModal();
  });
  outlinePrimaryBtn.append(icon('file-text', 15), element('span', 'mm-btn-label', 'Đề cương Word / PDF'));
  outlinePrimaryBtn.title = 'Xem đề cương ôn tập khổ A4 và tải file Word (.docx) hoặc PDF';

  const exportWrap = element('div', 'mm-menu-wrap');
  const exportToggleBtn = button('', 'mm-btn', (e) => {
    e.stopPropagation();
    const open = exportMenu.hidden;
    closeAllPopovers();
    exportMenu.hidden = !open;
  });
  exportToggleBtn.append(icon('download', 15), element('span', 'mm-btn-label', 'Tệp sơ đồ ▾'));
  exportToggleBtn.title = 'Xuất ảnh sơ đồ PNG, sơ đồ PDF hoặc Lưu/Mở tệp JSON';

  const exportMenu = element('div', 'mm-dropdown');
  exportMenu.hidden = true;
  const exportActions = [
    ['Xuất ảnh sơ đồ PNG (2x sắc nét)', () => exportAsPng()],
    ['Xuất bản vẽ sơ đồ PDF (khổ A4)', () => exportDiagramAsPdf()],
    ['Lưu tệp dự phòng (.json)', () => exportAsJson()],
    ['Mở tệp sơ đồ (.json)…', () => importFileInput.click()]
  ];
  for (const [label, handler] of exportActions) {
    exportMenu.append(button(label, 'mm-dropdown-item', () => {
      exportMenu.hidden = true;
      handler();
    }));
  }

  const importFileInput = document.createElement('input');
  importFileInput.type = 'file';
  importFileInput.accept = '.json,application/json';
  importFileInput.hidden = true;
  importFileInput.addEventListener('change', () => {
    const file = importFileInput.files?.[0];
    importFileInput.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showStatus('Tệp JSON quá lớn (tối đa 2MB).', true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const clean = sanitizeMindMapDocument(parsed);
        if (savedMaps.some((m) => m.id === clean.id)) {
          clean.id = createMindMapId('mm');
        }
        savedMaps.unshift(clean);
        switchActiveMap(clean.id, true);
        showStatus(`Đã mở sơ đồ "${clean.title}" (${countAllNodes(clean.root)} mục)`);
      } catch (err) {
        showStatus(`Không thể đọc tệp JSON: ${err?.message || 'Sai định dạng.'}`, true);
      }
    };
    reader.readAsText(file);
  });

  exportWrap.append(exportToggleBtn, exportMenu, importFileInput);
  outputGroup.append(outlinePrimaryBtn, exportWrap);
  row1.append(mapGroup, buildGroup, outputGroup);

  // ============================================================================
  // ROW 2: LỌC MỨC ĐỘ THUỘC · CHẾ ĐỘ ÔN TẬP · HOÀN TÁC / PHÍM TẮT / TOÀN KHUNG
  // ============================================================================

  const filterGroup = element('div', 'mm-group mm-filter-group');
  const filterButtons = new Map();
  for (const [key, label] of [['all', 'Tất cả'], ['red', 'Hay quên'], ['yellow', 'Lơ mơ'], ['green', 'Đã thuộc']]) {
    const b = button('', `mm-filter-pill mm-filter-pill--${key}`, () => {
      masteryFilter = key;
      if (key !== 'all') {
        const { ancestorIds } = collectMasteryMatches(doc.root, key);
        if (ancestorIds.size) {
          doc = expandAncestorsForFilter(doc, ancestorIds);
        }
      }
      syncToolbarState();
      renderAll();
    });
    if (key !== 'all') b.append(element('span', `mm-dot mm-dot--${key}`));
    const textSpan = element('span', '', label);
    const countSpan = element('span', 'mm-filter-count', '0');
    b.append(textSpan, countSpan);
    filterButtons.set(key, { btn: b, countSpan });
    filterGroup.append(b);
  }

  const studyGroup = element('div', 'mm-group');
  const soloBtn = button('', 'mm-btn mm-btn--compact', () => {
    soloFocusMode = !soloFocusMode;
    if (soloFocusMode) {
      const selMeta = findNodeWithMeta(doc.root, selectedId);
      soloFocusDir = selMeta && selMeta.node.direction !== 'center' ? selMeta.node.direction : 'right';
      commitMutation((cur) => applySoloFocus(cur, soloFocusDir));
      requestAnimationFrame(() => focusOnDirection(soloFocusDir));
      showStatus(`Tiêu điểm: đang tập trung hướng ${getDirectionLabel(soloFocusDir, doc.layoutMode)}`);
    } else {
      commitMutation((cur) => ({
        ...cur,
        updatedAt: Date.now(),
        root: {
          ...cur.root,
          children: cur.root.children.map((b) => ({ ...b, isExpanded: true }))
        }
      }));
      requestAnimationFrame(() => fitToView());
      showStatus('Đã mở lại đủ 4 hướng');
    }
    syncToolbarState();
  });
  soloBtn.append(icon('target', 14), element('span', '', 'Tiêu điểm 1 hướng'));
  soloBtn.title = 'Tự động thu gọn 3 hướng kia để chỉ tập trung vào 1 hướng đang học';

  const recallBtn = button('', 'mm-btn mm-btn--compact', () => {
    activeRecallMode = !activeRecallMode;
    revealedIds.clear();
    if (activeRecallMode) {
      commitAndCloseEditor();
      showStatus('Dò bài BẬT: Bấm vào từng thẻ mờ để lật kiểm tra kiến thức');
    } else {
      showStatus('Đã tắt chế độ Dò bài');
    }
    syncToolbarState();
    renderAll();
  });
  recallBtn.append(icon('eye-off', 14), element('span', '', 'Dò bài'));
  recallBtn.title = 'Che chữ các nhánh con để tự nhẩm lại kiến thức (Active Recall)';

  const studyContextBar = element('div', 'mm-group mm-study-context');
  studyContextBar.hidden = true;
  studyGroup.append(soloBtn, recallBtn, studyContextBar);

  const utilGroup = element('div', 'mm-group');
  const undoBtn = button('', 'mm-btn mm-btn--icon mm-btn--compact', () => performUndo());
  undoBtn.append(icon('undo', 14));
  undoBtn.title = 'Hoàn tác (Ctrl+Z)';

  const redoBtn = button('', 'mm-btn mm-btn--icon mm-btn--compact', () => performRedo());
  redoBtn.append(icon('redo', 14));
  redoBtn.title = 'Làm lại (Ctrl+Y)';

  const helpWrap = element('div', 'mm-menu-wrap');
  const helpBtn = button('', 'mm-btn mm-btn--icon mm-btn--compact', (e) => {
    e.stopPropagation();
    const open = helpPopover.hidden;
    closeAllPopovers();
    helpPopover.hidden = !open;
  });
  helpBtn.append(icon('help', 14));
  helpBtn.title = 'Bảng phím tắt & mẹo sử dụng nhanh';

  const helpPopover = element('div', 'mm-help-popover');
  helpPopover.hidden = true;
  const helpTitle = element('strong', 'mm-help-title', 'Thao tác nhanh dễ nhớ');
  const helpList = element('ul', 'mm-help-list');
  for (const [k, desc] of [
    ['Bấm / Kéo +', 'Bấm dấu + để thêm nhánh con, hoặc kéo dấu + ra xa để vẽ nhánh'],
    ['Nhấp đúp hộp', 'Mở khung sửa chữ & chèn nhanh công thức Hóa – Toán – Lý'],
    ['Nhấp đúp dây', 'Viết điều kiện / ghi chú đè lên đường nối'],
    ['Tab / Enter', 'Tab: thêm nhánh con · Enter: thêm nhánh ngang hàng'],
    ['Space', 'Đóng / mở nhánh con (giữ Space + kéo chuột để trượt nền)'],
    ['1 / 2 / 3 / 0', 'Đánh dấu Đỏ (Hay quên) · Vàng (Lơ mơ) · Xanh (Đã thuộc)'],
    ['Delete', 'Xóa nhánh đang chọn'],
    ['Ctrl+Z / Ctrl+Y', 'Hoàn tác / Làm lại (50 bước)']
  ]) {
    const li = element('li', '');
    li.append(element('kbd', '', k), element('span', '', desc));
    helpList.append(li);
  }
  helpPopover.append(helpTitle, helpList);
  helpWrap.append(helpBtn, helpPopover);

  const fullscreenBtn = button('', 'mm-btn mm-btn--icon mm-btn--compact', () => {
    isFullscreen = !isFullscreen;
    shell.classList.toggle('is-fullscreen', isFullscreen);
    fullscreenBtn.classList.toggle('is-active', isFullscreen);
    requestAnimationFrame(() => fitToView());
  });
  fullscreenBtn.append(icon('maximize', 14));
  fullscreenBtn.title = 'Phóng rộng toàn màn hình làm việc';

  utilGroup.append(undoBtn, redoBtn, helpWrap, fullscreenBtn);
  row2.append(filterGroup, studyGroup, utilGroup);
  toolbar.append(row1, row2);

  function closeAllPopovers() {
    styleMenu.hidden = true;
    exportMenu.hidden = true;
    helpPopover.hidden = true;
  }

  // ============================================================================
  // INFINITE CANVAS STAGE + FLOATING BOTTOM ZOOM DOCK
  // ============================================================================

  const stage = element('div', 'mm-stage');
  stage.tabIndex = 0;
  stage.setAttribute('role', 'application');
  stage.setAttribute('aria-label', 'Không gian sơ đồ tư duy 4 hướng');

  const world = element('div', 'mm-world');
  const svgLayer = document.createElementNS(SVG_NS, 'svg');
  svgLayer.classList.add('mm-svg');
  const edgesGroup = document.createElementNS(SVG_NS, 'g');
  const previewGroup = document.createElementNS(SVG_NS, 'g');
  svgLayer.append(edgesGroup, previewGroup);

  const edgeLabelsLayer = element('div', 'mm-edge-labels');
  const nodesLayer = element('div', 'mm-nodes');
  world.append(svgLayer, edgeLabelsLayer, nodesLayer);

  const floatingBar = element('div', 'mm-node-bar');
  floatingBar.hidden = true;

  const drawHintBadge = element('div', 'mm-draw-hint');
  drawHintBadge.hidden = true;

  const hudBar = element('div', 'mm-hud-bar');
  const statusPill = element('div', 'mm-status-pill', 'Đã lưu tự động');

  const zoomDock = element('div', 'mm-zoom-dock');
  zoomDock.addEventListener('pointerdown', (e) => e.stopPropagation());
  zoomDock.addEventListener('click', (e) => e.stopPropagation());
  const zoomOutBtn = button('−', 'mm-dock-btn', () => zoomByFactor(0.84));
  zoomOutBtn.title = 'Thu nhỏ';
  const zoomReadoutBtn = button('100%', 'mm-dock-btn mm-zoom-readout', () => setZoomCentered(1));
  zoomReadoutBtn.title = 'Đặt về 100%';
  const zoomInBtn = button('+', 'mm-dock-btn', () => zoomByFactor(1.18));
  zoomInBtn.title = 'Phóng to';
  const fitBtn = button('Vừa khung', 'mm-dock-btn', () => fitToView());
  fitBtn.title = 'Căn vừa toàn bộ sơ đồ vào màn hình';
  const centerBtn = button('Về tâm', 'mm-dock-btn', () => centerOnNode('root'));
  centerBtn.title = 'Đưa chủ đề trung tâm về giữa khung';
  zoomDock.append(zoomOutBtn, zoomReadoutBtn, zoomInBtn, fitBtn, centerBtn);

  hudBar.append(statusPill, zoomDock);
  stage.append(world, floatingBar, drawHintBadge, hudBar);
  shell.append(toolbar, stage);
  host.replaceChildren(shell);

  // ============================================================================
  // PERSISTENCE & HISTORY
  // ============================================================================

  function showStatus(msg, isError = false) {
    statusPill.textContent = msg;
    statusPill.classList.toggle('is-error', Boolean(isError));
    clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => {
      statusPill.classList.remove('is-error');
      statusPill.textContent = `Đã lưu · ${countAllNodes(doc.root)} mục`;
    }, isError ? 4200 : 2600);
  }

  function persistMapsNow() {
    const idx = savedMaps.findIndex((m) => m.id === doc.id);
    if (idx >= 0) savedMaps[idx] = cloneDoc(doc);
    else savedMaps.unshift(cloneDoc(doc));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 1,
        activeMapId: doc.id,
        maps: savedMaps.slice(0, 30)
      }));
    } catch {
      showStatus('Bộ nhớ trình duyệt đầy — hãy tải tệp .json dự phòng.', true);
    }
  }

  function scheduleSave() {
    clearTimeout(saveTimer);
    statusPill.textContent = 'Đang lưu…';
    saveTimer = window.setTimeout(() => {
      persistMapsNow();
      statusPill.textContent = `Đã lưu · ${countAllNodes(doc.root)} mục`;
    }, 300);
  }

  function commitMutation(updater, { skipHistory = false } = {}) {
    const nextDoc = updater(doc);
    if (!nextDoc || nextDoc === doc) return;
    if (!skipHistory) {
      undoStack.push(cloneDoc(doc));
      if (undoStack.length > MAX_HISTORY) undoStack.shift();
      redoStack = [];
    }
    doc = nextDoc;
    const idx = savedMaps.findIndex((m) => m.id === doc.id);
    if (idx >= 0) savedMaps[idx] = cloneDoc(doc);
    scheduleSave();
    syncToolbarState();
    renderAll();
  }

  function performUndo() {
    if (!undoStack.length) return;
    discardEditor();
    redoStack.push(cloneDoc(doc));
    doc = undoStack.pop();
    if (!findNodeWithMeta(doc.root, selectedId)) selectedId = 'root';
    scheduleSave();
    syncToolbarState();
    renderAll();
    showStatus('Đã hoàn tác');
  }

  function performRedo() {
    if (!redoStack.length) return;
    discardEditor();
    undoStack.push(cloneDoc(doc));
    doc = redoStack.pop();
    if (!findNodeWithMeta(doc.root, selectedId)) selectedId = 'root';
    scheduleSave();
    syncToolbarState();
    renderAll();
    showStatus('Đã làm lại');
  }

  function switchActiveMap(nextId, saveImmediately = false) {
    commitAndCloseEditor();
    const target = savedMaps.find((m) => m.id === nextId) || savedMaps[0];
    if (!target) return;
    activeMapId = target.id;
    doc = cloneDoc(target);
    undoStack = [];
    redoStack = [];
    selectedId = 'root';
    masteryFilter = 'all';
    activeRecallMode = false;
    soloFocusMode = false;
    revealedIds.clear();
    measuredSizes.clear();
    needsInitialFit = true;
    if (saveImmediately) persistMapsNow();
    syncToolbarState();
    renderAll();
  }

  mapSelect.addEventListener('change', () => {
    persistMapsNow();
    switchActiveMap(mapSelect.value, true);
  });

  // ============================================================================
  // VIEWPORT TRANSFORM (GPU-COMPOSITE ONLY)
  // ============================================================================

  function applyTransform() {
    world.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`;
    const gridStep = Math.max(12, 26 * zoom);
    stage.style.backgroundSize = `${gridStep.toFixed(1)}px ${gridStep.toFixed(1)}px`;
    stage.style.backgroundPosition = `${(tx % gridStep).toFixed(1)}px ${(ty % gridStep).toFixed(1)}px`;
    zoomReadoutBtn.textContent = `${Math.round(zoom * 100)}%`;
    positionFloatingBar();
  }

  function screenToWorld(clientX, clientY) {
    const rect = stage.getBoundingClientRect();
    return {
      x: (clientX - rect.left - tx) / zoom,
      y: (clientY - rect.top - ty) / zoom
    };
  }

  function worldToStage(wx, wy) {
    return {
      x: wx * zoom + tx,
      y: wy * zoom + ty
    };
  }

  function zoomAtClientPoint(newZoom, clientX, clientY) {
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom));
    const rect = stage.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const wx = (sx - tx) / zoom;
    const wy = (sy - ty) / zoom;
    zoom = clamped;
    tx = sx - wx * zoom;
    ty = sy - wy * zoom;
    applyTransform();
  }

  function zoomByFactor(factor) {
    const rect = stage.getBoundingClientRect();
    zoomAtClientPoint(zoom * factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  function setZoomCentered(targetZoom) {
    const rect = stage.getBoundingClientRect();
    zoomAtClientPoint(targetZoom, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  function centerOnNode(nodeId) {
    const placed = currentLayout.nodeMap.get(nodeId) || currentLayout.nodeMap.get('root');
    if (!placed) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    tx = rect.width / 2 - placed.x * zoom;
    ty = rect.height / 2 - placed.y * zoom;
    applyTransform();
  }

  function fitToView(padding = 56) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const b = currentLayout.bounds;
    const availW = Math.max(120, rect.width - padding * 2);
    const availH = Math.max(120, rect.height - padding * 2 - 28);
    const fitZoom = Math.min(availW / Math.max(1, b.width), availH / Math.max(1, b.height), 1.15);
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, fitZoom));
    const midX = (b.minX + b.maxX) / 2;
    const midY = (b.minY + b.maxY) / 2;
    tx = rect.width / 2 - midX * zoom;
    ty = (rect.height - 16) / 2 - midY * zoom;
    applyTransform();
  }

  function focusOnDirection(dir) {
    const branch = (doc.root.children || []).find((b) => b.direction === dir);
    if (!branch) { fitToView(); return; }
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const subset = currentLayout.nodes.filter((n) => n.id === 'root' || n.direction === dir);
    if (!subset.length) { fitToView(); return; }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const n of subset) {
      if (n.left < minX) minX = n.left;
      if (n.right > maxX) maxX = n.right;
      if (n.top < minY) minY = n.top;
      if (n.bottom > maxY) maxY = n.bottom;
    }
    const bw = Math.max(180, maxX - minX);
    const bh = Math.max(120, maxY - minY);
    const pad = 64;
    const fitZoom = Math.min((rect.width - pad * 2) / bw, (rect.height - pad * 2) / bh, 1.2);
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, fitZoom));
    tx = rect.width / 2 - ((minX + maxX) / 2) * zoom;
    ty = rect.height / 2 - ((minY + maxY) / 2) * zoom;
    applyTransform();
  }

  function ensureNodeVisible(nodeId) {
    const placed = currentLayout.nodeMap.get(nodeId);
    if (!placed) return;
    const rect = stage.getBoundingClientRect();
    const pos = worldToStage(placed.x, placed.y);
    const margin = 84;
    if (pos.x < margin || pos.x > rect.width - margin || pos.y < margin || pos.y > rect.height - margin) {
      tx = rect.width / 2 - placed.x * zoom;
      ty = rect.height / 2 - placed.y * zoom;
      applyTransform();
    }
  }

  // ============================================================================
  // TOOLBAR SYNC & CONTEXT STRIP
  // ============================================================================

  function syncToolbarState() {
    mapSelect.replaceChildren();
    for (const m of savedMaps) {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = m.id === doc.id ? doc.title : m.title;
      mapSelect.append(opt);
    }
    mapSelect.value = doc.id;

    crossLayoutBtn.classList.toggle('is-active', doc.layoutMode !== 'diagonal');
    diagLayoutBtn.classList.toggle('is-active', doc.layoutMode === 'diagonal');

    const curStyleMeta = BRANCH_STYLE_META[doc.branchStyle] || BRANCH_STYLE_META.box;
    stylePickerBtn.replaceChildren(
      element('span', `mm-style-mini mm-style-preview--${curStyleMeta.id}`),
      element('span', 'mm-btn-label', `Kiểu: ${curStyleMeta.label} ▾`)
    );
    for (const [sid, btnEl] of styleMenuButtons.entries()) {
      btnEl.classList.toggle('is-active', sid === doc.branchStyle);
    }

    drawModeBtn.classList.toggle('is-active', drawBranchMode);
    soloBtn.classList.toggle('is-active', soloFocusMode);
    recallBtn.classList.toggle('is-active', activeRecallMode);
    undoBtn.disabled = undoStack.length === 0;
    redoBtn.disabled = redoStack.length === 0;

    const { counts } = collectMasteryMatches(doc.root, masteryFilter);
    const totalNonRoot = counts.red + counts.yellow + counts.green + counts.none;
    filterButtons.get('all').countSpan.textContent = String(totalNonRoot);
    filterButtons.get('red').countSpan.textContent = String(counts.red);
    filterButtons.get('yellow').countSpan.textContent = String(counts.yellow);
    filterButtons.get('green').countSpan.textContent = String(counts.green);
    for (const [key, entry] of filterButtons.entries()) {
      entry.btn.classList.toggle('is-active', masteryFilter === key);
    }

    studyContextBar.replaceChildren();
    if (soloFocusMode || activeRecallMode) {
      studyContextBar.hidden = false;
      if (soloFocusMode) {
        for (const dir of MINDMAP_DIRECTIONS) {
          const b = button(getDirectionLabel(dir, doc.layoutMode), `mm-chip ${soloFocusDir === dir ? 'is-active' : ''}`, () => {
            soloFocusDir = dir;
            commitMutation((cur) => applySoloFocus(cur, dir));
            requestAnimationFrame(() => focusOnDirection(dir));
          });
          b.style.setProperty('--chip-color', isDarkTheme() ? DIRECTION_META[dir].darkColor : DIRECTION_META[dir].color);
          studyContextBar.append(b);
        }
      }
      if (activeRecallMode) {
        const recallableNodes = currentLayout.nodes.filter((n) => n.depth >= 2);
        const revealedCount = recallableNodes.filter((n) => revealedIds.has(n.id)).length;
        const stat = element('span', 'mm-context-label', `Đã lật ${revealedCount}/${recallableNodes.length}`);
        const showAll = button('Lật hết', 'mm-chip', () => {
          for (const n of recallableNodes) revealedIds.add(n.id);
          syncToolbarState();
          renderAll();
        });
        const hideAll = button('Che lại', 'mm-chip', () => {
          revealedIds.clear();
          syncToolbarState();
          renderAll();
        });
        studyContextBar.append(stat, showAll, hideAll);
      }
    } else {
      studyContextBar.hidden = true;
    }
  }

  // ============================================================================
  // FLOATING ACTION BAR FOR SELECTED NODE (SUPPORTS PER-NODE 6 BOX STYLES!)
  // ============================================================================

  function positionFloatingBar() {
    if (floatingBar.hidden || !selectedId || activeEditor) return;
    const placed = currentLayout.nodeMap.get(selectedId);
    if (!placed) { floatingBar.hidden = true; return; }
    const rect = stage.getBoundingClientRect();
    const topCenter = worldToStage(placed.x, placed.top);
    const barW = Math.min(floatingBar.offsetWidth || 280, Math.max(120, rect.width - 16));
    const barH = floatingBar.offsetHeight || 36;
    const maxLeft = Math.max(8, rect.width - barW - 8);
    const left = Math.max(8, Math.min(maxLeft, topCenter.x - barW / 2));
    const aboveY = topCenter.y - barH - 14;
    const top = aboveY >= 8 ? aboveY : Math.min(Math.max(8, rect.height - barH - 52), worldToStage(placed.x, placed.bottom).y + 14);
    floatingBar.style.transform = `translate3d(${left.toFixed(0)}px, ${top.toFixed(0)}px, 0)`;
  }

  function renderFloatingBar() {
    floatingBar.replaceChildren();
    if (!selectedId || activeEditor || activeRecallMode) {
      floatingBar.hidden = true;
      return;
    }
    const placed = currentLayout.nodeMap.get(selectedId);
    if (!placed) { floatingBar.hidden = true; return; }

    const node = placed.node;
    const isRoot = placed.depth === 0;

    const editBtn = button('', 'mm-bar-btn', () => openNodeEditor(node.id));
    editBtn.append(icon('edit', 13), element('span', '', 'Sửa chữ'));
    editBtn.title = 'Sửa nội dung & công thức (F2 hoặc nhấp đúp)';

    const addChildBtn = button('', 'mm-bar-btn mm-bar-btn--primary', () => createChildAndEdit(node.id));
    addChildBtn.append(icon('plus', 13), element('span', '', 'Nhánh con'));
    addChildBtn.title = 'Thêm nhánh con (Tab)';

    floatingBar.append(editBtn, addChildBtn);

    if (!isRoot && placed.depth >= 2) {
      const addSibBtn = button('+ Ngang hàng', 'mm-bar-btn', () => createSiblingAndEdit(node.id));
      addSibBtn.title = 'Thêm nhánh cùng cấp (Enter)';
      floatingBar.append(addSibBtn);
    }

    if (!isRoot) {
      const edgeBtn = button(node.edgeLabel ? 'Sửa nhãn dây' : '+ Nhãn dây', 'mm-bar-btn', () => openEdgeLabelEditor(node.id));
      edgeBtn.title = 'Viết chữ hoặc công thức lên đường dây nối';
      floatingBar.append(edgeBtn);
    }

    // Per-node style selector (supports all 6 styles!)
    const varSelect = document.createElement('select');
    varSelect.className = 'mm-bar-select';
    varSelect.title = 'Chọn kiểu khung riêng cho mục này';
    const styleOptions = isRoot
      ? MINDMAP_BRANCH_STYLES.filter((s) => s !== 'line').map((s) => [s, BRANCH_STYLE_META[s].label])
      : [['inherit', `Theo sơ đồ (${BRANCH_STYLE_META[doc.branchStyle]?.short || 'Hộp'})`], ...MINDMAP_BRANCH_STYLES.map((s) => [s, BRANCH_STYLE_META[s].label])];
    for (const [val, lbl] of styleOptions) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = lbl;
      varSelect.append(opt);
    }
    varSelect.value = node.style?.variant || (isRoot ? 'box' : 'inherit');
    varSelect.addEventListener('change', () => {
      measuredSizes.delete(node.id);
      commitMutation((cur) => updateNode(cur, node.id, { style: { variant: varSelect.value } }));
    });
    floatingBar.append(varSelect);

    if (!isRoot) {
      const masteryWrap = element('div', 'mm-bar-mastery');
      for (const level of ['red', 'yellow', 'green', 'none']) {
        const dotBtn = button('', `mm-mastery-dot mm-mastery-dot--${level} ${node.mastery === level ? 'is-selected' : ''}`, () => {
          commitMutation((cur) => setNodeMastery(cur, node.id, level));
        });
        dotBtn.title = level === 'none' ? 'Xóa đánh dấu mức độ (0)' : `Đánh dấu: ${MASTERY_META[level].label}`;
        if (level === 'none') dotBtn.textContent = '×';
        masteryWrap.append(dotBtn);
      }
      floatingBar.append(masteryWrap);

      const colorWrap = element('div', 'mm-bar-colors');
      for (const sw of COLOR_SWATCHES) {
        const swBtn = button('', `mm-swatch ${(node.style?.color || '').toLowerCase() === sw.hex ? 'is-selected' : ''}`, () => {
          commitMutation((cur) => updateNode(cur, node.id, { style: { color: sw.hex } }));
        });
        swBtn.style.background = sw.hex;
        swBtn.title = `Màu nhánh: ${sw.label}`;
        colorWrap.append(swBtn);
      }
      floatingBar.append(colorWrap);

      const delBtn = button('', 'mm-bar-btn mm-bar-btn--danger', () => deleteSelectedNode());
      delBtn.append(icon('trash', 13));
      delBtn.title = placed.depth === 1 ? 'Xóa các nhánh con của hướng này' : 'Xóa nhánh này (Delete)';
      floatingBar.append(delBtn);
    }

    floatingBar.addEventListener('pointerdown', (e) => e.stopPropagation());
    floatingBar.addEventListener('click', (e) => e.stopPropagation());
    floatingBar.hidden = false;
    positionFloatingBar();
  }

  // ============================================================================
  // RENDERING (EDGES, EDGE LABELS, 6 NODE STYLES, LIVE DOM MEASUREMENT)
  // ============================================================================

  function renderAll(isMeasurePass = false) {
    if (!isMeasurePass) measurePassCount = 0;
    currentLayout = computeFourDirectionLayout(doc, measuredSizes);
    const { matchedIds } = collectMasteryMatches(doc.root, masteryFilter);
    const hasFilter = masteryFilter !== 'all';

    const svgPad = 320;
    const vbX = Math.floor(currentLayout.bounds.minX - svgPad);
    const vbY = Math.floor(currentLayout.bounds.minY - svgPad);
    const vbW = Math.ceil(currentLayout.bounds.width + svgPad * 2);
    const vbH = Math.ceil(currentLayout.bounds.height + svgPad * 2);
    svgLayer.style.left = `${vbX}px`;
    svgLayer.style.top = `${vbY}px`;
    svgLayer.style.width = `${vbW}px`;
    svgLayer.style.height = `${vbH}px`;
    svgLayer.setAttribute('viewBox', `${vbX} ${vbY} ${vbW} ${vbH}`);

    edgesGroup.replaceChildren();
    edgeLabelsLayer.replaceChildren();
    for (const edge of currentLayout.edges) {
      const targetPlaced = currentLayout.nodeMap.get(edge.toId);
      const col = resolveBranchColor(targetPlaced) || edge.color;
      const isDimmed = hasFilter && targetPlaced && !matchedIds.has(targetPlaced.id);

      const g = document.createElementNS(SVG_NS, 'g');
      g.classList.add('mm-edge-group');
      if (isDimmed) g.classList.add('is-dimmed');

      const visiblePath = document.createElementNS(SVG_NS, 'path');
      visiblePath.setAttribute('d', edge.path);
      visiblePath.setAttribute('stroke', col);
      visiblePath.setAttribute('stroke-width', targetPlaced && targetPlaced.depth === 1 ? '3.1' : '2.2');
      visiblePath.classList.add('mm-edge-path');

      const hitPath = document.createElementNS(SVG_NS, 'path');
      hitPath.setAttribute('d', edge.path);
      hitPath.setAttribute('stroke', 'transparent');
      hitPath.setAttribute('stroke-width', '16');
      hitPath.classList.add('mm-edge-hit');
      hitPath.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        selectedId = edge.toId;
        openEdgeLabelEditor(edge.toId);
      });

      g.append(visiblePath, hitPath);
      edgesGroup.append(g);

      if (edge.label) {
        const pill = element('div', 'mm-edge-label');
        if (isDimmed) pill.classList.add('is-dimmed');
        pill.style.left = `${edge.midX.toFixed(1)}px`;
        pill.style.top = `${edge.midY.toFixed(1)}px`;
        pill.style.setProperty('--mm-branch-color', col);
        pill.title = 'Nhấp đúp để sửa chữ trên đường nối';
        renderRichMathInto(pill, edge.label);
        pill.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          selectedId = edge.toId;
          openEdgeLabelEditor(edge.toId);
        });
        edgeLabelsLayer.append(pill);
      }
    }

    nodesLayer.replaceChildren();
    for (const placed of currentLayout.nodes) {
      const node = placed.node;
      const isRoot = placed.depth === 0;
      const rawVar = node.style?.variant;
      const effectiveVariant = isRoot
        ? (rawVar && rawVar !== 'inherit' && rawVar !== 'line' ? rawVar : 'box')
        : (rawVar && rawVar !== 'inherit' ? rawVar : doc.branchStyle);
      const col = resolveBranchColor(placed);

      const el = element('div', `mm-node mm-node--${effectiveVariant} mm-node--depth-${Math.min(placed.depth, 3)} mm-side--${placed.visualSide}`);
      el.dataset.nodeId = node.id;
      el.dataset.direction = placed.direction;
      el.dataset.variant = effectiveVariant;
      if (selectedId === node.id) el.classList.add('is-selected');
      if (col) el.style.setProperty('--mm-branch-color', col);
      el.style.left = `${placed.left.toFixed(1)}px`;
      el.style.top = `${placed.top.toFixed(1)}px`;

      const isMasked = activeRecallMode && placed.depth >= 2 && !revealedIds.has(node.id);
      if (isMasked) el.classList.add('is-recall-hidden');

      if (hasFilter && !isRoot) {
        if (matchedIds.has(node.id)) el.classList.add('is-filter-match');
        else el.classList.add('is-filter-dimmed');
      }

      if (placed.depth === 1) {
        el.append(element('span', 'mm-dir-tag', getDirectionLabel(placed.direction, doc.layoutMode)));
      }

      if (!isRoot && node.mastery && node.mastery !== 'none') {
        const mDot = element('span', `mm-node-mastery mm-dot--${node.mastery}`);
        mDot.title = `Mức độ thuộc: ${MASTERY_META[node.mastery]?.label}`;
        el.append(mDot);
      }

      const content = element('div', 'mm-node-content');
      renderRichMathInto(content, node.text);
      el.append(content);

      if (isMasked) {
        const cover = element('div', 'mm-recall-cover');
        cover.append(icon('eye', 14), element('span', '', 'Chạm để lật'));
        el.append(cover);
      }

      const hasKids = (node.children || []).length > 0;
      if (!isRoot && hasKids) {
        const expBtn = button(
          node.isExpanded ? '−' : `+${placed.hiddenCount}`,
          `mm-expand-btn ${node.isExpanded ? 'is-open' : 'is-collapsed'}`,
          (e) => {
            e.stopPropagation();
            if (soloFocusMode && placed.depth === 1 && !node.isExpanded) {
              soloFocusDir = placed.direction;
              commitMutation((cur) => applySoloFocus(cur, placed.direction));
              requestAnimationFrame(() => focusOnDirection(placed.direction));
              return;
            }
            commitMutation((cur) => toggleNodeExpand(cur, node.id));
          }
        );
        expBtn.title = node.isExpanded
          ? 'Thu gọn nhánh con (Space)'
          : `Mở ${placed.hiddenCount} ý ẩn (Space)`;
        expBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
        el.append(expBtn);
      }

      // 1-Click + Drag Draw-to-Branch Handles
      if (!activeRecallMode) {
        if (isRoot) {
          const rootHandleSides = doc.layoutMode === 'diagonal'
            ? [['ne', 'top'], ['se', 'right'], ['sw', 'bottom'], ['nw', 'left']]
            : [['top', 'top'], ['right', 'right'], ['bottom', 'bottom'], ['left', 'left']];
          for (const [posClass, dirKey] of rootHandleSides) {
            const h = element('button', `mm-draw-handle mm-draw-handle--root-${posClass}`, '+');
            h.type = 'button';
            h.title = `Bấm hoặc kéo để thêm nhánh hướng ${getDirectionLabel(dirKey, doc.layoutMode)}`;
            h.style.setProperty('--mm-branch-color', isDarkTheme() ? DIRECTION_META[dirKey].darkColor : DIRECTION_META[dirKey].color);
            h.addEventListener('pointerdown', (e) => {
              e.stopPropagation();
              startDrawBranchGesture(e, placed, dirKey, true);
            });
            el.append(h);
          }
        } else {
          const h = element('button', `mm-draw-handle mm-draw-handle--${placed.visualSide}`, '+');
          h.type = 'button';
          h.title = 'Bấm để thêm nhánh con nhanh, hoặc kéo ra xa để vẽ nhánh';
          h.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
            startDrawBranchGesture(e, placed, null, true);
          });
          el.append(h);
        }
      }

      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || isSpaceDown) return;
        if (drawBranchMode && !activeRecallMode) {
          e.stopPropagation();
          startDrawBranchGesture(e, placed, null, false);
        } else {
          e.stopPropagation();
        }
      });

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (suppressNextClick) { suppressNextClick = false; return; }
        closeAllPopovers();
        commitAndCloseEditor();

        if (activeRecallMode && placed.depth >= 2) {
          if (revealedIds.has(node.id)) revealedIds.delete(node.id);
          else revealedIds.add(node.id);
          selectedId = node.id;
          syncToolbarState();
          renderAll();
          return;
        }

        if (soloFocusMode && placed.direction !== 'center' && placed.direction !== soloFocusDir) {
          soloFocusDir = placed.direction;
          selectedId = node.id;
          commitMutation((cur) => applySoloFocus(cur, placed.direction));
          requestAnimationFrame(() => focusOnDirection(placed.direction));
          return;
        }

        selectedId = node.id;
        stage.focus({ preventScroll: true });
        for (const nEl of nodesLayer.children) {
          nEl.classList.toggle('is-selected', nEl.dataset.nodeId === selectedId);
        }
        renderFloatingBar();
      });

      el.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        if (activeRecallMode) return;
        selectedId = node.id;
        openNodeEditor(node.id);
      });

      nodesLayer.append(el);
    }

    renderFloatingBar();
    applyTransform();

    if (measurePassCount < 2) {
      cancelAnimationFrame(rafMeasureId);
      rafMeasureId = requestAnimationFrame(() => {
        let changed = false;
        for (const el of nodesLayer.children) {
          const id = el.dataset.nodeId;
          if (!id) continue;
          const w = Math.max(el.offsetWidth, el.scrollWidth);
          const h = Math.max(el.offsetHeight, el.scrollHeight);
          if (w < 20 || h < 16) continue;
          const prev = measuredSizes.get(id);
          if (!prev || Math.abs(prev.w - w) > 2 || Math.abs(prev.h - h) > 2) {
            measuredSizes.set(id, { w, h });
            changed = true;
          }
        }
        if (changed) {
          measurePassCount += 1;
          renderAll(true);
        } else if (needsInitialFit) {
          needsInitialFit = false;
          fitToView();
        }
      });
    } else if (needsInitialFit) {
      needsInitialFit = false;
      requestAnimationFrame(() => fitToView());
    }
  }

  // ============================================================================
  // DRAW-TO-BRANCH INTERACTION (1-Click + OR Drag-from-Node -> Auto Bezier Branch!)
  // ============================================================================

  function getAnchorWorldPoint(placed, forcedDir = null) {
    if (placed.depth === 0) {
      if (forcedDir === 'top') return doc.layoutMode === 'diagonal' ? { x: placed.right, y: placed.top } : { x: placed.x, y: placed.top };
      if (forcedDir === 'right') return doc.layoutMode === 'diagonal' ? { x: placed.right, y: placed.bottom } : { x: placed.right, y: placed.y };
      if (forcedDir === 'bottom') return doc.layoutMode === 'diagonal' ? { x: placed.left, y: placed.bottom } : { x: placed.x, y: placed.bottom };
      if (forcedDir === 'left') return doc.layoutMode === 'diagonal' ? { x: placed.left, y: placed.top } : { x: placed.left, y: placed.y };
      return { x: placed.x, y: placed.y };
    }
    if (placed.visualSide === 'right') return { x: placed.right, y: placed.y };
    if (placed.visualSide === 'left') return { x: placed.left, y: placed.y };
    if (placed.visualSide === 'top') return { x: placed.x, y: placed.top };
    return { x: placed.x, y: placed.bottom };
  }

  function buildPreviewCurvePath(sx, sy, ex, ey) {
    const dx = ex - sx;
    const dy = ey - sy;
    if (Math.abs(dx) >= Math.abs(dy)) {
      const cp = Math.max(24, Math.abs(dx) * 0.5);
      const sign = dx >= 0 ? 1 : -1;
      return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${(sx + sign * cp).toFixed(1)} ${sy.toFixed(1)}, ${(ex - sign * cp).toFixed(1)} ${ey.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    }
    const cp = Math.max(24, Math.abs(dy) * 0.5);
    const sign = dy >= 0 ? 1 : -1;
    return `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${sx.toFixed(1)} ${(sy + sign * cp).toFixed(1)}, ${ex.toFixed(1)} ${(ey - sign * cp).toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }

  function startDrawBranchGesture(e, sourcePlaced, forcedDir = null, fromPlusHandle = false) {
    commitAndCloseEditor();
    const startWorld = getAnchorWorldPoint(sourcePlaced, forcedDir);
    const pointerWorld = screenToWorld(e.clientX, e.clientY);
    drawGesture = {
      pointerId: e.pointerId,
      sourcePlaced,
      forcedDir,
      fromPlusHandle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startWorld,
      curWorld: pointerWorld,
      moved: false
    };
    stage.classList.add('is-drawing-branch');
  }

  function updateDrawBranchPreview(e) {
    if (!drawGesture) return;
    const clientDist = Math.hypot(e.clientX - drawGesture.startClientX, e.clientY - drawGesture.startClientY);
    const cur = screenToWorld(e.clientX, e.clientY);
    drawGesture.curWorld = cur;
    if (clientDist < 8) return; // Keep clean until user actually drags
    drawGesture.moved = true;

    const { startWorld, sourcePlaced } = drawGesture;
    const dist = Math.hypot(cur.x - startWorld.x, cur.y - startWorld.y);
    const ready = dist >= MIN_DRAW_BRANCH_DISTANCE;

    let previewDir = sourcePlaced.direction;
    if (sourcePlaced.depth === 0) {
      previewDir = inferDirectionFromVector(cur.x, cur.y, doc.layoutMode) || drawGesture.forcedDir || 'right';
    }
    const dirMeta = DIRECTION_META[previewDir] || DIRECTION_META.right;
    const col = sourcePlaced.depth === 0
      ? (isDarkTheme() ? dirMeta.darkColor : dirMeta.color)
      : (resolveBranchColor(sourcePlaced) || dirMeta.color);

    previewGroup.replaceChildren();
    const pathEl = document.createElementNS(SVG_NS, 'path');
    pathEl.setAttribute('d', buildPreviewCurvePath(startWorld.x, startWorld.y, cur.x, cur.y));
    pathEl.setAttribute('stroke', col);
    pathEl.setAttribute('stroke-width', ready ? '3' : '2');
    pathEl.setAttribute('fill', 'none');
    pathEl.setAttribute('stroke-linecap', 'round');
    if (!ready) pathEl.setAttribute('stroke-dasharray', '5 5');
    pathEl.classList.add('mm-draw-preview-path');

    const dotEl = document.createElementNS(SVG_NS, 'circle');
    dotEl.setAttribute('cx', cur.x.toFixed(1));
    dotEl.setAttribute('cy', cur.y.toFixed(1));
    dotEl.setAttribute('r', ready ? '6' : '4');
    dotEl.setAttribute('fill', col);
    dotEl.classList.add('mm-draw-preview-dot');

    previewGroup.append(pathEl, dotEl);

    const rect = stage.getBoundingClientRect();
    const hintX = Math.max(12, Math.min(rect.width - 210, e.clientX - rect.left + 16));
    const hintY = Math.max(12, Math.min(rect.height - 44, e.clientY - rect.top - 18));
    drawHintBadge.hidden = false;
    drawHintBadge.style.transform = `translate3d(${hintX.toFixed(0)}px, ${hintY.toFixed(0)}px, 0)`;
    drawHintBadge.style.setProperty('--mm-branch-color', col);
    drawHintBadge.classList.toggle('is-ready', ready);
    drawHintBadge.textContent = ready
      ? (sourcePlaced.depth === 0
          ? `Thả để tạo nhánh · ${getDirectionLabel(previewDir, doc.layoutMode)}`
          : 'Thả để uốn thành nhánh con')
      : 'Kéo xa thêm chút nữa…';
  }

  function finishDrawBranchGesture(e) {
    if (!drawGesture) return;
    const g = drawGesture;
    drawGesture = null;
    stage.classList.remove('is-drawing-branch');
    previewGroup.replaceChildren();
    drawHintBadge.hidden = true;

    const clientDist = e ? Math.hypot(e.clientX - g.startClientX, e.clientY - g.startClientY) : 0;

    // 1-Click on '+' handle -> immediately create child branch without requiring a 32px drag!
    if (g.fromPlusHandle && clientDist < 14) {
      suppressNextClick = true;
      if (g.sourcePlaced.depth === 0) {
        const dir = g.forcedDir || 'right';
        if (soloFocusMode) {
          soloFocusDir = dir;
          commitMutation((cur) => applySoloFocus(cur, dir), { skipHistory: true });
        }
        createChildAndEdit('root', dir);
      } else {
        createChildAndEdit(g.sourcePlaced.id, null);
      }
      return;
    }

    const endWorld = e ? screenToWorld(e.clientX, e.clientY) : g.curWorld;
    const dist = Math.hypot(endWorld.x - g.startWorld.x, endWorld.y - g.startWorld.y);
    if (g.moved) suppressNextClick = true;
    if (dist < MIN_DRAW_BRANCH_DISTANCE) return;

    if (g.sourcePlaced.depth === 0) {
      const inferredDir = inferDirectionFromVector(endWorld.x, endWorld.y, doc.layoutMode) || g.forcedDir || 'right';
      if (soloFocusMode) {
        soloFocusDir = inferredDir;
        commitMutation((cur) => applySoloFocus(cur, inferredDir), { skipHistory: true });
      }
      createChildAndEdit('root', inferredDir);
    } else {
      createChildAndEdit(g.sourcePlaced.id, null);
    }
  }

  // ============================================================================
  // TREE ACTIONS & FRIENDLY AUTO-SAVING INLINE EDITORS
  // ============================================================================

  function createChildAndEdit(parentId, direction = null) {
    commitAndCloseEditor();
    let createdId = null;
    let errMsg = '';
    commitMutation((cur) => {
      const res = addChildNode(cur, parentId, { text: 'Ý mới', direction });
      createdId = res.createdId;
      errMsg = res.error;
      return res.createdId ? res.doc : cur;
    });
    if (errMsg) { showStatus(errMsg, true); return; }
    if (createdId) {
      selectedId = createdId;
      renderAll();
      requestAnimationFrame(() => {
        ensureNodeVisible(createdId);
        openNodeEditor(createdId, { isFreshNode: true });
      });
    }
  }

  function createSiblingAndEdit(targetId) {
    commitAndCloseEditor();
    let createdId = null;
    let errMsg = '';
    commitMutation((cur) => {
      const res = addSiblingNode(cur, targetId, { text: 'Ý mới' });
      createdId = res.createdId;
      errMsg = res.error;
      return res.createdId ? res.doc : cur;
    });
    if (errMsg) { showStatus(errMsg, true); return; }
    if (createdId) {
      selectedId = createdId;
      renderAll();
      requestAnimationFrame(() => {
        ensureNodeVisible(createdId);
        openNodeEditor(createdId, { isFreshNode: true });
      });
    }
  }

  function deleteSelectedNode() {
    if (!selectedId || selectedId === 'root') {
      showStatus('Không thể xóa chủ đề trung tâm.', true);
      return;
    }
    discardEditor();
    let nextId = 'root';
    let errMsg = '';
    commitMutation((cur) => {
      const res = deleteNode(cur, selectedId);
      nextId = res.nextSelectedId;
      errMsg = res.error;
      return res.deleted ? res.doc : cur;
    });
    if (errMsg) { showStatus(errMsg, true); return; }
    selectedId = nextId;
    renderAll();
    showStatus('Đã xóa nhánh');
  }

  function discardEditor() {
    if (activeEditor?.el) activeEditor.el.remove();
    activeEditor = null;
    renderFloatingBar();
  }

  function commitAndCloseEditor() {
    if (!activeEditor) return;
    const commitFn = activeEditor.commit;
    if (typeof commitFn === 'function') commitFn();
    else discardEditor();
  }

  function openNodeEditor(nodeId, { isFreshNode = false } = {}) {
    commitAndCloseEditor();
    const meta = findNodeWithMeta(doc.root, nodeId);
    const placed = currentLayout.nodeMap.get(nodeId);
    if (!meta || !placed) return;

    floatingBar.hidden = true;
    const pop = element('div', 'mm-editor-popover');
    const head = element('div', 'mm-editor-head');
    head.append(element('strong', '', meta.depth === 0 ? 'Sửa chủ đề trung tâm' : (isFreshNode ? 'Nhập nội dung nhánh mới' : 'Sửa nội dung nhánh')));
    head.append(button('✕', 'mm-editor-close', () => commitAndCloseEditor()));

    const ta = document.createElement('textarea');
    ta.className = 'mm-editor-textarea';
    ta.rows = 2;
    ta.value = isFreshNode && meta.node.text === 'Ý mới' ? '' : meta.node.text;
    ta.placeholder = 'Gõ nội dung (hoặc bấm nút dưới để chèn công thức) rồi nhấn Enter…';

    const chipRow = element('div', 'mm-formula-chips');
    for (const item of QUICK_FORMULAS) {
      const chip = button(item.label, 'mm-formula-chip', () => {
        const start = ta.selectionStart ?? ta.value.length;
        const end = ta.selectionEnd ?? ta.value.length;
        ta.value = ta.value.slice(0, start) + item.snippet + ta.value.slice(end);
        ta.focus();
        const cursor = start + item.snippet.length;
        ta.setSelectionRange(cursor, cursor);
        updatePreview();
      });
      chip.title = `Chèn ${item.title}`;
      chipRow.append(chip);
    }

    const preview = element('div', 'mm-editor-preview');
    const updatePreview = () => {
      const val = ta.value.trim();
      const showMath = val.includes('$') || val.includes('\\ce{') || val.includes('\\(');
      preview.hidden = !showMath;
      if (showMath) renderRichMathInto(preview, val);
    };
    ta.addEventListener('input', updatePreview);

    let committed = false;
    const commit = () => {
      if (committed) return;
      committed = true;
      const nextText = ta.value.trim();
      if (activeEditor?.el) activeEditor.el.remove();
      activeEditor = null;
      if (!nextText || nextText === meta.node.text) {
        renderFloatingBar();
        return;
      }
      measuredSizes.delete(nodeId);
      commitMutation((cur) => updateNode(cur, nodeId, { text: nextText }));
    };

    ta.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); discardEditor(); }
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); commit(); }
      if (e.key === 'Tab') {
        e.preventDefault();
        commit();
        createChildAndEdit(nodeId);
      }
    });

    const actions = element('div', 'mm-editor-actions');
    actions.append(
      element('small', 'mm-editor-hint', 'Enter lưu · Tab thêm nhánh con · Esc hủy'),
      button('Hủy', 'mm-btn mm-btn--compact', () => discardEditor()),
      button('Xong (Enter)', 'mm-btn mm-btn--compact mm-btn--accent', commit)
    );

    pop.append(head, ta, chipRow, preview, actions);
    pop.addEventListener('pointerdown', (e) => e.stopPropagation());
    pop.addEventListener('click', (e) => e.stopPropagation());
    stage.append(pop);

    const rect = stage.getBoundingClientRect();
    const anchor = worldToStage(placed.x, placed.bottom);
    const popW = Math.min(350, Math.max(260, rect.width - 24));
    pop.style.width = `${popW}px`;
    const left = Math.max(12, Math.min(rect.width - popW - 12, anchor.x - popW / 2));
    const estH = 210;
    const top = anchor.y + 12 + estH <= rect.height - 40
      ? anchor.y + 12
      : Math.max(12, worldToStage(placed.x, placed.top).y - estH - 10);
    pop.style.left = `${left.toFixed(0)}px`;
    pop.style.top = `${top.toFixed(0)}px`;

    activeEditor = { type: 'node', nodeId, el: pop, commit };
    updatePreview();
    ta.focus();
    if (!isFreshNode) ta.select();
  }

  function openEdgeLabelEditor(toNodeId) {
    commitAndCloseEditor();
    const meta = findNodeWithMeta(doc.root, toNodeId);
    const edge = currentLayout.edges.find((ed) => ed.toId === toNodeId);
    if (!meta || meta.depth === 0) return;

    floatingBar.hidden = true;
    const pop = element('div', 'mm-editor-popover mm-editor-popover--edge');
    const head = element('div', 'mm-editor-head');
    head.append(element('strong', '', 'Chữ / điều kiện trên dây nối'));
    head.append(button('✕', 'mm-editor-close', () => commitAndCloseEditor()));

    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'mm-editor-input';
    inp.value = meta.node.edgeLabel || '';
    inp.placeholder = 'VD: H⁺, t° hoặc Điều kiện (để trống nếu muốn xóa)';

    const chipRow = element('div', 'mm-formula-chips');
    for (const item of QUICK_EDGE_CHIPS) {
      chipRow.append(button(item.label, 'mm-formula-chip', () => {
        inp.value = item.value;
        inp.focus();
        updatePreview();
      }));
    }

    const preview = element('div', 'mm-editor-preview');
    const updatePreview = () => {
      const val = inp.value.trim();
      const showMath = val.includes('$') || val.includes('\\ce{');
      preview.hidden = !showMath;
      if (showMath) renderRichMathInto(preview, val);
    };
    inp.addEventListener('input', updatePreview);

    let committed = false;
    const commit = () => {
      if (committed) return;
      committed = true;
      const nextLabel = inp.value.trim();
      if (activeEditor?.el) activeEditor.el.remove();
      activeEditor = null;
      if (nextLabel === (meta.node.edgeLabel || '')) {
        renderFloatingBar();
        return;
      }
      commitMutation((cur) => updateNode(cur, toNodeId, { edgeLabel: nextLabel }));
    };

    inp.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); discardEditor(); }
      if (e.key === 'Enter') { e.preventDefault(); commit(); }
    });

    const actions = element('div', 'mm-editor-actions');
    actions.append(
      button('Xóa nhãn', 'mm-btn mm-btn--compact', () => { inp.value = ''; commit(); }),
      button('Hủy', 'mm-btn mm-btn--compact', () => discardEditor()),
      button('Xong (Enter)', 'mm-btn mm-btn--compact mm-btn--accent', commit)
    );

    pop.append(head, inp, chipRow, preview, actions);
    pop.addEventListener('pointerdown', (e) => e.stopPropagation());
    pop.addEventListener('click', (e) => e.stopPropagation());
    stage.append(pop);

    const rect = stage.getBoundingClientRect();
    const anchor = edge ? worldToStage(edge.midX, edge.midY) : { x: rect.width / 2, y: rect.height / 2 };
    const popW = Math.min(315, Math.max(240, rect.width - 24));
    pop.style.width = `${popW}px`;
    const left = Math.max(12, Math.min(rect.width - popW - 12, anchor.x - popW / 2));
    const top = Math.max(12, Math.min(rect.height - 175, anchor.y + 14));
    pop.style.left = `${left.toFixed(0)}px`;
    pop.style.top = `${top.toFixed(0)}px`;

    activeEditor = { type: 'edge', nodeId: toNodeId, el: pop, commit };
    updatePreview();
    inp.focus();
    inp.select();
  }

  // ============================================================================
  // MODALS: PROMPT & RICH A4 STUDY OUTLINE (WORD .DOCX + PDF A4)
  // ============================================================================

  function closeModal() {
    if (activeModal) { activeModal.remove(); activeModal = null; }
  }

  function openTextPromptModal({ title, label, initialValue, confirmLabel, onConfirm }) {
    closeModal();
    const backdrop = element('div', 'mm-modal-backdrop');
    const dialog = element('section', 'mm-modal-dialog');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    const head = element('div', 'mm-modal-head');
    head.append(element('h3', '', title), button('✕', 'mm-editor-close', closeModal));
    const fldLabel = element('label', 'mm-modal-label', label);
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'mm-editor-input';
    inp.value = initialValue || '';
    inp.maxLength = 120;
    const submit = () => {
      const val = inp.value.trim();
      if (!val) return;
      closeModal();
      onConfirm(val);
    };
    inp.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') closeModal();
      if (e.key === 'Enter') submit();
    });
    const foot = element('div', 'mm-modal-actions');
    foot.append(button('Hủy', 'mm-btn mm-btn--compact', closeModal), button(confirmLabel, 'mm-btn mm-btn--compact mm-btn--accent', submit));
    dialog.append(head, fldLabel, inp, foot);
    backdrop.append(dialog);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
    shell.append(backdrop);
    activeModal = backdrop;
    inp.focus();
    inp.select();
  }

  function openOutlineModal() {
    commitAndCloseEditor();
    closeModal();
    let showEdgeLabels = true;
    let showMastery = true;

    const backdrop = element('div', 'mm-modal-backdrop');
    const dialog = element('section', 'mm-modal-dialog mm-modal-dialog--outline');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');

    const head = element('div', 'mm-modal-head');
    const titleWrap = element('div', 'mm-outline-title-wrap');
    titleWrap.append(
      element('h3', '', 'Đề cương ôn tập khổ A4'),
      element('small', '', 'Tự động tổng hợp theo thứ tự: Trên → Phải → Dưới → Trái')
    );
    head.append(titleWrap, button('✕', 'mm-editor-close', closeModal));

    // Options + Export Toolbar right at the top so user finds Word/PDF instantly!
    const topControls = element('div', 'mm-outline-controls');
    const togglesWrap = element('div', 'mm-outline-toggles');

    const makeCheck = (labelText, initial, onChange) => {
      const lbl = element('label', 'mm-check-label');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = initial;
      cb.addEventListener('change', () => onChange(cb.checked));
      lbl.append(cb, element('span', '', labelText));
      return lbl;
    };

    togglesWrap.append(
      makeCheck('Kèm chữ trên dây nối', showEdgeLabels, (v) => { showEdgeLabels = v; paintPaperPreview(); }),
      makeCheck('Kèm mức độ thuộc', showMastery, (v) => { showMastery = v; paintPaperPreview(); })
    );

    const dlGroup = element('div', 'mm-outline-dl-group');
    const wordBtn = button('', 'mm-btn mm-btn--accent', () => {
      exportOutlineAsDocx({ showEdgeLabels, showMastery });
    });
    wordBtn.append(icon('download', 14), element('span', '', 'Tải file Word (.docx)'));

    const pdfBtn = button('', 'mm-btn mm-btn--pdf', async () => {
      pdfBtn.disabled = true;
      await exportOutlineAsPdf({ showEdgeLabels, showMastery });
      pdfBtn.disabled = false;
    });
    pdfBtn.append(icon('file-text', 14), element('span', '', 'Tải file PDF (A4)'));

    const copyBtn = button('Sao chép chữ', 'mm-btn', async () => {
      const txt = buildOutlinePlainText(doc, { showEdgeLabels, showMastery });
      try {
        await navigator.clipboard.writeText(txt);
        copyBtn.textContent = '✓ Đã sao chép';
        window.setTimeout(() => { copyBtn.textContent = 'Sao chép chữ'; }, 2000);
      } catch {
        showStatus('Không truy cập được clipboard.', true);
      }
    });

    dlGroup.append(wordBtn, pdfBtn, copyBtn);
    topControls.append(togglesWrap, dlGroup);

    // Visual A4 Paper Preview Sheet (renders real KaTeX equations!)
    const paperScroll = element('div', 'mm-outline-scroll');
    const paperSheet = element('article', 'mm-outline-sheet');
    paperScroll.append(paperSheet);

    function paintPaperPreview() {
      paperSheet.replaceChildren();
      const data = buildOutlineStructuredData(doc);

      const docHeader = element('header', 'mm-sheet-header');
      docHeader.append(element('div', 'mm-sheet-kicker', 'ĐỀ CƯƠNG TỔNG HỢP KIẾN THỨC'));
      const mainH = element('h4', 'mm-sheet-title');
      renderRichMathInto(mainH, data.rootText);
      const metaLine = element('p', 'mm-sheet-meta', `Tổng số ${data.totalNodes} mục kiến thức · Ngày ${new Date(data.updatedAt).toLocaleDateString('vi-VN')}`);
      docHeader.append(mainH, metaLine);
      paperSheet.append(docHeader);

      for (const sec of data.sections) {
        const secEl = element('section', 'mm-sheet-section');
        secEl.style.setProperty('--sec-color', sec.color || '#0284c7');

        const secHead = element('div', 'mm-sheet-sec-head');
        const secTitle = element('div', 'mm-sheet-sec-title');
        secTitle.append(element('strong', 'mm-sheet-roman', `${sec.roman}. Hướng ${sec.dirLabel}: `));
        const hSpan = element('span', '');
        renderRichMathInto(hSpan, sec.headingText);
        secTitle.append(hSpan);

        if (showEdgeLabels && sec.edgeLabel) {
          const edSpan = element('em', 'mm-sheet-edge');
          renderRichMathInto(edSpan, ` (${sec.edgeLabel})`);
          secTitle.append(edSpan);
        }
        secHead.append(secTitle);

        if (showMastery && sec.mastery !== 'none' && MASTERY_META[sec.mastery]?.short) {
          secHead.append(element('span', `mm-sheet-badge mm-sheet-badge--${sec.mastery}`, MASTERY_META[sec.mastery].short));
        }
        secEl.append(secHead);

        if (!sec.items.length) {
          secEl.append(element('p', 'mm-sheet-empty', '(Chưa có nhánh con trong hướng này)'));
        } else {
          const list = element('div', 'mm-sheet-items');
          for (const it of sec.items) {
            const row = element('div', `mm-sheet-item mm-sheet-item--lv${Math.min(it.level, 4)}`);
            row.style.paddingLeft = `${Math.min(120, (it.level - 1) * 22 + 6)}px`;
            row.append(element('span', 'mm-sheet-marker', it.marker));

            const bodySpan = element('div', 'mm-sheet-item-body');
            if (showEdgeLabels && it.edgeLabel) {
              const eTag = element('span', 'mm-sheet-edge-tag');
              renderRichMathInto(eTag, it.edgeLabel);
              bodySpan.append(eTag, document.createTextNode(' '));
            }
            const tSpan = element('span', '');
            renderRichMathInto(tSpan, it.text);
            bodySpan.append(tSpan);

            if (showMastery && it.mastery !== 'none' && MASTERY_META[it.mastery]?.short) {
              bodySpan.append(element('span', `mm-sheet-badge mm-sheet-badge--${it.mastery}`, MASTERY_META[it.mastery].short));
            }
            row.append(bodySpan);
            list.append(row);
          }
          secEl.append(list);
        }
        paperSheet.append(secEl);
      }
    }

    paintPaperPreview();
    const foot = element('div', 'mm-modal-actions');
    foot.append(button('Đóng cửa sổ', 'mm-btn mm-btn--compact', closeModal));

    dialog.append(head, topControls, paperScroll, foot);
    backdrop.append(dialog);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
    shell.append(backdrop);
    activeModal = backdrop;
  }

  // ============================================================================
  // EXPORTS: OUTLINE WORD (.DOCX), OUTLINE PDF (A4), DIAGRAM PNG & DIAGRAM PDF
  // ============================================================================

  function exportOutlineAsDocx(opts) {
    try {
      const docxBytes = buildMindMapOutlineDocxBytes(doc, opts);
      const blob = new Blob([docxBytes], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slugifyFileName(doc.title)}-de-cuong.docx`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      showStatus('Đã tải đề cương Word (.docx)');
    } catch (err) {
      showStatus(`Lỗi tạo file Word: ${err?.message || 'Không rõ'}`, true);
    }
  }

  async function exportOutlineAsPdf(opts) {
    showStatus('Đang tạo đề cương PDF khổ A4…');
    try {
      const { jsPDF } = await import('jspdf');
      const canvases = renderOutlinePagesToCanvases(doc, { ...opts, scale: 2.2 });
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();

      canvases.forEach((cv, idx) => {
        if (idx > 0) pdf.addPage('a4', 'portrait');
        const imgData = cv.toDataURL('image/jpeg', 0.94);
        pdf.addImage(imgData, 'JPEG', 0, 0, pageW, pageH, undefined, 'FAST');
      });

      pdf.save(`${slugifyFileName(doc.title)}-de-cuong-A4.pdf`);
      showStatus(`Đã tải đề cương PDF (${canvases.length} trang A4)`);
    } catch (err) {
      showStatus(`Lỗi tạo PDF đề cương: ${err?.message || 'Không rõ'}`, true);
    }
  }

  function exportAsPng() {
    try {
      const canvas = renderMindMapToCanvas(doc, currentLayout, { scale: 2, printLight: false });
      const a = document.createElement('a');
      a.download = `${slugifyFileName(doc.title)}-so-do.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
      showStatus('Đã xuất ảnh sơ đồ PNG (2x)');
    } catch (err) {
      showStatus(`Lỗi xuất PNG: ${err?.message || 'Không rõ'}`, true);
    }
  }

  async function exportDiagramAsPdf() {
    showStatus('Đang xuất sơ đồ PDF khổ A4…');
    try {
      const { jsPDF } = await import('jspdf');
      const canvas = renderMindMapToCanvas(doc, currentLayout, { scale: 2.2, printLight: true });
      const landscape = canvas.width >= canvas.height;
      const pdf = new jsPDF({
        orientation: landscape ? 'landscape' : 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const maxW = pageW - margin * 2;
      const maxH = pageH - margin * 2;
      const ratio = Math.min(maxW / canvas.width, maxH / canvas.height);
      const drawW = canvas.width * ratio;
      const drawH = canvas.height * ratio;
      const x = (pageW - drawW) / 2;
      const y = (pageH - drawH) / 2;
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', x, y, drawW, drawH, undefined, 'FAST');
      pdf.save(`${slugifyFileName(doc.title)}-so-do-A4.pdf`);
      showStatus(`Đã xuất bản vẽ sơ đồ PDF (${landscape ? 'Ngang' : 'Dọc'})`);
    } catch (err) {
      showStatus(`Lỗi xuất PDF: ${err?.message || 'Không rõ'}`, true);
    }
  }

  function exportAsJson() {
    const clean = sanitizeMindMapDocument(doc);
    const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slugifyFileName(doc.title)}.mindmap.json`;
    a.click();
    URL.revokeObjectURL(url);
    showStatus('Đã lưu tệp dự phòng .json');
  }

  // ============================================================================
  // PAN, PINCH-ZOOM, WHEEL-ZOOM & KEYBOARD SHORTCUTS
  // ============================================================================

  const onStagePointerDown = (e) => {
    closeAllPopovers();
    commitAndCloseEditor();
    if (e.pointerType === 'touch') {
      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.size === 2) {
        panDrag = null;
        const pts = [...activeTouches.values()];
        pinchState = {
          dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1,
          zoomStart: zoom
        };
        return;
      }
    }
    const isMiddle = e.button === 1;
    const isPanAllowed = isMiddle || isSpaceDown || e.button === 0;
    if (!isPanAllowed) return;
    if (isMiddle) e.preventDefault();
    if (isSpaceDown) spacePanUsed = true;
    panDrag = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      txStart: tx,
      tyStart: ty,
      moved: false
    };
    stage.classList.add('is-panning');
  };

  const onWindowPointerMove = (e) => {
    if (drawGesture && e.pointerId === drawGesture.pointerId) {
      updateDrawBranchPreview(e);
      return;
    }
    if (e.pointerType === 'touch' && activeTouches.has(e.pointerId)) {
      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.size === 2 && pinchState) {
        const pts = [...activeTouches.values()];
        const curDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        zoomAtClientPoint(pinchState.zoomStart * (curDist / pinchState.dist), midX, midY);
        return;
      }
    }
    if (!panDrag || e.pointerId !== panDrag.pointerId) return;
    const dx = e.clientX - panDrag.startX;
    const dy = e.clientY - panDrag.startY;
    if (Math.hypot(dx, dy) > 4) panDrag.moved = true;
    tx = panDrag.txStart + dx;
    ty = panDrag.tyStart + dy;
    applyTransform();
  };

  const onWindowPointerUp = (e) => {
    if (e.pointerType === 'touch') {
      activeTouches.delete(e.pointerId);
      if (activeTouches.size < 2) pinchState = null;
    }
    if (drawGesture && e.pointerId === drawGesture.pointerId) {
      finishDrawBranchGesture(e);
      return;
    }
    if (panDrag && e.pointerId === panDrag.pointerId) {
      panDrag = null;
      stage.classList.remove('is-panning');
    }
  };

  const onStageWheel = (e) => {
    if (activeEditor) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    zoomAtClientPoint(zoom * factor, e.clientX, e.clientY);
  };

  const onDocumentClick = (e) => {
    if (!stylePickerWrap.contains(e.target)) styleMenu.hidden = true;
    if (!exportWrap.contains(e.target)) exportMenu.hidden = true;
    if (!helpWrap.contains(e.target)) helpPopover.hidden = true;
  };

  function navigateByArrow(key) {
    const meta = findNodeWithMeta(doc.root, selectedId);
    if (!meta) return;
    const placed = currentLayout.nodeMap.get(selectedId);
    if (!placed) return;

    let nextId = null;
    if (meta.depth === 0) {
      const keyToDir = { ArrowUp: 'top', ArrowRight: 'right', ArrowDown: 'bottom', ArrowLeft: 'left' };
      const targetDir = keyToDir[key];
      const branch = (doc.root.children || []).find((b) => b.direction === targetDir);
      if (branch) nextId = branch.id;
    } else {
      const side = placed.visualSide;
      const forwardKey = side === 'right' ? 'ArrowRight' : side === 'left' ? 'ArrowLeft' : side === 'top' ? 'ArrowUp' : 'ArrowDown';
      const backKey = side === 'right' ? 'ArrowLeft' : side === 'left' ? 'ArrowRight' : side === 'top' ? 'ArrowDown' : 'ArrowUp';
      const prevSibKey = (side === 'left' || side === 'right') ? 'ArrowUp' : 'ArrowLeft';
      const nextSibKey = (side === 'left' || side === 'right') ? 'ArrowDown' : 'ArrowRight';

      if (key === forwardKey) {
        if (meta.node.isExpanded && meta.node.children?.length) nextId = meta.node.children[0].id;
      } else if (key === backKey) {
        if (meta.parent) nextId = meta.parent.id;
      } else if (key === prevSibKey && meta.parent) {
        const prev = meta.parent.children[meta.indexInParent - 1];
        if (prev) nextId = prev.id;
      } else if (key === nextSibKey && meta.parent) {
        const next = meta.parent.children[meta.indexInParent + 1];
        if (next) nextId = next.id;
      }
    }

    if (nextId && currentLayout.nodeMap.has(nextId)) {
      selectedId = nextId;
      for (const nEl of nodesLayer.children) {
        nEl.classList.toggle('is-selected', nEl.dataset.nodeId === selectedId);
      }
      ensureNodeVisible(selectedId);
      renderFloatingBar();
    }
  }

  const onWindowKeyDown = (e) => {
    if (!shell.isConnected) return;
    if (activeModal) {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
      return;
    }
    if (isEditableTarget(e.target) || activeEditor) return;

    const activeEl = document.activeElement;
    const inWorkspace = !activeEl || activeEl === document.body || shell.contains(activeEl);
    if (!inWorkspace) return;

    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); performUndo(); return; }
      if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); performRedo(); return; }
      return;
    }

    if (e.key === 'Escape') {
      if (isFullscreen) {
        isFullscreen = false;
        shell.classList.remove('is-fullscreen');
        fullscreenBtn.classList.remove('is-active');
        requestAnimationFrame(() => fitToView());
      }
      closeAllPopovers();
      return;
    }

    if (activeRecallMode) return;

    if (e.key === 'Tab') {
      e.preventDefault();
      createChildAndEdit(selectedId);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      createSiblingAndEdit(selectedId);
      return;
    }
    if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      if (!isSpaceDown) {
        isSpaceDown = true;
        spacePanUsed = false;
        stage.classList.add('is-space-pan');
      }
      return;
    }
    if (e.key === 'F2') {
      e.preventDefault();
      openNodeEditor(selectedId);
      return;
    }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      deleteSelectedNode();
      return;
    }
    if (['1', '2', '3', '0'].includes(e.key) && selectedId !== 'root') {
      e.preventDefault();
      const map = { '1': 'red', '2': 'yellow', '3': 'green', '0': 'none' };
      commitMutation((cur) => setNodeMastery(cur, selectedId, map[e.key]));
      return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      navigateByArrow(e.key);
    }
  };

  const onWindowKeyUp = (e) => {
    if (!shell.isConnected) return;
    if (e.key === ' ' || e.code === 'Space') {
      const wasSpaceDown = isSpaceDown;
      const didPan = spacePanUsed;
      isSpaceDown = false;
      spacePanUsed = false;
      stage.classList.remove('is-space-pan');
      if (wasSpaceDown && !didPan && !activeEditor && !activeModal && !isEditableTarget(e.target)) {
        if (selectedId && selectedId !== 'root') {
          commitMutation((cur) => toggleNodeExpand(cur, selectedId));
        }
      }
    }
  };

  stage.addEventListener('pointerdown', onStagePointerDown);
  stage.addEventListener('wheel', onStageWheel, { passive: false });
  window.addEventListener('pointermove', onWindowPointerMove);
  window.addEventListener('pointerup', onWindowPointerUp);
  window.addEventListener('pointercancel', onWindowPointerUp);
  window.addEventListener('keydown', onWindowKeyDown);
  window.addEventListener('keyup', onWindowKeyUp);
  document.addEventListener('click', onDocumentClick);

  const themeObserver = new MutationObserver(() => {
    syncToolbarState();
    renderAll(true);
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  syncToolbarState();
  renderAll();
  requestAnimationFrame(() => fitToView());

  const cleanup = () => {
    clearTimeout(saveTimer);
    clearTimeout(statusTimer);
    cancelAnimationFrame(rafMeasureId);
    commitAndCloseEditor();
    persistMapsNow();
    stage.removeEventListener('pointerdown', onStagePointerDown);
    stage.removeEventListener('wheel', onStageWheel);
    window.removeEventListener('pointermove', onWindowPointerMove);
    window.removeEventListener('pointerup', onWindowPointerUp);
    window.removeEventListener('pointercancel', onWindowPointerUp);
    window.removeEventListener('keydown', onWindowKeyDown);
    window.removeEventListener('keyup', onWindowKeyUp);
    document.removeEventListener('click', onDocumentClick);
    themeObserver.disconnect();
    closeModal();
  };

  const mainEl = document.getElementById('main-content');
  let detachObserver = null;
  if (mainEl) {
    detachObserver = new MutationObserver(() => {
      if (!shell.isConnected) {
        cleanup();
        detachObserver.disconnect();
      }
    });
    detachObserver.observe(mainEl, { childList: true });
  }

  return {
    el: shell,
    cleanup: () => {
      detachObserver?.disconnect();
      cleanup();
    }
  };
}

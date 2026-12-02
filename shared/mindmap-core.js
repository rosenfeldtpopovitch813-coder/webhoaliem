// Pure 4-Direction Mind Map Core (0 DOM dependencies — shared by Handbook UI and Node regression suite)
import { splitRichExamSegments, prepareExamMathForKatex } from './exam-rich-text.js';

export const MINDMAP_DIRECTIONS = Object.freeze(['top', 'right', 'bottom', 'left']);
export const MINDMAP_MASTERY_LEVELS = Object.freeze(['none', 'red', 'yellow', 'green']);
export const MINDMAP_LAYOUT_MODES = Object.freeze(['cross', 'diagonal']);
export const MINDMAP_BRANCH_STYLES = Object.freeze(['box', 'pill', 'card', 'soft', 'dashed', 'line']);
const VALID_NODE_VARIANTS = new Set(['inherit', ...MINDMAP_BRANCH_STYLES]);
const VALID_ROOT_VARIANTS = new Set(['box', 'pill', 'card', 'soft', 'dashed']);

export const BRANCH_STYLE_META = Object.freeze({
  box: Object.freeze({ id: 'box', label: 'Khung hộp', short: 'Hộp', desc: 'Hộp bo góc viền mảnh hiện đại' }),
  pill: Object.freeze({ id: 'pill', label: 'Viên thuốc', short: 'Tròn', desc: 'Bo tròn mềm mại, gọn mắt' }),
  card: Object.freeze({ id: 'card', label: 'Thẻ nhấn lề', short: 'Nhấn lề', desc: 'Thẻ phẳng có dải màu đậm ở cạnh nối' }),
  soft: Object.freeze({ id: 'soft', label: 'Nền màu dịu', short: 'Nền dịu', desc: 'Nền pha màu nhẹ, không viền cứng' }),
  dashed: Object.freeze({ id: 'dashed', label: 'Khung nét đứt', short: 'Nét đứt', desc: 'Viền nét đứt dùng cho ghi chú, lưu ý' }),
  line: Object.freeze({ id: 'line', label: 'Đường kẻ Buzan', short: 'Đường kẻ', desc: 'Chữ nằm trực tiếp trên đường kẻ màu' })
});

export const MAX_MINDMAP_NODES = 400;
export const MAX_MINDMAP_DEPTH = 12;
export const MAX_NODE_TEXT_LEN = 600;
export const MAX_EDGE_LABEL_LEN = 160;
export const MIN_DRAW_BRANCH_DISTANCE = 32;

export const DIRECTION_META = Object.freeze({
  top: Object.freeze({
    id: 'top',
    label: 'Trên',
    diagonalLabel: 'Trên – Phải',
    color: '#0284c7',
    darkColor: '#38bdf8'
  }),
  right: Object.freeze({
    id: 'right',
    label: 'Phải',
    diagonalLabel: 'Dưới – Phải',
    color: '#0d9488',
    darkColor: '#2dd4bf'
  }),
  bottom: Object.freeze({
    id: 'bottom',
    label: 'Dưới',
    diagonalLabel: 'Dưới – Trái',
    color: '#d97706',
    darkColor: '#fbbf24'
  }),
  left: Object.freeze({
    id: 'left',
    label: 'Trái',
    diagonalLabel: 'Trên – Trái',
    color: '#7c3aed',
    darkColor: '#a78bfa'
  })
});

export const MASTERY_META = Object.freeze({
  none: Object.freeze({ id: 'none', label: 'Chưa gắn', short: '' }),
  red: Object.freeze({ id: 'red', label: 'Hay quên', short: 'Hay quên', color: '#dc2626' }),
  yellow: Object.freeze({ id: 'yellow', label: 'Lơ mơ', short: 'Lơ mơ', color: '#d97706' }),
  green: Object.freeze({ id: 'green', label: 'Đã thuộc', short: 'Đã thuộc', color: '#16a34a' })
});

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

let idCounter = 1;
export function createMindMapId(prefix = 'n') {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function cleanText(raw, maxLen) {
  return String(raw ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function safeColor(raw, fallback = '') {
  const s = String(raw ?? '').trim();
  return HEX_COLOR_RE.test(s) ? s.toLowerCase() : fallback;
}

function makeNode(overrides = {}) {
  const direction = MINDMAP_DIRECTIONS.includes(overrides.direction)
    ? overrides.direction
    : (overrides.direction === 'center' ? 'center' : 'right');
  const mastery = MINDMAP_MASTERY_LEVELS.includes(overrides.mastery) ? overrides.mastery : 'none';
  const variant = VALID_NODE_VARIANTS.has(overrides.style?.variant)
    ? overrides.style.variant
    : 'inherit';
  const defaultColor = direction === 'center' ? '' : (DIRECTION_META[direction]?.color || '');
  return {
    id: cleanText(overrides.id || createMindMapId('n'), 64) || createMindMapId('n'),
    text: cleanText(overrides.text ?? 'Ý mới', MAX_NODE_TEXT_LEN),
    direction,
    edgeLabel: cleanText(overrides.edgeLabel ?? '', MAX_EDGE_LABEL_LEN),
    isExpanded: overrides.isExpanded !== false,
    mastery,
    style: {
      variant,
      color: safeColor(overrides.style?.color, defaultColor)
    },
    children: Array.isArray(overrides.children) ? overrides.children : []
  };
}

export function createEmptyMindMap(title = 'Sơ đồ tư duy mới', id = '') {
  const cleanTitle = cleanText(title, 120) || 'Sơ đồ tư duy mới';
  return {
    version: 1,
    id: cleanText(id, 64) || createMindMapId('mm'),
    title: cleanTitle,
    layoutMode: 'cross',
    branchStyle: 'box',
    updatedAt: Date.now(),
    root: makeNode({
      id: 'root',
      text: cleanTitle,
      direction: 'center',
      isExpanded: true,
      style: { variant: 'box', color: '' },
      children: [
        makeNode({ id: 'dir-top', text: 'Ý chính 1 · Khái niệm', direction: 'top', edgeLabel: '1' }),
        makeNode({ id: 'dir-right', text: 'Ý chính 2 · Tính chất', direction: 'right', edgeLabel: '2' }),
        makeNode({ id: 'dir-bottom', text: 'Ý chính 3 · Ứng dụng', direction: 'bottom', edgeLabel: '3' }),
        makeNode({ id: 'dir-left', text: 'Ý chính 4 · Ví dụ / Ghi chú', direction: 'left', edgeLabel: '4' })
      ]
    })
  };
}

export function createDefaultMindMap() {
  return {
    version: 1,
    id: 'mm-default-este',
    title: 'Ôn tập Hóa 12 — Ester & Lipid',
    layoutMode: 'cross',
    branchStyle: 'box',
    updatedAt: Date.now(),
    root: makeNode({
      id: 'root',
      text: 'ESTER – LIPID\n$R\\text{COOR}\'$',
      direction: 'center',
      isExpanded: true,
      style: { variant: 'box', color: '' },
      children: [
        makeNode({
          id: 'dir-top',
          text: 'Cấu tạo & Danh pháp',
          direction: 'top',
          edgeLabel: 'Nhận biết',
          mastery: 'green',
          children: [
            makeNode({
              id: 'top-1',
              text: 'Ester no, đơn chức, mạch hở: $\\text{C}_n\\text{H}_{2n}\\text{O}_2$ ($n \\ge 2$)',
              direction: 'top',
              edgeLabel: 'CTPT',
              mastery: 'green'
            }),
            makeNode({
              id: 'top-2',
              text: 'Tên IUPAC: gốc $R\'$ + gốc acid $R\\text{COO}$ (đuôi "-ate")',
              direction: 'top',
              edgeLabel: 'Đọc tên',
              mastery: 'yellow'
            })
          ]
        }),
        makeNode({
          id: 'dir-right',
          text: 'Tính chất hóa học',
          direction: 'right',
          edgeLabel: 'Trọng tâm',
          mastery: 'yellow',
          children: [
            makeNode({
              id: 'right-1',
              text: 'Thủy phân trong môi trường acid (thuận nghịch):\n$\\ce{RCOOR\' + H2O <=>[H^+,\\, t^\\circ] RCOOH + R\'OH}$',
              direction: 'right',
              edgeLabel: '$H^+,\\, t^\\circ$',
              mastery: 'yellow'
            }),
            makeNode({
              id: 'right-2',
              text: 'Xà phòng hóa trong môi trường base (một chiều):\n$\\ce{RCOOR\' + NaOH ->[t^\\circ] RCOONa + R\'OH}$',
              direction: 'right',
              edgeLabel: 'Base',
              mastery: 'green'
            }),
            makeNode({
              id: 'right-3',
              text: 'Ester của phenol tác dụng với $\\ce{NaOH}$ theo tỉ lệ $1:2$',
              direction: 'right',
              edgeLabel: 'Hay bẫy',
              mastery: 'red'
            })
          ]
        }),
        makeNode({
          id: 'dir-bottom',
          text: 'Điều chế & Tính chất vật lý',
          direction: 'bottom',
          edgeLabel: 'Thực nghiệm',
          mastery: 'green',
          children: [
            makeNode({
              id: 'bot-1',
              text: 'Phản ứng ester hóa:\n$\\ce{CH3COOH + C2H5OH <=>[\\text{H}_2\\text{SO}_4\\text{ đặc, } t^\\circ] CH3COOC2H5 + H2O}$',
              direction: 'bottom',
              edgeLabel: 'Điều chế',
              mastery: 'yellow'
            }),
            makeNode({
              id: 'bot-2',
              text: 'Ít tan trong nước, nhẹ hơn nước, $t^\\circ_s$ thấp hơn acid & alcohol',
              direction: 'bottom',
              edgeLabel: 'Không có liên kết H',
              mastery: 'green'
            })
          ]
        }),
        makeNode({
          id: 'dir-left',
          text: 'Chất béo (Lipid)',
          direction: 'left',
          edgeLabel: 'Triester',
          mastery: 'red',
          children: [
            makeNode({
              id: 'left-1',
              text: 'Triester của glycerol $\\ce{C3H5(OH)3}$ với acid béo',
              direction: 'left',
              edgeLabel: 'Cấu tạo',
              mastery: 'green'
            }),
            makeNode({
              id: 'left-2',
              text: 'Hydrogen hóa chất béo lỏng $\\xrightarrow{\\text{Ni, } t^\\circ}$ chất béo rắn',
              direction: 'left',
              edgeLabel: '+ H₂',
              mastery: 'red'
            })
          ]
        })
      ]
    })
  };
}

/**
 * Sanitize untrusted JSON (localStorage or imported .json file) into a valid 4-direction Mind Map document.
 * Enforces hard ceilings on node count, tree depth, text lengths, and rejects prototype pollution keys.
 */
export function sanitizeMindMapDocument(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw Error('Tệp JSON không phải sơ đồ tư duy hợp lệ.');
  }
  const seenIds = new Set();
  // Reserve 5 fixed slots: 1 root + 4 cardinal direction anchors; budget tracks all depth >= 2 descendants
  let nodeBudget = Math.max(0, MAX_MINDMAP_NODES - 5);

  const ensureUniqueId = (candidate, fallbackPrefix) => {
    let cleaned = String(candidate || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
    if (!cleaned || FORBIDDEN_KEYS.has(cleaned) || seenIds.has(cleaned)) {
      cleaned = createMindMapId(fallbackPrefix);
      while (seenIds.has(cleaned)) cleaned = createMindMapId(fallbackPrefix);
    }
    seenIds.add(cleaned);
    return cleaned;
  };

  const sanitizeSubtree = (node, forcedDirection, depth) => {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return null;
    if (depth > MAX_MINDMAP_DEPTH) return null;
    if (depth >= 2) {
      if (nodeBudget <= 0) return null;
      nodeBudget -= 1;
    }

    const dir = depth === 0
      ? 'center'
      : (MINDMAP_DIRECTIONS.includes(forcedDirection) ? forcedDirection : 'right');

    const id = depth === 0 ? 'root' : ensureUniqueId(node.id, dir);
    if (depth === 0) seenIds.add('root');

    const text = cleanText(node.text, MAX_NODE_TEXT_LEN) || (depth === 0 ? 'Chủ đề trung tâm' : 'Ý mới');
    const edgeLabel = depth === 0 ? '' : cleanText(node.edgeLabel, MAX_EDGE_LABEL_LEN);
    const mastery = depth === 0
      ? 'none'
      : (MINDMAP_MASTERY_LEVELS.includes(node.mastery) ? node.mastery : 'none');
    const variant = VALID_NODE_VARIANTS.has(node.style?.variant)
      ? node.style.variant
      : (depth === 0 ? 'box' : 'inherit');
    const fallbackColor = dir === 'center' ? '' : DIRECTION_META[dir].color;
    const color = safeColor(node.style?.color, fallbackColor);

    const rawChildren = Array.isArray(node.children) ? node.children : [];
    const children = [];
    if (depth < MAX_MINDMAP_DEPTH) {
      for (const child of rawChildren) {
        if (nodeBudget <= 0) break;
        const cleanChild = sanitizeSubtree(child, dir, depth + 1);
        if (cleanChild) children.push(cleanChild);
      }
    }

    return {
      id,
      text,
      direction: dir,
      edgeLabel,
      isExpanded: node.isExpanded !== false,
      mastery,
      style: { variant, color },
      children
    };
  };

  const rawRoot = raw.root && typeof raw.root === 'object' ? raw.root : null;
  if (!rawRoot) {
    throw Error('Tệp JSON thiếu nút trung tâm (root).');
  }

  seenIds.add('root');

  // Guarantee the 4 fixed cardinal root branches always exist in order [top, right, bottom, left].
  const rawTopChildren = Array.isArray(rawRoot.children) ? rawRoot.children : [];
  const byDir = new Map();
  for (let i = 0; i < rawTopChildren.length; i++) {
    const ch = rawTopChildren[i];
    if (!ch || typeof ch !== 'object') continue;
    const candidateDir = MINDMAP_DIRECTIONS.includes(ch.direction)
      ? ch.direction
      : MINDMAP_DIRECTIONS[i % 4];
    if (!byDir.has(candidateDir)) {
      byDir.set(candidateDir, { ...ch, children: Array.isArray(ch.children) ? [...ch.children] : [] });
    } else {
      // Merge extra root-level branch under the matching direction's children so no data is lost
      const host = byDir.get(candidateDir);
      host.children.push(ch);
    }
  }

  const rootChildren = MINDMAP_DIRECTIONS.map((dir, dirIdx) => {
    const rawBranch = byDir.get(dir);
    if (rawBranch) {
      const sanitized = sanitizeSubtree(rawBranch, dir, 1);
      if (sanitized) return sanitized;
    }
    return makeNode({
      id: ensureUniqueId(`dir-${dir}`, dir),
      text: `Ý chính ${dirIdx + 1}`,
      direction: dir,
      isExpanded: true,
      style: { variant: 'inherit', color: DIRECTION_META[dir].color },
      children: []
    });
  });

  const rootText = cleanText(rawRoot.text, MAX_NODE_TEXT_LEN) || 'Chủ đề trung tâm';
  const title = cleanText(raw.title, 120) || rootText.split('\n')[0].slice(0, 80) || 'Sơ đồ tư duy';
  const layoutMode = MINDMAP_LAYOUT_MODES.includes(raw.layoutMode) ? raw.layoutMode : 'cross';
  const branchStyle = MINDMAP_BRANCH_STYLES.includes(raw.branchStyle) ? raw.branchStyle : 'box';
  const updatedAt = Number.isFinite(Number(raw.updatedAt)) && Number(raw.updatedAt) > 0
    ? Math.floor(Number(raw.updatedAt))
    : Date.now();

  return {
    version: 1,
    id: cleanText(raw.id, 64).replace(/[^A-Za-z0-9_-]/g, '') || createMindMapId('mm'),
    title,
    layoutMode,
    branchStyle,
    updatedAt,
    root: {
      id: 'root',
      text: rootText,
      direction: 'center',
      edgeLabel: '',
      isExpanded: true,
      mastery: 'none',
      style: {
        variant: VALID_ROOT_VARIANTS.has(rawRoot.style?.variant) ? rawRoot.style.variant : 'box',
        color: safeColor(rawRoot.style?.color, '')
      },
      children: rootChildren
    }
  };
}

// ============================================================================
// PURE TREE QUERIES & IMMUTABLE TRANSFORMATIONS
// ============================================================================

export function findNodeWithMeta(root, targetId, parent = null, depth = 0, indexInParent = -1) {
  if (!root) return null;
  if (root.id === targetId) {
    return { node: root, parent, depth, indexInParent };
  }
  const kids = root.children || [];
  for (let i = 0; i < kids.length; i++) {
    const found = findNodeWithMeta(kids[i], targetId, root, depth + 1, i);
    if (found) return found;
  }
  return null;
}

export function countAllNodes(node) {
  if (!node) return 0;
  let total = 1;
  for (const c of (node.children || [])) total += countAllNodes(c);
  return total;
}

export function countHiddenDescendants(node) {
  if (!node || !Array.isArray(node.children) || !node.children.length) return 0;
  let total = 0;
  for (const c of node.children) total += countAllNodes(c);
  return total;
}

function mapTree(node, fn) {
  const nextChildren = (node.children || []).map((c) => mapTree(c, fn));
  const updated = fn(node, nextChildren);
  return updated;
}

export function updateNode(doc, targetId, patch) {
  const nextRoot = mapTree(doc.root, (node, children) => {
    if (node.id !== targetId) {
      return children === node.children ? node : { ...node, children };
    }
    const nextStyle = patch.style
      ? {
          variant: VALID_NODE_VARIANTS.has(patch.style.variant) ? patch.style.variant : node.style.variant,
          color: 'color' in patch.style ? safeColor(patch.style.color, node.style.color) : node.style.color
        }
      : node.style;
    return {
      ...node,
      ...('text' in patch ? { text: cleanText(patch.text, MAX_NODE_TEXT_LEN) || (node.id === 'root' ? 'Chủ đề trung tâm' : 'Ý mới') } : {}),
      ...('edgeLabel' in patch && node.id !== 'root' ? { edgeLabel: cleanText(patch.edgeLabel, MAX_EDGE_LABEL_LEN) } : {}),
      ...('isExpanded' in patch && node.id !== 'root' ? { isExpanded: Boolean(patch.isExpanded) } : {}),
      ...('mastery' in patch && node.id !== 'root' && MINDMAP_MASTERY_LEVELS.includes(patch.mastery) ? { mastery: patch.mastery } : {}),
      style: nextStyle,
      children
    };
  });
  return { ...doc, updatedAt: Date.now(), root: nextRoot };
}

export function addChildNode(doc, parentId, { text = 'Ý mới', edgeLabel = '', direction = null } = {}) {
  if (countAllNodes(doc.root) >= MAX_MINDMAP_NODES) {
    return { doc, createdId: null, error: `Tối đa ${MAX_MINDMAP_NODES} nhánh trong một sơ đồ.` };
  }

  let effectiveParentId = parentId;
  // If adding directly from root, route into the specified direction branch or the branch with the fewest nodes
  if (parentId === 'root') {
    const branches = doc.root.children || [];
    let targetBranch = direction ? branches.find((b) => b.direction === direction) : null;
    if (!targetBranch) {
      targetBranch = branches.reduce((best, cur) =>
        !best || countAllNodes(cur) < countAllNodes(best) ? cur : best, null);
    }
    if (targetBranch) effectiveParentId = targetBranch.id;
  }

  const found = findNodeWithMeta(doc.root, effectiveParentId);
  if (!found) return { doc, createdId: null, error: 'Không tìm thấy nhánh cha.' };
  if (found.depth >= MAX_MINDMAP_DEPTH) {
    return { doc, createdId: null, error: `Độ sâu nhánh tối đa là ${MAX_MINDMAP_DEPTH} tầng.` };
  }

  const dir = MINDMAP_DIRECTIONS.includes(found.node.direction) ? found.node.direction : 'right';
  const newNode = makeNode({
    id: createMindMapId(dir),
    text,
    edgeLabel,
    direction: dir,
    isExpanded: true,
    mastery: 'none',
    style: { variant: 'inherit', color: found.node.style?.color || DIRECTION_META[dir].color },
    children: []
  });

  const nextRoot = mapTree(doc.root, (node, children) => {
    if (node.id !== effectiveParentId) return { ...node, children };
    return {
      ...node,
      isExpanded: true,
      children: [...children, newNode]
    };
  });

  return {
    doc: { ...doc, updatedAt: Date.now(), root: nextRoot },
    createdId: newNode.id,
    error: ''
  };
}

export function addSiblingNode(doc, targetId, { text = 'Ý mới', edgeLabel = '' } = {}) {
  if (countAllNodes(doc.root) >= MAX_MINDMAP_NODES) {
    return { doc, createdId: null, error: `Tối đa ${MAX_MINDMAP_NODES} nhánh trong một sơ đồ.` };
  }
  const found = findNodeWithMeta(doc.root, targetId);
  if (!found) return { doc, createdId: null, error: 'Không tìm thấy nhánh.' };

  // Keep the 1-core-4-directions invariant: pressing Enter on root or one of the 4 cardinal roots creates a child instead
  if (found.depth <= 1) {
    return addChildNode(doc, found.node.id, { text, edgeLabel });
  }

  const dir = found.node.direction;
  const newNode = makeNode({
    id: createMindMapId(dir),
    text,
    edgeLabel,
    direction: dir,
    isExpanded: true,
    mastery: 'none',
    style: { variant: 'inherit', color: found.parent.style?.color || DIRECTION_META[dir].color },
    children: []
  });

  const parentId = found.parent.id;
  const insertAt = found.indexInParent + 1;

  const nextRoot = mapTree(doc.root, (node, children) => {
    if (node.id !== parentId) return { ...node, children };
    const nextKids = [...children];
    nextKids.splice(insertAt, 0, newNode);
    return { ...node, isExpanded: true, children: nextKids };
  });

  return {
    doc: { ...doc, updatedAt: Date.now(), root: nextRoot },
    createdId: newNode.id,
    error: ''
  };
}

export function deleteNode(doc, targetId) {
  const found = findNodeWithMeta(doc.root, targetId);
  if (!found || found.depth === 0) {
    return { doc, deleted: false, nextSelectedId: 'root', error: 'Không thể xóa nút trung tâm.' };
  }
  // Do not delete the 4 fixed direction anchors; instead clear their children so 4-direction core stays intact
  if (found.depth === 1) {
    if (!found.node.children.length) {
      return { doc, deleted: false, nextSelectedId: targetId, error: 'Không thể xóa 4 nhánh hướng gốc cố định.' };
    }
    const nextRoot = mapTree(doc.root, (node, children) =>
      node.id === targetId ? { ...node, children: [] } : { ...node, children }
    );
    return {
      doc: { ...doc, updatedAt: Date.now(), root: nextRoot },
      deleted: true,
      nextSelectedId: targetId,
      error: ''
    };
  }

  const parentId = found.parent.id;
  const siblings = found.parent.children;
  const nextSibling = siblings[found.indexInParent - 1] || siblings[found.indexInParent + 1] || found.parent;

  const nextRoot = mapTree(doc.root, (node, children) => {
    if (node.id !== parentId) return { ...node, children };
    return { ...node, children: children.filter((c) => c.id !== targetId) };
  });

  return {
    doc: { ...doc, updatedAt: Date.now(), root: nextRoot },
    deleted: true,
    nextSelectedId: nextSibling.id,
    error: ''
  };
}

export function toggleNodeExpand(doc, targetId, forceValue = undefined) {
  const found = findNodeWithMeta(doc.root, targetId);
  if (!found || found.depth === 0 || !found.node.children.length) return doc;
  const nextVal = forceValue === undefined ? !found.node.isExpanded : Boolean(forceValue);
  return updateNode(doc, targetId, { isExpanded: nextVal });
}

export function setNodeMastery(doc, targetId, mastery) {
  if (!MINDMAP_MASTERY_LEVELS.includes(mastery) || targetId === 'root') return doc;
  return updateNode(doc, targetId, { mastery });
}

/**
 * Solo Focus Mode: expand only the chosen cardinal direction (and collapse the other 3).
 */
export function applySoloFocus(doc, activeDirection) {
  if (!MINDMAP_DIRECTIONS.includes(activeDirection)) return doc;
  const nextChildren = (doc.root.children || []).map((branch) => ({
    ...branch,
    isExpanded: branch.direction === activeDirection
  }));
  return {
    ...doc,
    updatedAt: Date.now(),
    root: { ...doc.root, children: nextChildren }
  };
}

/**
 * Collect matching node IDs for a mastery level and every ancestor ID that must be expanded to reveal them.
 */
export function collectMasteryMatches(root, level) {
  const matchedIds = new Set();
  const ancestorIds = new Set();
  const counts = { red: 0, yellow: 0, green: 0, none: 0 };

  const walk = (node, ancestors) => {
    if (!node) return;
    if (node.id !== 'root') {
      const m = MINDMAP_MASTERY_LEVELS.includes(node.mastery) ? node.mastery : 'none';
      counts[m] += 1;
      if (level && level !== 'all' && m === level) {
        matchedIds.add(node.id);
        for (const a of ancestors) ancestorIds.add(a);
      }
    }
    const nextAncestors = [...ancestors, node.id];
    for (const c of (node.children || [])) walk(c, nextAncestors);
  };
  walk(root, []);

  return { matchedIds, ancestorIds, counts };
}

export function expandAncestorsForFilter(doc, ancestorIds) {
  if (!ancestorIds || !ancestorIds.size) return doc;
  const nextRoot = mapTree(doc.root, (node, children) => {
    if (node.id !== 'root' && ancestorIds.has(node.id) && !node.isExpanded) {
      return { ...node, isExpanded: true, children };
    }
    return { ...node, children };
  });
  return { ...doc, root: nextRoot };
}

/**
 * Infer which of the 4 fixed directions a Draw-to-Branch gesture vector (dx, dy) points toward.
 * Returns null if the stroke distance is below MIN_DRAW_BRANCH_DISTANCE.
 */
export function inferDirectionFromVector(dx, dy, layoutMode = 'cross') {
  const dist = Math.hypot(Number(dx) || 0, Number(dy) || 0);
  if (dist < MIN_DRAW_BRANCH_DISTANCE) return null;

  if (layoutMode === 'diagonal') {
    // Clockwise quadrants aligned with diagonal layout:
    // NE (dx >= 0, dy < 0) -> top, SE (dx >= 0, dy >= 0) -> right,
    // SW (dx < 0, dy >= 0) -> bottom, NW (dx < 0, dy < 0) -> left
    if (dx >= 0 && dy < 0) return 'top';
    if (dx >= 0 && dy >= 0) return 'right';
    if (dx < 0 && dy >= 0) return 'bottom';
    return 'left';
  }

  // Cardinal cross mode: angle in degrees (-180..180], 0 = right, -90 = top, +90 = bottom, ±180 = left
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (deg >= -45 && deg < 45) return 'right';
  if (deg >= 45 && deg < 135) return 'bottom';
  if (deg >= -135 && deg < -45) return 'top';
  return 'left';
}

// ============================================================================
// DETERMINISTIC COLLISION-FREE 4-DIRECTION AUTO-LAYOUT
// ============================================================================

export function estimateNodeSize(node, depth = 0, branchStyle = 'box') {
  const text = String(node?.text || '');
  const lines = text.split(/\r?\n/);
  const maxChars = Math.min(34, Math.max(...lines.map((l) => l.length), 6));
  const extraWrapLines = lines.reduce((sum, l) => sum + Math.max(1, Math.ceil(l.length / 30)), 0);
  const hasMath = text.includes('$') || text.includes('\\ce{') || text.includes('\\frac');

  if (depth === 0) {
    return {
      w: Math.max(156, Math.min(270, maxChars * 9.6 + 44)),
      h: Math.max(58, extraWrapLines * 24 + (hasMath ? 18 : 12) + 22)
    };
  }
  const effectiveVariant = node.style?.variant && node.style.variant !== 'inherit' ? node.style.variant : branchStyle;
  const padX = effectiveVariant === 'line' ? 28 : (effectiveVariant === 'pill' ? 40 : (effectiveVariant === 'card' ? 38 : 34));
  const padY = effectiveVariant === 'line' ? 18 : 22;
  return {
    w: Math.max(108, Math.min(286, maxChars * 8.4 + padX + (hasMath ? 14 : 0))),
    h: Math.max(38, extraWrapLines * 21 + padY + (hasMath ? 14 : 0))
  };
}

function getBoxSize(node, depth, branchStyle, measuredSizes) {
  const m = measuredSizes?.get?.(node.id) || measuredSizes?.[node.id];
  if (m && Number.isFinite(m.w) && Number.isFinite(m.h) && m.w > 24 && m.h > 18) {
    // Add tiny safety padding for borders/focus rings so live DOM boxes never touch
    return { w: Math.ceil(m.w) + 4, h: Math.ceil(m.h) + 4 };
  }
  return estimateNodeSize(node, depth, branchStyle);
}

/**
 * Compute deterministic, zero-overlap 2D layout for the 4-direction mind map.
 * Supports both 'cross' (Top/Right/Bottom/Left) and 'diagonal' (4 quadrants) modes.
 */
export function computeFourDirectionLayout(doc, measuredSizes = null) {
  const layoutMode = doc?.layoutMode === 'diagonal' ? 'diagonal' : 'cross';
  const branchStyle = MINDMAP_BRANCH_STYLES.includes(doc?.branchStyle) ? doc.branchStyle : 'box';
  const root = doc.root;

  const GAP_X = 68;
  const GAP_Y = 20;
  const GAP_V_DEPTH = 60;
  const GAP_H_SIB = 24;
  const CROSS_CLEARANCE = 30;
  const QUAD_GAP_Y = 26;

  const nodes = [];
  const edges = [];
  const nodeMap = new Map();

  const rootSize = getBoxSize(root, 0, branchStyle, measuredSizes);
  const rootPlaced = {
    id: root.id,
    node: root,
    parentId: null,
    depth: 0,
    direction: 'center',
    visualSide: 'center',
    x: 0,
    y: 0,
    w: rootSize.w,
    h: rootSize.h,
    left: -rootSize.w / 2,
    right: rootSize.w / 2,
    top: -rootSize.h / 2,
    bottom: rootSize.h / 2,
    hiddenCount: 0,
    color: ''
  };
  nodes.push(rootPlaced);
  nodeMap.set(root.id, rootPlaced);

  // Helper: measure horizontal subtree height (for left, right, and all diagonal quadrants)
  const horizSpanCache = new Map();
  const measureHorizSpan = (node, depth) => {
    const sz = getBoxSize(node, depth, branchStyle, measuredSizes);
    const visibleKids = node.isExpanded ? (node.children || []) : [];
    if (!visibleKids.length) {
      const res = { w: sz.w, h: sz.h, spanH: sz.h, childrenTotalH: 0 };
      horizSpanCache.set(node.id, res);
      return res;
    }
    let childrenTotalH = 0;
    for (let i = 0; i < visibleKids.length; i++) {
      childrenTotalH += measureHorizSpan(visibleKids[i], depth + 1).spanH;
      if (i > 0) childrenTotalH += GAP_Y;
    }
    const res = { w: sz.w, h: sz.h, spanH: Math.max(sz.h, childrenTotalH), childrenTotalH };
    horizSpanCache.set(node.id, res);
    return res;
  };

  // Helper: place horizontal subtree growing left (signX = -1) or right (signX = +1)
  const placeHorizSubtree = (node, parentPlaced, depth, anchorX, centerY, signX, color) => {
    const info = horizSpanCache.get(node.id) || measureHorizSpan(node, depth);
    const left = signX > 0 ? anchorX : anchorX - info.w;
    const right = left + info.w;
    const cx = (left + right) / 2;
    const top = centerY - info.h / 2;
    const bottom = top + info.h;
    const visualSide = signX > 0 ? 'right' : 'left';
    const hiddenCount = !node.isExpanded ? countHiddenDescendants(node) : 0;

    const placed = {
      id: node.id,
      node,
      parentId: parentPlaced.id,
      depth,
      direction: node.direction,
      visualSide,
      x: cx,
      y: centerY,
      w: info.w,
      h: info.h,
      left,
      right,
      top,
      bottom,
      hiddenCount,
      color
    };
    nodes.push(placed);
    nodeMap.set(node.id, placed);

    const parentVariant = parentPlaced.depth === 0
      ? 'box'
      : (parentPlaced.node.style?.variant && parentPlaced.node.style.variant !== 'inherit'
          ? parentPlaced.node.style.variant
          : branchStyle);
    const nodeVariant = node.style?.variant && node.style.variant !== 'inherit'
      ? node.style.variant
      : branchStyle;
    const startX = signX > 0 ? parentPlaced.right : parentPlaced.left;
    const startY = parentVariant === 'line' ? parentPlaced.bottom - 2 : parentPlaced.y;
    const endX = signX > 0 ? placed.left : placed.right;
    const endY = nodeVariant === 'line' ? placed.bottom - 2 : placed.y;
    const dx = Math.abs(endX - startX);
    const cpOffset = Math.max(28, dx * 0.52);
    const c1x = startX + signX * cpOffset;
    const c1y = startY;
    const c2x = endX - signX * cpOffset;
    const c2y = endY;
    edges.push({
      id: `${parentPlaced.id}->${placed.id}`,
      fromId: parentPlaced.id,
      toId: placed.id,
      direction: node.direction,
      color,
      label: node.edgeLabel || '',
      path: `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`,
      startX,
      startY,
      c1x,
      c1y,
      c2x,
      c2y,
      midX: 0.125 * startX + 0.375 * c1x + 0.375 * c2x + 0.125 * endX,
      midY: 0.125 * startY + 0.375 * c1y + 0.375 * c2y + 0.125 * endY,
      endX,
      endY,
      visualSide
    });

    const visibleKids = node.isExpanded ? (node.children || []) : [];
    if (visibleKids.length) {
      let cursorY = centerY - info.childrenTotalH / 2;
      const nextAnchorX = signX > 0 ? right + GAP_X : left - GAP_X;
      for (const child of visibleKids) {
        const cInfo = horizSpanCache.get(child.id);
        const childCenterY = cursorY + cInfo.spanH / 2;
        placeHorizSubtree(child, placed, depth + 1, nextAnchorX, childCenterY, signX, color);
        cursorY += cInfo.spanH + GAP_Y;
      }
    }
  };

  // Helper: measure vertical subtree width (for cross mode top & bottom)
  const vertSpanCache = new Map();
  const measureVertSpan = (node, depth) => {
    const sz = getBoxSize(node, depth, branchStyle, measuredSizes);
    const visibleKids = node.isExpanded ? (node.children || []) : [];
    if (!visibleKids.length) {
      const res = { w: sz.w, h: sz.h, spanW: sz.w, childrenTotalW: 0 };
      vertSpanCache.set(node.id, res);
      return res;
    }
    let childrenTotalW = 0;
    for (let i = 0; i < visibleKids.length; i++) {
      childrenTotalW += measureVertSpan(visibleKids[i], depth + 1).spanW;
      if (i > 0) childrenTotalW += GAP_H_SIB;
    }
    const res = { w: sz.w, h: sz.h, spanW: Math.max(sz.w, childrenTotalW), childrenTotalW };
    vertSpanCache.set(node.id, res);
    return res;
  };

  // Helper: place vertical subtree growing up (signY = -1) or down (signY = +1)
  const placeVertSubtree = (node, parentPlaced, depth, centerX, anchorY, signY, color) => {
    const info = vertSpanCache.get(node.id) || measureVertSpan(node, depth);
    const left = centerX - info.w / 2;
    const right = left + info.w;
    const top = signY > 0 ? anchorY : anchorY - info.h;
    const bottom = top + info.h;
    const cy = (top + bottom) / 2;
    const visualSide = signY < 0 ? 'top' : 'bottom';
    const hiddenCount = !node.isExpanded ? countHiddenDescendants(node) : 0;

    const placed = {
      id: node.id,
      node,
      parentId: parentPlaced.id,
      depth,
      direction: node.direction,
      visualSide,
      x: centerX,
      y: cy,
      w: info.w,
      h: info.h,
      left,
      right,
      top,
      bottom,
      hiddenCount,
      color
    };
    nodes.push(placed);
    nodeMap.set(node.id, placed);

    const startX = parentPlaced.x;
    const startY = signY < 0 ? parentPlaced.top : parentPlaced.bottom;
    const endX = placed.x;
    const endY = signY < 0 ? placed.bottom : placed.top;
    const dy = Math.abs(endY - startY);
    const cpOffset = Math.max(24, dy * 0.52);
    const c1x = startX;
    const c1y = startY + signY * cpOffset;
    const c2x = endX;
    const c2y = endY - signY * cpOffset;
    edges.push({
      id: `${parentPlaced.id}->${placed.id}`,
      fromId: parentPlaced.id,
      toId: placed.id,
      direction: node.direction,
      color,
      label: node.edgeLabel || '',
      path: `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`,
      startX,
      startY,
      c1x,
      c1y,
      c2x,
      c2y,
      midX: 0.125 * startX + 0.375 * c1x + 0.375 * c2x + 0.125 * endX,
      midY: 0.125 * startY + 0.375 * c1y + 0.375 * c2y + 0.125 * endY,
      endX,
      endY,
      visualSide
    });

    const visibleKids = node.isExpanded ? (node.children || []) : [];
    if (visibleKids.length) {
      let cursorX = centerX - info.childrenTotalW / 2;
      const nextAnchorY = signY < 0 ? top - GAP_V_DEPTH : bottom + GAP_V_DEPTH;
      for (const child of visibleKids) {
        const cInfo = vertSpanCache.get(child.id);
        const childCenterX = cursorX + cInfo.spanW / 2;
        placeVertSubtree(child, placed, depth + 1, childCenterX, nextAnchorY, signY, color);
        cursorX += cInfo.spanW + GAP_H_SIB;
      }
    }
  };

  const branches = root.children || [];
  const getBranch = (dir) => branches.find((b) => b.direction === dir);
  const colorOf = (branch, dir) => branch?.style?.color || DIRECTION_META[dir].color;

  if (layoutMode === 'diagonal') {
    // 4 strictly disjoint quadrants:
    // top -> NE (right, above -QUAD_GAP_Y), right -> SE (right, below +QUAD_GAP_Y),
    // bottom -> SW (left, below +QUAD_GAP_Y), left -> NW (left, above -QUAD_GAP_Y)
    const quadSpecs = [
      { dir: 'top', signX: 1, signY: -1 },
      { dir: 'right', signX: 1, signY: 1 },
      { dir: 'bottom', signX: -1, signY: 1 },
      { dir: 'left', signX: -1, signY: -1 }
    ];
    for (const q of quadSpecs) {
      const branch = getBranch(q.dir);
      if (!branch) continue;
      const info = measureHorizSpan(branch, 1);
      const anchorX = q.signX > 0 ? rootPlaced.right + GAP_X : rootPlaced.left - GAP_X;
      const centerY = q.signY < 0
        ? -(QUAD_GAP_Y + info.spanH / 2)
        : (QUAD_GAP_Y + info.spanH / 2);
      placeHorizSubtree(branch, rootPlaced, 1, anchorX, centerY, q.signX, colorOf(branch, q.dir));
    }
  } else {
    // Cross layout: place left & right first, measure their vertical envelope, then place top & bottom cleanly clear of them
    const rightBranch = getBranch('right');
    const leftBranch = getBranch('left');
    if (rightBranch) {
      measureHorizSpan(rightBranch, 1);
      placeHorizSubtree(rightBranch, rootPlaced, 1, rootPlaced.right + GAP_X, 0, 1, colorOf(rightBranch, 'right'));
    }
    if (leftBranch) {
      measureHorizSpan(leftBranch, 1);
      placeHorizSubtree(leftBranch, rootPlaced, 1, rootPlaced.left - GAP_X, 0, -1, colorOf(leftBranch, 'left'));
    }

    let lrMinY = rootPlaced.top;
    let lrMaxY = rootPlaced.bottom;
    for (const n of nodes) {
      if (n.top < lrMinY) lrMinY = n.top;
      if (n.bottom > lrMaxY) lrMaxY = n.bottom;
    }
    const centerCorridorHalfW = rootSize.w / 2 + GAP_X - 14;

    const topBranch = getBranch('top');
    if (topBranch) {
      const tInfo = measureVertSpan(topBranch, 1);
      const needsClearance = tInfo.spanW / 2 > centerCorridorHalfW;
      const topAnchorY = needsClearance
        ? Math.min(rootPlaced.top - GAP_V_DEPTH, lrMinY - CROSS_CLEARANCE)
        : rootPlaced.top - GAP_V_DEPTH;
      placeVertSubtree(topBranch, rootPlaced, 1, 0, topAnchorY, -1, colorOf(topBranch, 'top'));
    }

    const bottomBranch = getBranch('bottom');
    if (bottomBranch) {
      const bInfo = measureVertSpan(bottomBranch, 1);
      const needsClearance = bInfo.spanW / 2 > centerCorridorHalfW;
      const bottomAnchorY = needsClearance
        ? Math.max(rootPlaced.bottom + GAP_V_DEPTH, lrMaxY + CROSS_CLEARANCE)
        : rootPlaced.bottom + GAP_V_DEPTH;
      placeVertSubtree(bottomBranch, rootPlaced, 1, 0, bottomAnchorY, 1, colorOf(bottomBranch, 'bottom'));
    }
  }

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const n of nodes) {
    if (n.left < minX) minX = n.left;
    if (n.right > maxX) maxX = n.right;
    if (n.top < minY) minY = n.top;
    if (n.bottom > maxY) maxY = n.bottom;
  }
  if (!Number.isFinite(minX)) {
    minX = -100; maxX = 100; minY = -60; maxY = 60;
  }

  return {
    nodes,
    edges,
    nodeMap,
    bounds: {
      minX,
      maxX,
      minY,
      maxY,
      width: Math.max(1, maxX - minX),
      height: Math.max(1, maxY - minY)
    }
  };
}

/**
 * Verify zero pairwise bounding-box overlaps across placed nodes (used by regression tests).
 */
export function countLayoutOverlaps(layoutNodes, margin = 0) {
  let overlaps = 0;
  for (let i = 0; i < layoutNodes.length; i++) {
    const a = layoutNodes[i];
    for (let j = i + 1; j < layoutNodes.length; j++) {
      const b = layoutNodes[j];
      const sepX = a.right + margin <= b.left || b.right + margin <= a.left;
      const sepY = a.bottom + margin <= b.top || b.bottom + margin <= a.top;
      if (!sepX && !sepY) overlaps += 1;
    }
  }
  return overlaps;
}

// ============================================================================
// STRUCTURED STUDY OUTLINE + WORD (.DOCX) & TEXT EXPORTERS
// ============================================================================

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV'];

export function buildOutlineStructuredData(doc) {
  const title = String(doc?.title || 'Sơ đồ tư duy').trim();
  const rootText = String(doc?.root?.text || title).replace(/\r?\n/g, ' — ').trim();
  const ordered = MINDMAP_DIRECTIONS
    .map((dir) => (doc?.root?.children || []).find((c) => c.direction === dir))
    .filter(Boolean);

  const sections = ordered.map((branch, sIdx) => {
    const dirMeta = DIRECTION_META[branch.direction] || DIRECTION_META.right;
    const dirLabel = doc?.layoutMode === 'diagonal' ? dirMeta.diagonalLabel : dirMeta.label;
    const color = branch.style?.color || dirMeta.color;
    const items = [];

    const walkChildren = (children, level) => {
      children.forEach((child, idx) => {
        const marker = level === 1 ? `${idx + 1}.` : level === 2 ? '•' : level === 3 ? '–' : '◦';
        items.push({
          id: child.id,
          level,
          marker,
          text: String(child.text || '').replace(/\r?\n/g, ' · ').trim(),
          edgeLabel: String(child.edgeLabel || '').trim(),
          mastery: child.mastery || 'none'
        });
        if (child.children?.length) {
          walkChildren(child.children, level + 1);
        }
      });
    };

    walkChildren(branch.children || [], 1);

    return {
      roman: ROMAN_NUMERALS[sIdx] || String(sIdx + 1),
      direction: branch.direction,
      dirLabel,
      color,
      headingText: String(branch.text || '').replace(/\r?\n/g, ' — ').trim(),
      edgeLabel: String(branch.edgeLabel || '').trim(),
      mastery: branch.mastery || 'none',
      items
    };
  });

  return {
    title,
    rootText,
    totalNodes: countAllNodes(doc?.root),
    updatedAt: doc?.updatedAt || Date.now(),
    sections
  };
}

export function exportMindMapToOutline(doc) {
  const lines = [];
  const rootTitle = String(doc?.root?.text || doc?.title || 'Sơ đồ tư duy').replace(/\r?\n/g, ' — ').trim();
  lines.push(`# ${rootTitle}`);
  lines.push('');

  const masteryTag = (m) => {
    if (m === 'red') return ' [Hay quên]';
    if (m === 'yellow') return ' [Lơ mơ]';
    if (m === 'green') return ' [Đã thuộc]';
    return '';
  };

  const renderBranch = (node, indentLevel, romanLabel = '') => {
    const text = String(node.text || '').replace(/\r?\n/g, ' · ').trim();
    const edge = node.edgeLabel ? ` *(${node.edgeLabel})*` : '';
    const tag = masteryTag(node.mastery);
    if (indentLevel === 0) {
      lines.push(`## ${romanLabel}. ${text}${edge}${tag}`);
    } else {
      const pad = '  '.repeat(indentLevel - 1);
      lines.push(`${pad}- ${text}${edge}${tag}`);
    }
    for (const child of (node.children || [])) {
      renderBranch(child, indentLevel + 1);
    }
    if (indentLevel === 0) lines.push('');
  };

  const ordered = MINDMAP_DIRECTIONS
    .map((dir) => (doc?.root?.children || []).find((c) => c.direction === dir))
    .filter(Boolean);

  ordered.forEach((branch, idx) => {
    renderBranch(branch, 0, ROMAN_NUMERALS[idx] || String(idx + 1));
  });

  return lines.join('\n').trim() + '\n';
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function latexToWordOmml(texInput) {
  let tex = String(texInput ?? '').trim();
  if (tex.includes('\\ce{')) {
    tex = prepareExamMathForKatex(tex);
  }
  tex = tex
    .replace(/\\xrightleftharpoons\{((?:[^{}]|\{[^{}]*\})*)\}/g, (_m, cond) =>
      ` ⇌[${cond.replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, '$1').replace(/\\,/g, ' ').replace(/\^\\circ/g, '°')}] `
    )
    .replace(/\\xrightarrow\{((?:[^{}]|\{[^{}]*\})*)\}/g, (_m, cond) =>
      ` →[${cond.replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, '$1').replace(/\\,/g, ' ').replace(/\^\\circ/g, '°')}] `
    )
    .replace(/\\(?:text|mathrm|mathbf)\{([^{}]*)\}/g, '$1');

  const symPairs = [
    [/\\infty/g, '∞'], [/\\to|\\rightarrow/g, '→'], [/\\Rightarrow/g, '⇒'],
    [/\\Leftrightarrow/g, '⇔'], [/\\rightleftharpoons/g, '⇌'],
    [/\\leq|\\le/g, '≤'], [/\\geq|\\ge/g, '≥'], [/\\neq|\\ne/g, '≠'],
    [/\\approx/g, '≈'], [/\\pm/g, '±'], [/\\cdot/g, '⋅'], [/\\times/g, '×'],
    [/\\Delta/g, 'Δ'], [/\\alpha/g, 'α'], [/\\beta/g, 'β'], [/\\gamma/g, 'γ'],
    [/\\pi/g, 'π'], [/\^\s*\\circ|\\circ/g, '°'], [/\\,|\\;|\\!/g, ' ']
  ];
  for (const [re, sym] of symPairs) tex = tex.replace(re, sym);

  const stashed = [];
  const stash = (xml) => {
    const id = stashed.push(xml) - 1;
    return `@@OMML_${id}@@`;
  };

  let prev = '';
  for (let pass = 0; pass < 8 && prev !== tex; pass++) {
    prev = tex;
    tex = tex.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_m, num, den) =>
      stash(`<m:f><m:num>${latexToWordOmml(num)}</m:num><m:den>${latexToWordOmml(den)}</m:den></m:f>`)
    );
    tex = tex.replace(/\\sqrt\[([^{}\]]*)\]\{([^{}]*)\}/g, (_m, deg, rad) =>
      stash(`<m:rad><m:deg>${latexToWordOmml(deg)}</m:deg><m:e>${latexToWordOmml(rad)}</m:e></m:rad>`)
    );
    tex = tex.replace(/\\sqrt\{([^{}]*)\}/g, (_m, rad) =>
      stash(`<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${latexToWordOmml(rad)}</m:e></m:rad>`)
    );
  }

  tex = tex.replace(/\\([A-Za-z]+)/g, '$1');

  const parts = tex.split(/(@@OMML_\d+@@)/g);
  const out = [];
  for (const part of parts) {
    if (!part) continue;
    const tokMatch = /^@@OMML_(\d+)@@$/.exec(part);
    if (tokMatch) {
      out.push(stashed[Number(tokMatch[1])] || '');
      continue;
    }
    const subSupRe = /([A-Za-z0-9)\]])(?:_\{([^{}]+)\}|_([A-Za-z0-9]))?(?:\^\{([^{}]+)\}|\^([A-Za-z0-9+\-°]))?/g;
    let last = 0;
    let m;
    while ((m = subSupRe.exec(part)) !== null) {
      const [full, base, sub1, sub2, sup1, sup2] = m;
      const sub = sub1 ?? sub2;
      const sup = sup1 ?? sup2;
      if (!sub && !sup) continue;
      if (m.index > last) {
        out.push(`<m:r><m:t xml:space="preserve">${escapeXml(part.slice(last, m.index))}</m:t></m:r>`);
      }
      if (sub && sup) {
        out.push(`<m:sSubSup><m:e><m:r><m:t>${escapeXml(base)}</m:t></m:r></m:e><m:sub><m:r><m:t>${escapeXml(sub)}</m:t></m:r></m:sub><m:sup><m:r><m:t>${escapeXml(sup)}</m:t></m:r></m:sup></m:sSubSup>`);
      } else if (sub) {
        out.push(`<m:sSub><m:e><m:r><m:t>${escapeXml(base)}</m:t></m:r></m:e><m:sub><m:r><m:t>${escapeXml(sub)}</m:t></m:r></m:sub></m:sSub>`);
      } else {
        out.push(`<m:sSup><m:e><m:r><m:t>${escapeXml(base)}</m:t></m:r></m:e><m:sup><m:r><m:t>${escapeXml(sup)}</m:t></m:r></m:sup></m:sSup>`);
      }
      last = m.index + full.length;
    }
    const tail = part.slice(last).replace(/[{}]/g, '');
    if (tail) out.push(`<m:r><m:t xml:space="preserve">${escapeXml(tail)}</m:t></m:r>`);
  }
  return out.join('');
}

function makeWordRun(text, { bold = false, italic = false, colorHex = '', sizePt = 12, font = 'Times New Roman' } = {}) {
  if (!text) return '';
  const halfPts = Math.round(sizePt * 2);
  const f = escapeXml(font);
  const rPr = [
    `<w:rFonts w:ascii="${f}" w:hAnsi="${f}" w:cs="${f}"/>`,
    `<w:sz w:val="${halfPts}"/><w:szCs w:val="${halfPts}"/>`
  ];
  if (bold) rPr.push('<w:b/>');
  if (italic) rPr.push('<w:i/>');
  if (colorHex) rPr.push(`<w:color w:val="${colorHex.replace(/^#/, '').toUpperCase()}"/>`);
  return `<w:r><w:rPr>${rPr.join('')}</w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
}

function richTextToWordRuns(rawText, styleOpts = {}) {
  return splitRichExamSegments(String(rawText ?? ''))
    .map((seg) =>
      seg.type === 'text'
        ? makeWordRun(seg.raw, styleOpts)
        : `<m:oMath>${latexToWordOmml(seg.tex)}</m:oMath>`
    )
    .join('');
}

const ZIP_CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32Bytes(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = ZIP_CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildStoredZipBytes(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const data = file.data instanceof Uint8Array ? file.data : encoder.encode(String(file.data));
    const crc = crc32Bytes(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localParts.push(localHeader, data);
    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((s, a) => s + a.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

/**
 * Generate a complete, Microsoft Word-compatible .docx binary (Uint8Array)
 * with native editable <m:oMath> formulas, colored section headers, and indented study bullets.
 */
export function buildMindMapOutlineDocxBytes(doc, { showEdgeLabels = true, showMastery = true } = {}) {
  const data = buildOutlineStructuredData(doc);
  const body = [];

  const masteryRun = (m, sizePt = 11) => {
    if (!showMastery || !m || m === 'none') return '';
    const meta = MASTERY_META[m];
    if (!meta?.short) return '';
    return makeWordRun(`  [${meta.short}]`, { bold: true, colorHex: meta.color, sizePt });
  };

  // Document Eyebrow + Main Title
  body.push(
    `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="60"/></w:pPr>${makeWordRun('ĐỀ CƯƠNG TỔNG HỢP KIẾN THỨC', { bold: true, colorHex: '475569', sizePt: 10.5 })}</w:p>`
  );
  body.push(
    `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="80"/></w:pPr>${richTextToWordRuns(data.rootText, { bold: true, colorHex: '0F172A', sizePt: 16 })}</w:p>`
  );
  const dateStr = new Date(data.updatedAt).toLocaleDateString('vi-VN');
  body.push(
    `<w:p><w:pPr><w:jc w:val="center"/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="6" w:color="CBD5E1"/></w:pBdr><w:spacing w:after="200"/></w:pPr>${makeWordRun(`Trích xuất từ Sơ đồ tư duy 4 hướng · ${data.totalNodes} mục kiến thức · Ngày ${dateStr}`, { italic: true, colorHex: '64748B', sizePt: 10.5 })}</w:p>`
  );

  for (const sec of data.sections) {
    const hex = (sec.color || '#0284c7').replace(/^#/, '').toUpperCase();
    const secPrefix = `${sec.roman}. `;
    const secEdge = showEdgeLabels && sec.edgeLabel ? richTextToWordRuns(`  (${sec.edgeLabel})`, { italic: true, colorHex: '475569', sizePt: 11.5 }) : '';
    body.push(
      `<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="${hex}"/></w:pBdr><w:spacing w:before="220" w:after="100"/></w:pPr>${makeWordRun(secPrefix, { bold: true, colorHex: hex, sizePt: 13.5 })}${richTextToWordRuns(sec.headingText, { bold: true, colorHex: '0F172A', sizePt: 13.5 })}${secEdge}${masteryRun(sec.mastery, 11)}</w:p>`
    );

    if (!sec.items.length) {
      body.push(
        `<w:p><w:pPr><w:ind w:left="360"/><w:spacing w:after="80"/></w:pPr>${makeWordRun('(Chưa có nhánh con trong phần này)', { italic: true, colorHex: '64748B', sizePt: 11.5 })}</w:p>`
      );
      continue;
    }

    for (const item of sec.items) {
      const leftTwips = Math.min(2880, item.level * 360);
      const isSubHeading = item.level === 1;
      const markerRun = makeWordRun(`${item.marker} `, {
        bold: true,
        colorHex: isSubHeading ? hex : '334155',
        sizePt: 12
      });
      const edgeRuns = showEdgeLabels && item.edgeLabel
        ? (makeWordRun(' [', { italic: true, colorHex: '64748B', sizePt: 11 }) +
           richTextToWordRuns(item.edgeLabel, { italic: true, colorHex: '475569', sizePt: 11 }) +
           makeWordRun(']: ', { italic: true, colorHex: '64748B', sizePt: 11 }))
        : '';
      const textRuns = richTextToWordRuns(item.text, {
        bold: isSubHeading,
        colorHex: '0F172A',
        sizePt: 12
      });
      body.push(
        `<w:p><w:pPr><w:ind w:left="${leftTwips}"/><w:spacing w:before="${isSubHeading ? 90 : 40}" w:after="60" w:line="276" w:lineRule="auto"/></w:pPr>${markerRun}${edgeRuns}${textRuns}${masteryRun(item.mastery, 10.5)}</w:p>`
      );
    }
  }

  // A4 portrait page setup (11906 x 16838 twips, ~2cm margins = 1134 twips)
  body.push('<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr>');

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>${body.join('')}</w:body>
</w:document>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault>
  </w:docDefaults>
</w:styles>`;

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

  return buildStoredZipBytes([
    { name: '[Content_Types].xml', data: contentTypesXml },
    { name: '_rels/.rels', data: rootRelsXml },
    { name: 'word/document.xml', data: documentXml },
    { name: 'word/styles.xml', data: stylesXml },
    { name: 'word/_rels/document.xml.rels', data: relsXml }
  ]);
}

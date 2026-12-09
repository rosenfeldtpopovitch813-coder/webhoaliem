import { AppStore } from './store.js';
import { element, button } from './dom.js';
import { icon } from './icons.js';
import {
  FORMULA_BOOKS,
  getFormulaBookById,
  getReadyFormulaBooks,
  clampPopupGeometry
} from '../../shared/formula-books.js';

let mounted = false;
let windowEl = null;
let headerEl = null;
let bookSelectEl = null;
let frameEl = null;
let shieldEl = null;
let pillEl = null;
let pillLabelEl = null;
let presetBtns = [];

const state = {
  open: false,
  minimized: false,
  maximized: false,
  bookId: '',
  loadedSrc: '',
  preset: 'single', // 'single' | 'spread' | 'max'
  rect: { x: 40, y: 40, w: 540, h: 690 }
};

const listeners = new Set();

function notify() {
  const snap = getFormulaBookPopupState();
  for (const fn of [...listeners]) {
    try { fn(snap); } catch {}
  }
}

export function getFormulaBookPopupState() {
  return {
    open: state.open,
    minimized: state.minimized,
    maximized: state.maximized,
    bookId: state.bookId,
    preset: state.preset
  };
}

export function subscribeFormulaBookPopup(cb) {
  listeners.add(cb);
  cb(getFormulaBookPopupState());
  return () => listeners.delete(cb);
}

function applyGeometry() {
  if (!windowEl) return;
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const isMobile = vw <= 768;

  if (state.maximized || isMobile) {
    windowEl.classList.add('is-maximized');
    windowEl.style.left = '';
    windowEl.style.top = '';
    windowEl.style.width = '';
    windowEl.style.height = '';
    return;
  }

  windowEl.classList.remove('is-maximized');
  state.rect = clampPopupGeometry(state.rect, vw, vh);
  windowEl.style.left = `${state.rect.x}px`;
  windowEl.style.top = `${state.rect.y}px`;
  windowEl.style.width = `${state.rect.w}px`;
  windowEl.style.height = `${state.rect.h}px`;
}

function setSizePreset(preset) {
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  state.preset = preset;
  if (preset === 'max') {
    state.maximized = true;
  } else if (preset === 'spread') {
    state.maximized = false;
    const w = Math.min(1100, vw - 36);
    const h = Math.min(720, vh - 44);
    state.rect = clampPopupGeometry({
      x: Math.round((vw - w) / 2),
      y: Math.round((vh - h) / 2),
      w,
      h
    }, vw, vh);
  } else {
    state.maximized = false;
    const w = Math.min(540, vw - 28);
    const h = Math.min(700, vh - 44);
    state.rect = clampPopupGeometry({
      x: vw - w - 20,
      y: Math.max(18, Math.round((vh - h) / 2)),
      w,
      h
    }, vw, vh);
  }
  presetBtns.forEach(([id, el]) => el.classList.toggle('is-active', id === preset));
  applyGeometry();
  notify();
}

function syncVisibility() {
  if (!windowEl || !pillEl) return;
  const locked = Boolean(AppStore.get('examLockdown'));
  const showWindow = state.open && !state.minimized && !locked;
  const showPill = state.open && state.minimized && !locked;

  windowEl.hidden = !showWindow;
  windowEl.classList.toggle('is-open', showWindow);
  pillEl.hidden = !showPill;

  const book = getFormulaBookById(state.bookId);
  if (book && pillLabelEl) {
    pillLabelEl.textContent = `Sổ tay ${book.shortLabel} · Tra cứu`;
  }
  if (bookSelectEl && state.bookId) {
    bookSelectEl.value = state.bookId;
  }
  if (showWindow) applyGeometry();
}

function loadBookIntoIframe(book) {
  if (!frameEl || !book || !book.src) return;
  state.bookId = book.id;
  if (state.loadedSrc !== book.src) {
    frameEl.src = book.src;
    frameEl.title = `${book.subject} — ${book.title}`;
    state.loadedSrc = book.src;
  }
}

export function openFormulaBookExternalWindow(bookId = 'math') {
  const book = getFormulaBookById(bookId) || getReadyFormulaBooks()[0];
  if (!book || book.status !== 'ready' || !book.src) return false;
  const features = 'popup=yes,width=1180,height=780,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes';
  const win = window.open(book.src, `htvvm-formula-book-${book.id}`, features);
  if (win) {
    try { win.focus(); } catch {}
    return true;
  }
  return false;
}

export function openFormulaBookPopup(bookId = 'math', { preset = '' } = {}) {
  if (!mounted) mountFormulaBookPopup();
  if (AppStore.get('examLockdown')) {
    AppStore.set('notice', 'Không thể mở sổ tay công thức trong lúc đang làm bài thi.');
    return false;
  }
  const book = getFormulaBookById(bookId) || getReadyFormulaBooks()[0];
  if (!book || book.status !== 'ready' || !book.src) return false;

  const firstOpen = !state.open;
  loadBookIntoIframe(book);
  state.open = true;
  state.minimized = false;

  if (preset) {
    setSizePreset(preset);
  } else if (firstOpen) {
    // Open wide 2-page spread if screen is spacious, otherwise crisp 1-page sidekick
    setSizePreset((window.innerWidth || 1280) >= 1240 ? 'single' : 'single');
  }
  syncVisibility();
  notify();
  return true;
}

export function minimizeFormulaBookPopup() {
  if (!state.open) return;
  state.minimized = true;
  syncVisibility();
  notify();
}

export function closeFormulaBookPopup() {
  state.open = false;
  state.minimized = false;
  state.maximized = false;
  syncVisibility();
  notify();
}

export function mountFormulaBookPopup() {
  if (mounted || typeof document === 'undefined') return;
  mounted = true;

  windowEl = element('section', 'fb-popup-window');
  windowEl.hidden = true;
  windowEl.setAttribute('role', 'dialog');
  windowEl.setAttribute('aria-label', 'Cửa sổ tra cứu Sổ tay Công thức');

  // Draggable header bar
  headerEl = element('header', 'fb-popup-head');

  const leftGroup = element('div', 'fb-popup-title-group');
  const bookIcon = element('span', 'fb-popup-icon');
  bookIcon.append(icon('book', 15));

  bookSelectEl = document.createElement('select');
  bookSelectEl.className = 'fb-popup-select';
  bookSelectEl.setAttribute('aria-label', 'Chọn môn sách công thức');
  for (const b of FORMULA_BOOKS) {
    const opt = document.createElement('option');
    opt.value = b.id;
    opt.disabled = b.status !== 'ready';
    opt.textContent = b.status === 'ready'
      ? `${b.subject} · ${b.title.split(' — ')[0]}`
      : `${b.subject} (Sắp ra mắt)`;
    bookSelectEl.append(opt);
  }
  bookSelectEl.addEventListener('change', () => {
    const next = getFormulaBookById(bookSelectEl.value);
    if (next && next.status === 'ready') {
      loadBookIntoIframe(next);
      syncVisibility();
      notify();
    }
  });
  bookSelectEl.addEventListener('pointerdown', (e) => e.stopPropagation());

  leftGroup.append(bookIcon, bookSelectEl);

  const controlsGroup = element('div', 'fb-popup-controls');
  controlsGroup.addEventListener('pointerdown', (e) => e.stopPropagation());

  presetBtns = [];
  for (const [pId, pLabel, pTitle] of [
    ['single', '1 trang', 'Cửa sổ gọn 1 trang để đặt cạnh bài tập'],
    ['spread', '2 trang', 'Mở rộng 2 trang sách đối xứng'],
    ['max', 'Phóng đại', 'Mở gần toàn màn hình']
  ]) {
    const b = button(pLabel, 'fb-popup-btn is-preset', () => setSizePreset(pId));
    b.title = pTitle;
    presetBtns.push([pId, b]);
    controlsGroup.append(b);
  }

  const detachBtn = button('', 'fb-popup-btn', () => {
    openFormulaBookExternalWindow(state.bookId || 'math');
  });
  detachBtn.title = 'Mở thành cửa sổ trình duyệt rời (phù hợp chia đôi màn hình)';
  detachBtn.append(icon('external', 13));

  const minBtn = button('Thu gọn', 'fb-popup-btn', () => minimizeFormulaBookPopup());
  minBtn.title = 'Thu gọn thành nút nhỏ ở góc để không mất trang đang xem';

  const closeBtn = button('', 'fb-popup-btn is-close', () => closeFormulaBookPopup());
  closeBtn.title = 'Đóng cửa sổ tra cứu';
  closeBtn.setAttribute('aria-label', 'Đóng cửa sổ tra cứu');
  closeBtn.append(icon('close', 14));

  controlsGroup.append(detachBtn, minBtn, closeBtn);
  headerEl.append(leftGroup, controlsGroup);

  // Body with isolated book iframe + drag/resize pointer shield
  const bodyEl = element('div', 'fb-popup-body');
  frameEl = document.createElement('iframe');
  frameEl.className = 'fb-popup-iframe';
  frameEl.allow = 'clipboard-read; clipboard-write; fullscreen';
  frameEl.allowFullscreen = true;

  shieldEl = element('div', 'fb-popup-shield');
  shieldEl.hidden = true;

  const resizeHandle = element('div', 'fb-popup-resize-handle');
  resizeHandle.title = 'Kéo góc để thay đổi kích thước cửa sổ sách';

  bodyEl.append(frameEl, shieldEl, resizeHandle);
  windowEl.append(headerEl, bodyEl);

  // Minimized floating restore pill
  pillEl = button('', 'fb-popup-pill', () => {
    state.minimized = false;
    syncVisibility();
    notify();
  });
  pillEl.hidden = true;
  pillEl.title = 'Mở lại cửa sổ Sổ tay Công thức đang tra cứu';
  pillLabelEl = element('span', '', 'Sổ tay Công thức');
  pillEl.append(icon('book', 15), pillLabelEl);

  // Pointer dragging on header
  let dragCtx = null;
  headerEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || state.maximized || (window.innerWidth || 1280) <= 768) return;
    e.preventDefault();
    dragCtx = { startX: e.clientX, startY: e.clientY, origX: state.rect.x, origY: state.rect.y };
    shieldEl.hidden = false;
    windowEl.classList.add('is-dragging');
    headerEl.setPointerCapture?.(e.pointerId);
  });
  headerEl.addEventListener('pointermove', (e) => {
    if (!dragCtx) return;
    state.rect = clampPopupGeometry({
      ...state.rect,
      x: dragCtx.origX + (e.clientX - dragCtx.startX),
      y: dragCtx.origY + (e.clientY - dragCtx.startY)
    }, window.innerWidth, window.innerHeight);
    applyGeometry();
  });
  const endDrag = () => {
    if (!dragCtx) return;
    dragCtx = null;
    shieldEl.hidden = true;
    windowEl.classList.remove('is-dragging');
  };
  headerEl.addEventListener('pointerup', endDrag);
  headerEl.addEventListener('pointercancel', endDrag);

  // Double-click header toggles maximize
  headerEl.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, select')) return;
    setSizePreset(state.maximized ? 'single' : 'max');
  });

  // Pointer resizing from bottom-right grip
  let resizeCtx = null;
  resizeHandle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || state.maximized || (window.innerWidth || 1280) <= 768) return;
    e.preventDefault();
    e.stopPropagation();
    resizeCtx = { startX: e.clientX, startY: e.clientY, origW: state.rect.w, origH: state.rect.h };
    shieldEl.hidden = false;
    windowEl.classList.add('is-dragging');
    resizeHandle.setPointerCapture?.(e.pointerId);
  });
  resizeHandle.addEventListener('pointermove', (e) => {
    if (!resizeCtx) return;
    state.preset = '';
    presetBtns.forEach(([, el]) => el.classList.remove('is-active'));
    state.rect = clampPopupGeometry({
      ...state.rect,
      w: resizeCtx.origW + (e.clientX - resizeCtx.startX),
      h: resizeCtx.origH + (e.clientY - resizeCtx.startY)
    }, window.innerWidth, window.innerHeight);
    applyGeometry();
  });
  const endResize = () => {
    if (!resizeCtx) return;
    resizeCtx = null;
    shieldEl.hidden = true;
    windowEl.classList.remove('is-dragging');
  };
  resizeHandle.addEventListener('pointerup', endResize);
  resizeHandle.addEventListener('pointercancel', endResize);

  // Escape closes popup only when focused outside iframe or on header
  windowEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.open && !state.minimized) {
      minimizeFormulaBookPopup();
    }
  });

  window.addEventListener('resize', () => {
    if (state.open && !state.minimized) applyGeometry();
  });

  AppStore.subscribe('examLockdown', () => syncVisibility());

  document.body.append(windowEl, pillEl);
}

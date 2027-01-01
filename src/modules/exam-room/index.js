import { element, button } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { navigate, extractExamRoomIdFromLocation } from '../../core/router.js';
import { AppStore } from '../../core/store.js';
import { auth, signInGoogle, describeAuthError } from '../../core/firebase.js';
import katex from 'katex';
import { resolveResourceLink } from '../../../shared/resource-links.js';
import {
  MAX_EXAM_QUESTIONS,
  parseRoomIdFromInput,
  sanitizeExamQuestionHtml
} from '../../../shared/exam-grading.js';
import { prepareExamMathForKatex, splitRichExamSegments } from '../../../shared/exam-rich-text.js';
import { buildShareRoomPanel, openShareRoomModal } from './share-qr.js';
import { createScoringConfigControl } from './scoring-panel.js';
import { mountExamUnifiedStudio } from './studio/ExamUnifiedStudio.tsx';
import { deterministicShuffleForAttempt } from './studio/examAdapter.ts';

const E = element;
function escapeHTML(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const SAFE_RICH_TAG_RE = /<\/?(?:strong|b|em|i|u|sub|sup|br|p|span|div|img|table|thead|tbody|tr|th|td|code)\b[^>]*>/gi;

// Render safe HTML tables/formatting OR Markdown plus KaTeX (including \ce{...} chemistry formulas).
function richMathHTML(value) {
  const raw = String(value ?? '');
  if (!raw.trim()) return '';
  const hasSafeHtmlMarkup = /<(?:table|tbody|thead|tr|td|th|strong|em|u|sub|sup|br|div)\b/i.test(raw);
  if (hasSafeHtmlMarkup) {
    const safe = sanitizeExamQuestionHtml(raw);
    const tags = [];
    const placeholder = safe.replace(SAFE_RICH_TAG_RE, (tag) => {
      tags.push(tag);
      return `HTVVMTAG${tags.length - 1}END`;
    });
    const withMath = splitRichExamSegments(placeholder)
      .map((seg) => {
        if (seg.type !== 'math') return seg.raw;
        const rawTex = String(seg.tex || '').trim();
        if (!rawTex) return seg.raw;
        const tex = prepareExamMathForKatex(rawTex);
        try { return katex.renderToString(tex, { displayMode: Boolean(seg.displayMode), throwOnError: false, trust: false, strict: 'ignore' }); }
        catch { return seg.raw; }
      })
      .join('');
    return withMath.replace(/HTVVMTAG(\d+)END/g, (_m, idx) => tags[Number(idx)] ?? '');
  }

  let source = raw;
  const tokens = [];
  const stash = html => {
    const token = `HTVVMHTMLTOKEN${tokens.length}END`;
    tokens.push([token, html]);
    return token;
  };

  source = source.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (all, alt, rawUrl) => {
    const url = String(rawUrl).trim();
    const isDataImage = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(url);
    const isHttps = /^https:\/\//i.test(url);
    if (!isDataImage && !isHttps) return all;
    return stash(`<img class="exam-markdown-image" src="${escapeHTML(url)}" alt="${escapeHTML(alt)}" loading="lazy">`);
  });
  source = source.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, (_all, labelText, url) =>
    stash(`<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(labelText)}</a>`));

  source = splitRichExamSegments(source)
    .map((seg) => {
      if (seg.type !== 'math') return seg.raw;
      const rawTex = String(seg.tex || '').trim();
      if (!rawTex) return seg.raw;
      const tex = prepareExamMathForKatex(rawTex);
      try {
        return stash(katex.renderToString(tex, { displayMode: Boolean(seg.displayMode), throwOnError: false, trust: false, strict: 'ignore' }));
      } catch { return seg.raw; }
    })
    .join('');

  const inline = text => {
    let html = escapeHTML(text);
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    html = html.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    html = html.replace(/(^|[^_])_([^_\n]+)_(?!_)/g, '$1<em>$2</em>');
    return html;
  };
  const lines = source.split(/\r?\n/);
  const out = [];
  let paragraph = [], listType = '';
  const flushParagraph = () => {
    if (paragraph.length) { out.push(`<p>${paragraph.map(inline).join('<br>')}</p>`); paragraph = []; }
  };
  const flushList = () => { if (listType) { out.push(`</${listType}>`); listType = ''; } };
  for (const line of lines) {
    if (!line.trim()) { flushParagraph(); flushList(); continue; }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    const quote = line.match(/^\s*>\s?(.*)$/);
    if (heading) { flushParagraph(); flushList(); const level = heading[1].length; out.push(`<h${level + 2}>${inline(heading[2])}</h${level + 2}>`); }
    else if (unordered || ordered) {
      flushParagraph(); const nextType = unordered ? 'ul' : 'ol';
      if (listType && listType !== nextType) flushList();
      if (!listType) { listType = nextType; out.push(`<${listType}>`); }
      out.push(`<li>${inline((unordered || ordered)[1])}</li>`);
    } else if (quote) { flushParagraph(); flushList(); out.push(`<blockquote>${inline(quote[1])}</blockquote>`); }
    else { flushList(); paragraph.push(line); }
  }
  flushParagraph(); flushList();
  let html = out.join('');
  for (const [token, replacement] of tokens) html = html.split(token).join(replacement);
  return html;
}
function setRichText(node, value) { node.innerHTML = richMathHTML(value); }
function imageDataURL(value) {
  return typeof value === 'string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(value) && value.length <= 300000 ? value : '';
}
function renderDedicatedLatex(value) {
  if (!String(value || '').trim()) return '';
  try { return katex.renderToString(prepareExamMathForKatex(String(value)), { displayMode: true, throwOnError: false, trust: false, strict: 'ignore' }); }
  catch { return escapeHTML(value); }
}

let ticker = null, autosaveTicker = null, draftSaveTimer = null, lockdownCleanup = null, studioUnmount = null;
let current = null, answers = {}, currentExamId = null;

function unmountActiveStudio() {
  if (studioUnmount) {
    try { studioUnmount(); } catch { /* ignore */ }
    studioUnmount = null;
  }
}
function clearTimer() {
  unmountActiveStudio();
  if (ticker) clearInterval(ticker);
  if (autosaveTicker) clearInterval(autosaveTicker);
  if (draftSaveTimer) clearTimeout(draftSaveTimer);
  ticker = autosaveTicker = draftSaveTimer = null;
}
function exitExamLockdown() {
  if (lockdownCleanup) { try { lockdownCleanup(); } catch {} lockdownCleanup = null; }
  document.body.classList.remove('is-exam-lockdown');
  AppStore.set('examLockdown', false);
  AppStore.set('activeExamId', null);
  AppStore.set('notice', '');
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
}
function enterExamLockdown(id, { onLeaveScreen, onFullscreenChange, onPageHide } = {}) {
  if (lockdownCleanup) { try { lockdownCleanup(); } catch {} lockdownCleanup = null; }
  document.body.classList.add('is-exam-lockdown');
  AppStore.set('examLockdown', true);
  AppStore.set('activeExamId', id);
  AppStore.set('notice', '');
  try { history.pushState({ examLockdown: true, id }, '', '/exam'); } catch {}
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.documentElement.requestFullscreen?.().catch(() => {});

  const onBeforeUnload = (event) => {
    onPageHide?.();
    event.preventDefault();
    event.returnValue = '';
    return '';
  };
  const onHide = () => { onPageHide?.(); };
  const onVisibility = () => {
    if (document.hidden) {
      onPageHide?.();
      onLeaveScreen?.(true);
    } else {
      onLeaveScreen?.(false);
    }
  };
  const onFsChange = () => { onFullscreenChange?.(Boolean(document.fullscreenElement)); };
  const onKeyDown = (event) => {
    const tag = (event.target?.tagName || '').toLowerCase();
    const isEditable = tag === 'input' || tag === 'textarea' || event.target?.isContentEditable;
    if ((event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) || (event.key === 'Backspace' && !isEditable)) {
      event.preventDefault();
    }
  };
  window.addEventListener('beforeunload', onBeforeUnload);
  window.addEventListener('pagehide', onHide);
  document.addEventListener('visibilitychange', onVisibility);
  document.addEventListener('fullscreenchange', onFsChange);
  window.addEventListener('keydown', onKeyDown, true);
  lockdownCleanup = () => {
    window.removeEventListener('beforeunload', onBeforeUnload);
    window.removeEventListener('pagehide', onHide);
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('fullscreenchange', onFsChange);
    window.removeEventListener('keydown', onKeyDown, true);
  };
}

async function api(action, payload = {}, method = 'POST') {
  if (!auth?.currentUser) throw Object.assign(Error('Bạn cần đăng nhập Google để sử dụng phòng thi.'), { code: 'AUTH_REQUIRED' });
  const token = await auth.currentUser.getIdToken();
  const url = method === 'GET' ? `/api/exam?${new URLSearchParams({ action, ...payload })}` : '/api/exam';
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}) },
    body: method === 'POST' ? JSON.stringify({ action, ...payload }) : undefined,
    cache: 'no-store'
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(Error(data.error || `HTTP ${response.status}`), { status: response.status, code: data.code || '' });
  return data;
}
function label(text) { return E('label', 'exam-label', text); }

async function renderExamPdf(id, host) {
  const token = await auth.currentUser.getIdToken();
  const response = await fetch(`/api/exam?${new URLSearchParams({ action: 'document', id })}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (!response.ok) throw Error((await response.json().catch(() => ({}))).error || `HTTP ${response.status}`);
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await response.arrayBuffer()) }).promise;
  host.replaceChildren();
  const cssWidth = Math.max(300, host.clientWidth - 24);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const viewport = page.getViewport({ scale: (cssWidth / page.getViewport({ scale: 1 }).width) * dpr });
    const canvas = document.createElement('canvas');
    canvas.className = 'exam-pdf-page';
    canvas.width = Math.floor(viewport.width); canvas.height = Math.floor(viewport.height);
    canvas.oncontextmenu = event => event.preventDefault();
    host.append(canvas);
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
  }
}
function field(type, placeholder, value = '') {
  const el = E(type === 'textarea' ? 'textarea' : 'input', 'exam-input');
  if (type !== 'textarea') el.type = type;
  el.placeholder = placeholder;
  el.value = value;
  return el;
}
function panel(title) { const d = E('section', 'exam-panel'); d.append(E('h3', 'exam-heading', title)); return d; }
function showError(host, error) { host.replaceChildren(E('p', 'exam-error', error.message || String(error))); }
function requireLogin(host) {
  if (!AppStore.get('user')) {
    const box = panel('Đăng nhập để mở Phòng thi');
    box.append(
      E('p', 'exam-message', 'Dùng tài khoản Google để vào phòng thi, lưu bài tự động và xem lịch sử chấm điểm.'),
      button('Đăng nhập Google', 'primary-btn', async () => {
        try { await signInGoogle(); } catch (err) { AppStore.set('notice', describeAuthError(err)); }
      })
    );
    host.replaceChildren(box);
    return false;
  }
  return true;
}
function scopeUid() { return auth?.currentUser?.uid || AppStore.get('user')?.uid || 'guest'; }
function draftKey(uid, id) { return `htvvm-exam-draft-v1:${encodeURIComponent(uid)}:${encodeURIComponent(id)}`; }
function cloneAnswers(value) { try { return JSON.parse(JSON.stringify(value || {})); } catch { return {}; } }
function readLocalDraft(uid, id) {
  try {
    const value = JSON.parse(localStorage.getItem(draftKey(uid, id)) || 'null');
    if (!value || value.id !== id || !value.answers || typeof value.answers !== 'object' || Array.isArray(value.answers)) return null;
    return value;
  } catch { return null; }
}
function writeLocalDraft(uid, id, draftAnswers, flaggedQuestions = []) {
  try { localStorage.setItem(draftKey(uid, id), JSON.stringify({ id, answers: cloneAnswers(draftAnswers), flaggedQuestions: Array.isArray(flaggedQuestions) ? [...new Set(flaggedQuestions.filter(x => typeof x === 'string'))].slice(0, MAX_EXAM_QUESTIONS) : [], savedAt: Date.now() })); return true; }
  catch { return false; }
}
function removeLocalDraft(uid, id) { try { localStorage.removeItem(draftKey(uid, id)); } catch {} }
function answeredCount(value) {
  return Object.values(value || {}).filter(answer => answer !== null && answer !== undefined && answer !== '' && !(Array.isArray(answer) && answer.every(x => x === null || x === undefined))).length;
}

function summarizeScoringLine(exam) {
  const counts = exam.counts || { I: 0, II: 0, III: 0 };
  const cfg = exam.scoringConfig;
  if (!cfg) {
    return `Phần I: ${counts.I || 0} câu · Phần II: ${counts.II || 0} câu (10/25/50/100%) · Phần III: ${counts.III || 0} câu (Thang 10)`;
  }
  const parts = [];
  if (counts.I > 0) {
    const tot = cfg.partTotals?.I > 0 ? cfg.partTotals.I : (counts.I * (cfg.perQuestion?.I ?? 0.25));
    parts.push(`Phần I: ${counts.I} câu (${Number(tot).toFixed(2)}đ)`);
  }
  if (counts.II > 0) {
    const tot = cfg.partTotals?.II > 0 ? cfg.partTotals.II : (counts.II * (cfg.perQuestion?.II ?? 1));
    parts.push(`Phần II: ${counts.II} câu Đ/S (${Number(tot).toFixed(2)}đ · 10/25/50/100%)`);
  }
  if (counts.III > 0) {
    const tot = cfg.partTotals?.III > 0 ? cfg.partTotals.III : (counts.III * (cfg.perQuestion?.III ?? 0.5));
    parts.push(`Phần III: ${counts.III} câu (${Number(tot).toFixed(2)}đ)`);
  }
  return parts.join(' · ') + (cfg.normalizeTo10 ? ' · Quy đổi thang 10' : '');
}

export function renderExam() {
  clearTimer();
  const wrap = E('div', 'exam-root');

  const showcase = E('section', 'exam-showcase');
  const copy = E('div', 'exam-showcase-copy');
  copy.append(
    E('h2', 'exam-showcase-title', 'Phòng thi & chấm điểm tự động'),
    E('p', 'exam-showcase-subtitle', 'Hỗ trợ 2 chế độ làm bài (Đề & phiếu OMR riêng hoặc Phiếu & đề chung quét từ Word/PDF/Soạn đề), mật khẩu phòng, chia điểm linh hoạt từng phần chuẩn BGD 2025 và chia sẻ bằng link trực tiếp hoặc mã QR.')
  );
  const bar = E('div', 'exam-tabs');
  const body = E('div', 'exam-body');
  const openList = () => {
    clearTimer();
    try { if (location.search || /^\/exam\/[A-Za-z0-9]{12}$/i.test(location.pathname)) history.replaceState({}, '', '/exam'); } catch {}
    showList(body);
    body.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const openCreator = () => {
    clearTimer();
    showCreator(body);
    body.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const ctas = E('div', 'exam-showcase-actions');
  ctas.append(
    button('Mở kho đề thi', 'primary-btn', openList),
    button('Tạo phòng thi mới', 'exam-showcase-secondary', openCreator)
  );
  copy.append(ctas);
  showcase.append(copy);

  const actions = [
    ['Kho đề', () => { try { history.replaceState({}, '', '/exam'); } catch {} showList(body); }],
    ['Vào bằng link / mã', () => showJoin(body)],
    ['Lịch sử & thống kê', () => showHistory(body)],
    ['Sổ tay câu sai', () => showMistakes(body)],
    ['Tạo phòng thi', () => showCreator(body)]
  ];
  for (const [name, action] of actions) {
    bar.append(button(name, 'exam-tab', () => {
      if (AppStore.get('examLockdown')) return;
      clearTimer();
      action();
      body.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
  }
  const openA4Top = button('', 'exam-tab', () => {
    if (AppStore.get('examLockdown')) return;
    navigate('/exam-paper');
  });
  openA4Top.append(icon('exam-paper', 15), document.createTextNode(' Mở Soạn đề →'));
  bar.append(openA4Top);
  wrap.append(showcase, bar, body);

  const directRoomId = extractExamRoomIdFromLocation();
  let hasPendingPaper = false;
  try { hasPendingPaper = Boolean(localStorage.getItem('htvvm_pending_exam_paper')); } catch { /* ignore */ }

  const loadInitialView = () => {
    if (directRoomId) {
      showRoomLobby(body, directRoomId);
    } else if (hasPendingPaper) {
      showCreator(body);
    } else {
      showList(body);
    }
  };

  loadInitialView();

  // If the user opened a direct QR/Link room while logged out, automatically open the lobby once Google sign-in completes.
  let lastUid = AppStore.get('user')?.uid || '';
  const unsubUser = AppStore.subscribe('user', (nextUser) => {
    if (!wrap.isConnected) {
      unsubUser();
      return;
    }
    const nextUid = nextUser?.uid || '';
    if (nextUid && nextUid !== lastUid && !AppStore.get('examLockdown')) {
      lastUid = nextUid;
      const roomIdNow = extractExamRoomIdFromLocation();
      if (roomIdNow) showRoomLobby(body, roomIdNow);
      else showList(body);
    }
  });
  const obs = new MutationObserver(() => {
    if (!wrap.isConnected) {
      unmountActiveStudio();
      unsubUser();
      obs.disconnect();
    }
  });
  obs.observe(document.getElementById('main-content') || document.body, { childList: true });

  return wrap;
}

async function deleteExamById(host, examId, examTitle, onDeleted) {
  if (!confirm(`Xóa vĩnh viễn đề thi “${examTitle}” (Mã ${examId}) cùng toàn bộ dữ liệu lượt làm bài khỏi hệ thống?`)) return;
  try {
    await api('delete', { id: examId });
    removeLocalDraft(scopeUid(), examId);
    if (onDeleted) onDeleted();
    else showList(host);
  } catch (err) {
    alert(err.message || String(err));
  }
}
function formatDateTime(ts) {
  if (!ts) return '';
  return new Date(ts).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
}
function toLocalDatetimeInput(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function formatDurationClock(ms) {
  const sec = Math.max(0, Math.round(Number(ms || 0) / 1000));
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${m}p ${String(s).padStart(2, '0')}s`;
}

async function showRoomLobby(host, rawId, opts = {}) {
  const id = parseRoomIdFromInput(rawId) || String(rawId || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{12}$/.test(id)) {
    return showError(host, Error('Liên kết hoặc mã phòng thi không hợp lệ (cần mã 12 ký tự).'));
  }
  try {
    if (location.pathname !== '/exam' || location.search !== `?room=${id}`) {
      history.replaceState({}, '', `/exam?room=${id}`);
    }
  } catch { /* ignore */ }

  if (!AppStore.get('user')) {
    const p = panel(`Sảnh vào phòng thi · ${id}`);
    p.classList.add('exam-lobby-panel');
    p.append(
      E('p', 'exam-message', 'Bạn đang mở liên kết phòng thi trực tuyến. Hãy đăng nhập Google để hệ thống nạp thông tin phòng, lưu bài tự động và ghi nhận kết quả.'),
      button('Đăng nhập Google để vào phòng thi →', 'primary-btn', async () => {
        try { await signInGoogle(); } catch (err) { AppStore.set('notice', describeAuthError(err)); }
      })
    );
    host.replaceChildren(p);
    return;
  }

  host.replaceChildren(E('p', 'exam-message', `Đang tải thông tin phòng thi ${id}…`));
  try {
    const { exam } = await api('detail', { id }, 'GET');
    const p = panel(exam.title || `Phòng thi ${id}`);
    p.classList.add('exam-lobby-panel');

    const badges = E('div', 'exam-card-badges');
    const isUnified = exam.displayMode === 'unified_inline';
    badges.append(
      E('span', `exam-card-pill ${isUnified ? 'is-unified' : 'is-doc'}`, isUnified ? 'Kiểu 2 · Phiếu & đề chung' : 'Kiểu 1 · Đề & phiếu riêng'),
      E('span', 'exam-card-pill exu-tabular', `${exam.durationMinutes} phút`)
    );
    if (exam.hasPassword) badges.append(E('span', 'exam-card-pill is-locked', 'Có mật khẩu phòng'));
    if (exam.isOwner) badges.append(E('span', 'exam-card-pill is-owner', 'Chủ phòng'));
    if (exam.isLocked) badges.append(E('span', 'exam-card-pill is-locked', exam.manualLocked ? 'Đang khóa' : 'Đã hết hạn'));
    else if (exam.deadlineAt) badges.append(E('span', 'exam-card-pill is-deadline', `Hạn nộp: ${formatDateTime(exam.deadlineAt)}`));
    if (exam.hasActiveAttempt) badges.append(E('span', 'exam-card-pill is-active', 'Đang có lượt làm dở'));

    const totalQ = (exam.counts?.I || 0) + (exam.counts?.II || 0) + (exam.counts?.III || 0);
    const metaGrid = E('div', 'exam-lobby-meta-grid');
    for (const [k, v] of [
      ['Người tạo đề', exam.ownerName || 'Giáo viên'],
      ['Số câu & Thời lượng', `${totalQ} câu · ${exam.durationMinutes} phút`],
      ['Số lượt làm', exam.maxAttempts > 0 ? `Đã làm ${exam.myAttemptsCount || 0}/${exam.maxAttempts} lượt` : `Đã làm ${exam.myAttemptsCount || 0} lượt (không giới hạn)`],
      ['Cơ cấu điểm', summarizeScoringLine(exam)]
    ]) {
      const box = E('div', 'exam-lobby-meta-item');
      box.append(E('small', '', k), E('strong', 'exu-tabular', v));
      metaGrid.append(box);
    }

    p.append(badges, metaGrid);

    const needsPassword = Boolean(exam.hasPassword && !exam.isOwner && !exam.hasActiveAttempt);
    let passInput = null;
    const errMsg = E('p', 'exam-error', opts.passwordError || '');
    errMsg.hidden = !opts.passwordError;

    if (needsPassword) {
      const passBox = E('div', 'exam-lobby-password-box');
      passBox.append(label('Mật khẩu vào phòng thi'));
      const passRow = E('div', 'exam-password-input-row');
      passInput = field('password', 'Nhập mật khẩu giáo viên cung cấp…', '');
      passInput.autocomplete = 'off';
      const toggleVis = button('Hiện', 'exam-tab', () => {
        const show = passInput.type === 'password';
        passInput.type = show ? 'text' : 'password';
        toggleVis.textContent = show ? 'Ẩn' : 'Hiện';
      });
      passRow.append(passInput, toggleVis);
      passBox.append(passRow, E('small', 'exam-drive-tip', 'Mật khẩu được kiểm tra trực tiếp trên máy chủ trước khi mở đề.'));
      p.append(passBox);
    } else if (exam.hasPassword && exam.isOwner) {
      p.append(E('small', 'exam-drive-tip', 'Bạn là chủ phòng nên có thể vào thẳng kiểm tra đề mà không cần nhập mật khẩu.'));
    }

    p.append(errMsg);

    const blockedNew = (exam.isLocked || exam.canRetake === false) && !exam.hasActiveAttempt;
    const startLabel = exam.hasActiveAttempt
      ? 'Tiếp tục lượt làm bài →'
      : exam.isLocked
        ? 'Phòng thi đang khóa'
        : exam.canRetake === false
          ? `Đã hết ${exam.maxAttempts} lượt làm`
          : exam.myAttemptsCount > 0
            ? `Bắt đầu làm lại (Lượt #${exam.myAttemptsCount + 1}) →`
            : 'Bắt đầu làm bài →';

    const doStart = () => {
      const pw = passInput ? passInput.value.trim() : '';
      if (needsPassword && !pw) {
        errMsg.textContent = 'Vui lòng nhập mật khẩu phòng thi trước khi bắt đầu.';
        errMsg.hidden = false;
        passInput.focus();
        return;
      }
      begin(host, exam.id, { password: pw, retake: exam.myAttemptsCount > 0 && !exam.hasActiveAttempt });
    };
    if (passInput) {
      passInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); doStart(); }
      });
    }

    const startBtn = button(startLabel, 'primary-btn', doStart);
    if (blockedNew) startBtn.disabled = true;

    const shareBtn = button('', 'exam-tab exu-btn-inline', () => openShareRoomModal({ exam }));
    shareBtn.append(icon('qr', 14), document.createTextNode(' Chia sẻ Link · QR'));

    const lbBtn = button('', 'exam-tab exu-btn-inline', () => showLeaderboard(host, exam.id, exam.title));
    lbBtn.append(icon('trophy', 14), document.createTextNode(' Bảng xếp hạng'));

    const backBtn = button('Quay về kho đề', 'exam-tab', () => {
      try { history.replaceState({}, '', '/exam'); } catch {}
      showList(host);
    });

    const actRow = E('div', 'exam-tabs');
    actRow.append(startBtn, shareBtn, lbBtn, backBtn);
    if (exam.myAttemptsCount > 0) {
      actRow.append(button('Xem lại bài đã nộp', 'exam-tab', () => reviewHistory(host, exam.id)));
    }
    p.append(actRow);
    host.replaceChildren(p);
    if (passInput) passInput.focus();
  } catch (e) {
    showError(host, e);
  }
}

async function showList(host) {
  host.replaceChildren(E('p', 'exam-message', 'Đang tải danh sách đề...'));
  if (!requireLogin(host)) return;
  try {
    const data = await api('list', {}, 'GET');
    const section = panel('Kho đề thi trực tuyến'), grid = E('div', 'exam-grid');
    if (!data.exams.length) grid.append(E('p', 'exam-message', 'Chưa có đề thi. Hãy dùng mục “Tạo phòng thi” để tạo đề đầu tiên.'));
    for (const x of data.exams) {
      const card = E('article', 'exam-card');
      const isUnified = x.displayMode === 'unified_inline';
      const badgeRow = E('div', 'exam-card-badges');
      badgeRow.append(
        E('span', `exam-card-pill ${isUnified ? 'is-unified' : x.hasSourceDocument ? 'is-doc' : ''}`, isUnified ? 'Kiểu 2 · Phiếu & đề chung' : x.hasSourceDocument ? 'Kiểu 1 · Đề PDF / Drive' : 'Kiểu 1 · Đề & phiếu riêng')
      );
      if (x.hasPassword) {
        badgeRow.append(E('span', 'exam-card-pill is-locked', 'Có mật khẩu'));
      }
      if (x.isOwner) {
        badgeRow.append(E('span', 'exam-card-pill is-owner', 'Của bạn'));
        if (x.pendingModerationCount > 0) {
          badgeRow.append(E('span', 'exam-card-pill is-pending-mod', `${x.pendingModerationCount} bài chờ duyệt`));
        }
      }
      if (x.isLocked) {
        badgeRow.append(E('span', 'exam-card-pill is-locked', x.manualLocked ? 'Đang khóa' : 'Đã hết hạn nộp'));
      } else if (x.deadlineAt) {
        badgeRow.append(E('span', 'exam-card-pill is-deadline', `Hạn: ${formatDateTime(x.deadlineAt)}`));
      }
      if (x.hasActiveAttempt) {
        badgeRow.append(E('span', 'exam-card-pill is-active', 'Đang làm dở'));
      } else if (x.myAttemptsCount > 0) {
        badgeRow.append(E('span', 'exam-card-pill is-done exu-tabular', `${x.myAttemptsCount}${x.maxAttempts > 0 ? `/${x.maxAttempts}` : ''} lượt · Cao nhất ${Number(x.myBestScore || 0).toFixed(2)}đ`));
      } else if (x.maxAttempts > 0) {
        badgeRow.append(E('span', 'exam-card-pill', `Tối đa ${x.maxAttempts} lượt`));
      }

      const totalQ = (x.counts?.I || 0) + (x.counts?.II || 0) + (x.counts?.III || 0);
      const cardActions = E('div', 'exam-card-actions');
      const exhausted = !x.isLocked && x.canRetake === false && !x.hasActiveAttempt;
      const blockedNew = (x.isLocked || x.canRetake === false) && !x.hasActiveAttempt;
      const enterLabel = x.hasActiveAttempt
        ? 'Tiếp tục làm bài →'
        : x.isLocked
          ? 'Đã khóa phòng'
          : exhausted
            ? `Đã hết ${x.maxAttempts} lượt`
            : x.myAttemptsCount > 0
              ? `Làm lại (Lượt #${x.myAttemptsCount + 1}) →`
              : x.hasPassword && !x.isOwner
                ? 'Nhập mật khẩu vào phòng →'
                : 'Vào phòng →';
      const enterBtn = button(enterLabel, 'primary-btn', () => {
        if (x.hasPassword && !x.isOwner && !x.hasActiveAttempt) {
          showRoomLobby(host, x.id);
        } else {
          begin(host, x.id);
        }
      });
      if (blockedNew) enterBtn.disabled = true;

      const reviewBtn = x.myAttemptsCount > 0
        ? button('Xem lại bài', 'exam-card-tool-btn', () => reviewHistory(host, x.id))
        : null;

      const rankBtn = button('', 'exam-card-tool-btn', () => showLeaderboard(host, x.id, x.title));
      rankBtn.title = 'Xem bảng xếp hạng của đề này';
      rankBtn.append(icon('trophy', 14), document.createTextNode(' Xếp hạng'));

      const shareBtn = button('', 'exam-card-tool-btn', () => {
        openShareRoomModal({
          exam: x,
          onOpenRoom: blockedNew ? null : () => (x.hasPassword && !x.isOwner && !x.hasActiveAttempt ? showRoomLobby(host, x.id) : begin(host, x.id))
        });
      });
      shareBtn.title = 'Lấy đường link & mã QR phòng thi';
      shareBtn.append(icon('qr', 14), document.createTextNode(' Link · QR'));

      cardActions.append(enterBtn, ...(reviewBtn ? [reviewBtn] : []), rankBtn, shareBtn);

      let lockDrawer = null;
      if (x.isOwner) {
        const subCountLabel = x.pendingModerationCount > 0
          ? ` Bài làm (${x.submissionsCount || 0}) · ${x.pendingModerationCount} duyệt`
          : ` Bài làm (${x.submissionsCount || 0})`;
        const submissionsBtn = button('', `exam-card-tool-btn${x.pendingModerationCount > 0 ? ' is-alert' : ''}`, () => showSubmissions(host, x.id, x.title));
        submissionsBtn.title = 'Xem bài làm học sinh và duyệt vi phạm thoát màn hình';
        submissionsBtn.append(icon('exam-paper', 14), document.createTextNode(subCountLabel));

        const lockToggleBtn = button('', 'exam-card-tool-btn', () => {
          if (lockDrawer) lockDrawer.hidden = !lockDrawer.hidden;
        });
        lockToggleBtn.title = 'Cài đặt khóa phòng, mật khẩu, hạn nộp & số lượt làm';
        lockToggleBtn.append(icon('lock', 14), document.createTextNode(x.isLocked ? ' Mở khóa / MK' : ' Khóa / MK'));

        const delBtn = button('', 'exam-card-delete-btn', () => {
          delBtn.disabled = true;
          deleteExamById(host, x.id, x.title, () => showList(host)).finally(() => { delBtn.disabled = false; });
        });
        delBtn.title = 'Xóa đề thi này khỏi cơ sở dữ liệu';
        delBtn.append(icon('trash', 14), document.createTextNode(' Xóa'));
        cardActions.append(submissionsBtn, lockToggleBtn, delBtn);

        lockDrawer = E('div', 'exam-owner-lock-drawer');
        lockDrawer.hidden = true;
        const lockStatusMsg = E('small', 'exam-drive-tip', x.isLocked
          ? 'Phòng thi đang khóa. Chỉ bạn (người tạo đề) mới có quyền mở lại.'
          : x.hasPassword
            ? 'Đang mở (có mật khẩu bảo vệ).'
            : 'Đang mở tự do cho học sinh vào làm bài.');
        const dlInput = field('datetime-local', '', toLocalDatetimeInput(x.deadlineAt));
        const maxAttInput = field('number', '0 = không giới hạn', String(x.maxAttempts || 0));
        maxAttInput.min = '0'; maxAttInput.max = '50'; maxAttInput.step = '1';
        const passUpdateInput = field('text', x.hasPassword ? 'Nhập mật khẩu mới (4–32 ký tự) để đổi…' : 'Đặt mật khẩu phòng (4–32 ký tự)…', '');
        passUpdateInput.maxLength = 32;

        const drawerBtns = E('div', 'exam-owner-lock-actions');
        const saveLockBtn = button(x.manualLocked ? 'Mở khóa & Lưu' : 'Lưu cài đặt', 'exam-tab', async () => {
          saveLockBtn.disabled = true;
          try {
            const rawVal = dlInput.value.trim();
            const parsedTs = rawVal ? new Date(rawVal).getTime() : null;
            if (rawVal && (!Number.isFinite(parsedTs) || parsedTs <= Date.now() + 60_000)) {
              throw Error('Hạn nộp mới phải lớn hơn thời điểm hiện tại ít nhất 1 phút.');
            }
            const nextLimit = maxAttInput.value.trim() === '' ? 0 : Number(maxAttInput.value);
            if (!Number.isInteger(nextLimit) || nextLimit < 0 || nextLimit > 50) {
              throw Error('Số lần làm tối đa phải là số nguyên 0–50 (0 = không giới hạn).');
            }
            const newPass = passUpdateInput.value.trim();
            if (newPass && (newPass.length < 4 || newPass.length > 32)) {
              throw Error('Mật khẩu phòng thi phải từ 4 đến 32 ký tự.');
            }
            await api('update-lock', {
              id: x.id,
              manualLocked: false,
              deadlineAt: parsedTs,
              maxAttempts: nextLimit,
              ...(newPass ? { password: newPass } : {})
            });
            showList(host);
          } catch (err) {
            lockStatusMsg.textContent = `${err.message || String(err)}`;
            saveLockBtn.disabled = false;
          }
        });
        const instantBtn = button(x.isLocked ? 'Mở lại không giới hạn' : 'Khóa phòng ngay', x.isLocked ? 'primary-btn' : 'exam-card-delete-btn', async () => {
          instantBtn.disabled = true;
          try {
            if (x.isLocked) {
              const clearExpiredDeadline = x.deadlineAt && x.deadlineAt <= Date.now();
              await api('update-lock', { id: x.id, manualLocked: false, ...(clearExpiredDeadline ? { deadlineAt: null } : {}) });
            } else {
              await api('update-lock', { id: x.id, manualLocked: true });
            }
            showList(host);
          } catch (err) {
            lockStatusMsg.textContent = `${err.message || String(err)}`;
            instantBtn.disabled = false;
          }
        });
        drawerBtns.append(saveLockBtn, instantBtn);
        if (x.hasPassword) {
          const removePassBtn = button('Gỡ mật khẩu', 'exam-tab', async () => {
            removePassBtn.disabled = true;
            try {
              await api('update-lock', { id: x.id, password: '' });
              showList(host);
            } catch (err) {
              lockStatusMsg.textContent = `${err.message || String(err)}`;
              removePassBtn.disabled = false;
            }
          });
          drawerBtns.append(removePassBtn);
        }
        if (x.deadlineAt) {
          const clearDlBtn = button('Bỏ hạn nộp', 'exam-tab', async () => {
            clearDlBtn.disabled = true;
            try {
              await api('update-lock', { id: x.id, manualLocked: false, deadlineAt: null });
              showList(host);
            } catch (err) {
              lockStatusMsg.textContent = `${err.message || String(err)}`;
              clearDlBtn.disabled = false;
            }
          });
          drawerBtns.append(clearDlBtn);
        }
        lockDrawer.append(
          label('Mật khẩu phòng thi (bỏ trống nếu giữ nguyên)'),
          passUpdateInput,
          label('Hạn chót tự động khóa phòng (tùy chọn)'),
          dlInput,
          label('Số lần làm tối đa (0 = không giới hạn)'),
          maxAttInput,
          drawerBtns,
          lockStatusMsg
        );
      }

      card.append(
        badgeRow,
        E('strong', 'exam-card-title', x.title),
        E('span', 'exu-tabular', `${x.durationMinutes} phút • ${totalQ} câu (${x.counts?.I || 0} · ${x.counts?.II || 0} · ${x.counts?.III || 0})${x.maxAttempts > 0 ? ` • Tối đa ${x.maxAttempts} lượt` : ''}`),
        cardActions,
        ...(lockDrawer ? [lockDrawer] : [])
      );
      grid.append(card);
    }
    section.append(grid); host.replaceChildren(section);
  } catch (e) { showError(host, e); }
}

function showJoin(host) {
  const p = panel('Vào phòng thi bằng Link hoặc Mã');
  const input = field('text', 'Dán đường link phòng thi (https://.../exam?room=...) hoặc mã 12 ký tự');
  const errEl = E('p', 'exam-error', '');
  errEl.hidden = true;
  const go = () => {
    const parsed = parseRoomIdFromInput(input.value);
    if (!parsed) {
      errEl.textContent = 'Không nhận diện được mã phòng thi (12 ký tự) từ đường link hoặc chuỗi bạn nhập.';
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;
    showRoomLobby(host, parsed);
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); go(); }
  });
  p.append(
    label('Đường link hoặc mã phòng thi'),
    input,
    errEl,
    button('Mở sảnh phòng thi →', 'primary-btn', go)
  );
  host.replaceChildren(p);
  input.focus();
}

async function begin(host, id, options = {}) {
  clearTimer();
  host.replaceChildren(E('p', 'exam-message', 'Đang kết nối phòng thi...'));
  try {
    const data = await api('start', {
      id,
      ...(options?.retake ? { retake: true } : {}),
      ...(options?.password ? { password: options.password } : {})
    });
    current = data; currentExamId = id;
    const uid = scopeUid();
    if (data.session.status === 'submitted') {
      removeLocalDraft(uid, id);
      return showResult(host, data.result, id, {
        autoSubmitted: Boolean(data.autoSubmittedSession),
        canRetake: data.canRetake !== false,
        attemptNumber: data.session.attemptNumber,
        maxAttempts: data.maxAttempts || data.exam?.maxAttempts || 0,
        examTitle: data.exam?.title || '',
        displayMode: data.exam?.displayMode || 'split_omr',
        scoringConfig: data.exam?.scoringConfig || null,
        sourceUrl: data.exam?.sourceUrl || null,
        questions: data.questions || [],
        leaveScreenCount: Number(data.leaveScreenCount) || 0,
        violationEvents: Array.isArray(data.violationEvents) ? data.violationEvents : [],
        reviewStatus: data.reviewStatus || 'clean'
      });
    }
    let cachedIdToken = await auth.currentUser?.getIdToken?.().catch(() => '') || '';

    const serverAnswers = data.session.draftAnswers && typeof data.session.draftAnswers === 'object' ? data.session.draftAnswers : {};
    const localDraft = readLocalDraft(uid, id);
    const localIsNewer = !!localDraft && Number(localDraft.savedAt || 0) > Number(data.session.draftUpdatedAt || 0);
    answers = cloneAnswers(localIsNewer ? localDraft.answers : serverAnswers);
    if (!answeredCount(answers) && localDraft && answeredCount(localDraft.answers)) answers = cloneAnswers(localDraft.answers);

    const isUnified = data.exam?.displayMode === 'unified_inline';
    const rawQuestions = data.questions || [];
    const questions = deterministicShuffleForAttempt(
      rawQuestions,
      `${id}:${data.session.attemptId || 'legacy'}`,
      {
        shuffleQuestions: isUnified ? Boolean(data.exam?.shuffleQuestions) : false,
        shuffleOptions: isUnified ? Boolean(data.exam?.shuffleOptions) : false
      }
    );
    const validQuestionIds = new Set(questions.map(q => q.id));
    const initialFlags = localIsNewer && Array.isArray(localDraft?.flaggedQuestions)
      ? localDraft.flaggedQuestions
      : (data.session.flaggedQuestions || localDraft?.flaggedQuestions || []);
    const flaggedQuestions = new Set((Array.isArray(initialFlags) ? initialFlags : []).filter(qid => validQuestionIds.has(qid)));

    const p = E('section', 'exam-runner-shell');
    let busy = false, draftSaveBusy = false, draftSaveQueued = false, omrFilter = 'all';
    let leaveScreenCount = Math.max(0, Number(data.session.leaveScreenCount) || 0);
    let enteredFullscreenOnce = Boolean(document.fullscreenElement);
    let lastViolationSentAt = 0;
    const initialPerf = performance.now(), serverAt = data.serverNow;
    const remaining = () => Math.max(0, data.session.endsAt - (serverAt + performance.now() - initialPerf));

    const submit = async (automatic = false) => {
      if (busy) return; busy = true;
      if (ticker) clearInterval(ticker); ticker = null;
      if (autosaveTicker) clearInterval(autosaveTicker); autosaveTicker = null;
      if (draftSaveTimer) clearTimeout(draftSaveTimer); draftSaveTimer = null;
      timer.textContent = automatic ? 'Hết giờ · đang nộp…' : 'Đang nộp bài…';
      status.textContent = 'Đang gửi phiếu trả lời lên máy chủ…';
      try {
        const output = await api('submit', { id, answers: cloneAnswers(answers), leaveScreenCount });
        removeLocalDraft(uid, id);
        exitExamLockdown();
        showResult(host, output.result, id, {
          autoSubmitted: Boolean(output.autoSubmitted || output.result?.autoSubmitted || automatic),
          attemptId: output.attemptId || output.result?.attemptId || '',
          attemptNumber: output.attemptNumber || output.result?.attemptNumber,
          canRetake: typeof output.canRetake === 'boolean' ? output.canRetake : (current?.exam ? !current.exam.isLocked : true),
          maxAttempts: output.maxAttempts ?? current?.exam?.maxAttempts ?? 0,
          examTitle: output.examTitle || current?.exam?.title || '',
          displayMode: output.displayMode || data.exam?.displayMode || 'split_omr',
          scoringConfig: output.scoringConfig || data.exam?.scoringConfig || null,
          sourceUrl: output.sourceUrl ?? current?.exam?.sourceUrl ?? null,
          questions: output.questions || rawQuestions,
          leaveScreenCount: Number(output.leaveScreenCount ?? leaveScreenCount) || 0,
          violationEvents: Array.isArray(output.violationEvents) ? output.violationEvents : [],
          reviewStatus: output.reviewStatus || (leaveScreenCount > 0 ? 'pending' : 'clean')
        });
      } catch (err) {
        busy = false;
        status.textContent = `Chưa nộp được (${err.message || 'lỗi mạng'}). Bấm Nộp bài để gửi lại.`;
        status.classList.add('exam-save-warning');
        if (remaining() > 0 && !ticker) ticker = setInterval(update, 250);
      }
    };
    const questionIsAnswered = (q) => {
      const value = answers[q.id];
      if (q.part === 'II') return Array.isArray(value) && value.some(v => v === true || v === false);
      return typeof value === 'string' && value.trim() !== '';
    };
    const confirmSubmit = () => {
      const done = questions.filter(questionIsAnswered).length;
      const msg = done < questions.length
        ? `Bạn mới làm ${done}/${questions.length} câu (còn ${questions.length - done} câu trống). Xác nhận nộp bài và mở khóa phòng thi?`
        : 'Xác nhận nộp bài làm, chấm điểm và mở khóa phòng thi?';
      if (confirm(msg)) submit(false);
    };

    const topBar = E('header', 'exam-run-topbar');
    const titleGroup = E('div', 'exam-run-title-group');
    const titleRow = E('div', 'exam-run-title-row');
    const lockBadge = E('span', 'exam-lock-pill');
    lockBadge.append(icon('lock', 12), document.createTextNode(' Khóa phòng thi · Đã tắt AI'));
    titleRow.append(E('strong', 'exam-run-title', data.exam.title), lockBadge);
    titleGroup.append(
      titleRow,
      E('span', 'exam-run-meta exu-tabular', `${isUnified ? 'Kiểu 2 · Phiếu & đề chung' : 'Kiểu 1 · Đề & phiếu riêng'} · Lượt #${data.attemptNumber || 1} · ${data.exam.durationMinutes} phút · Hết giờ tự động nộp`)
    );
    const controlsGroup = E('div', 'exam-run-controls');
    const violationBadge = E('span', 'exam-violation-pill exu-tabular', leaveScreenCount > 0 ? `Rời màn hình: ${leaveScreenCount}` : '');
    violationBadge.hidden = leaveScreenCount === 0;
    const answeredLabel = E('span', 'exam-run-progress-pill exu-tabular', `0/${questions.length} câu`);
    const timer = E('div', 'exam-run-clock exu-tabular', '--:--');
    const fullscreenButton = button('', 'exam-session-tool', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      } catch { status.textContent = 'Trình duyệt chặn toàn màn hình tự động; phòng thi vẫn đang được khóa.'; }
    });
    const setFsButtonLabel = (isFs) => {
      fullscreenButton.replaceChildren(icon('maximize', 14), document.createTextNode(isFs ? ' Thu nhỏ khung' : ' Toàn màn hình'));
    };
    setFsButtonLabel(Boolean(document.fullscreenElement));
    const topSubmitBtn = button('Nộp bài', 'primary-btn exam-run-submit-top', confirmSubmit);
    controlsGroup.append(violationBadge, answeredLabel, timer, fullscreenButton, topSubmitBtn);
    topBar.append(titleGroup, controlsGroup);

    const status = E('small', 'exam-save-status', answeredCount(answers) ? `Đã khôi phục ${answeredCount(answers)} câu đã lưu.` : 'Tự động lưu nháp mỗi lần chọn.');
    const progressFill = E('div', 'exam-progress-fill');
    const progressTrack = E('div', 'exam-progress-track');
    progressTrack.append(progressFill);

    const syncUIHooks = new Map();
    const omrRowMap = new Map();
    const paperItemMap = new Map();

    const applyOmrFilter = () => {
      for (const q of questions) {
        const row = omrRowMap.get(q.id);
        if (!row) continue;
        const ans = questionIsAnswered(q), flg = flaggedQuestions.has(q.id);
        row.hidden = (omrFilter === 'unanswered' && ans) || (omrFilter === 'flagged' && !flg);
      }
    };
    const updateProgress = () => {
      const count = questions.filter(questionIsAnswered).length;
      const total = questions.length;
      answeredLabel.textContent = `Đã làm ${count}/${total}`;
      progressFill.style.width = `${total ? (count / total) * 100 : 0}%`;
      for (const q of questions) {
        const hook = syncUIHooks.get(q.id);
        if (hook) hook();
      }
      applyOmrFilter();
    };
    const syncDraft = async () => {
      if (busy || !host.isConnected || data.session.status !== 'active') return;
      if (draftSaveBusy) { draftSaveQueued = true; return; }
      draftSaveBusy = true;
      const snapshot = cloneAnswers(answers), snapshotFlags = [...flaggedQuestions], snapshotUid = uid;
      try {
        if (scopeUid() !== snapshotUid) return;
        cachedIdToken = await auth.currentUser?.getIdToken?.().catch(() => cachedIdToken) || cachedIdToken;
        const saved = await api('save-draft', { id, answers: snapshot, flaggedQuestions: snapshotFlags });
        writeLocalDraft(uid, id, snapshot, snapshotFlags);
        status.textContent = `✓ Đã lưu nháp lúc ${new Date(saved.savedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
        status.classList.remove('exam-save-warning');
      } catch {
        status.textContent = '✓ Đã lưu trên máy · chờ đồng bộ mạng';
        status.classList.add('exam-save-warning');
      } finally {
        draftSaveBusy = false;
        if (draftSaveQueued) { draftSaveQueued = false; syncDraft(); }
      }
    };
    const queueDraftSave = () => {
      writeLocalDraft(uid, id, answers, [...flaggedQuestions]);
      status.textContent = 'Đang lưu nháp…';
      status.classList.remove('exam-save-warning');
      if (draftSaveTimer) clearTimeout(draftSaveTimer);
      draftSaveTimer = setTimeout(() => { draftSaveTimer = null; syncDraft(); }, 600);
    };
    const toggleFlag = (qid) => {
      if (flaggedQuestions.has(qid)) flaggedQuestions.delete(qid); else flaggedQuestions.add(qid);
      updateProgress(); queueDraftSave();
    };
    const scrollToQuestionOnPaper = (qid) => {
      const target = paperItemMap.get(qid);
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.classList.add('is-highlighted');
      setTimeout(() => target.classList.remove('is-highlighted'), 1200);
    };

    const partMeta = [
      ['I', 'PHẦN I · Trắc nghiệm nhiều phương án lựa chọn', 'Chọn 1 đáp án đúng A, B, C hoặc D'],
      ['II', 'PHẦN II · Câu trắc nghiệm đúng sai', 'Đúng 1 ý: 10% · 2 ý: 25% · 3 ý: 50% · 4 ý: 100%'],
      ['III', 'PHẦN III · Câu trắc nghiệm trả lời ngắn', 'Điền đáp số vào ô trống']
    ];

    let workspaceEl;
    if (isUnified) {
      // === KIỂU 2: PHIẾU VÀ ĐỀ CHUNG (UNIFIED INLINE) ===
      workspaceEl = E('div', 'exam-unified-workspace');
      const questionsCol = E('section', 'exam-unified-questions');
      const navPane = E('aside', 'exam-unified-nav-pane');
      const navCard = E('section', 'exam-omr-sheet-card');
      const navHead = E('div', 'exam-omr-card-head');
      const navTitleRow = E('div', 'exam-omr-title-row');
      navTitleRow.append(E('strong', '', 'BẢNG ĐIỀU HƯỚNG CÂU'), E('span', 'exam-omr-sub exu-tabular', `${questions.length} câu`));

      const filterBar = E('div', 'exam-omr-filter-bar');
      const filterBtns = new Map();
      for (const [fKey, fLabel] of [['all', 'Tất cả'], ['unanswered', 'Chưa làm'], ['flagged', '★ Xem lại']]) {
        const fb = button(fLabel, `exam-omr-filter-pill ${fKey === 'all' ? 'is-active' : ''}`, () => {
          omrFilter = fKey;
          for (const [k, btn] of filterBtns) btn.classList.toggle('is-active', k === fKey);
          applyOmrFilter();
        });
        filterBtns.set(fKey, fb);
        filterBar.append(fb);
      }
      navHead.append(navTitleRow, progressTrack, filterBar);
      const navGrid = E('div', 'exam-unified-nav-grid');
      const navFooter = E('div', 'exam-omr-sheet-footer');
      const bottomSubmitBtn = button('Nộp bài & Chấm điểm', 'primary-btn exam-omr-submit-btn', confirmSubmit);
      navFooter.append(status, bottomSubmitBtn);
      navCard.append(navHead, navGrid, navFooter);
      navPane.append(navCard);

      let globalIdx = 0;
      for (const [partCode, partTitle, partHint] of partMeta) {
        const partQuestions = questions.filter(q => q.part === partCode);
        if (!partQuestions.length) continue;

        const secBanner = E('div', 'exam-unified-part-head');
        secBanner.append(E('strong', '', partTitle), E('span', '', `${partQuestions.length} câu · ${partHint}`));
        questionsCol.append(secBanner);

        for (const q of partQuestions) {
          globalIdx += 1;
          const qNum = globalIdx;
          const card = E('article', 'exam-unified-q-card');
          paperItemMap.set(q.id, card);

          const cardHead = E('div', 'exam-unified-q-head');
          const numBadge = E('span', 'exu-q-num exu-tabular', `Câu ${qNum}`);
          const partTag = E('span', 'exu-type-tag', `Phần ${partCode}`);
          const leftHeadGroup = E('div', 'exu-row-actions');
          leftHeadGroup.append(numBadge, partTag);
          const flagBtn = button('☆ Xem lại', 'exam-unified-flag-btn', () => toggleFlag(q.id));
          cardHead.append(leftHeadGroup, flagBtn);
          card.append(cardHead);

          const stemWrap = E('div', 'exam-unified-stem exam-markdown-body');
          setRichText(stemWrap, q.prompt);
          card.append(stemWrap);

          const mainImg = imageDataURL(q.image);
          if (mainImg) {
            const img = document.createElement('img');
            img.className = 'exam-markdown-uploaded-image';
            img.src = mainImg;
            img.alt = `Hình minh họa câu ${qNum}`;
            card.append(img);
          }
          if (Array.isArray(q.extraImages)) {
            for (const exSrc of q.extraImages) {
              const safeSrc = imageDataURL(exSrc);
              if (!safeSrc) continue;
              const exImg = document.createElement('img');
              exImg.className = 'exam-markdown-uploaded-image';
              exImg.src = safeSrc;
              exImg.alt = `Hình phụ câu ${qNum}`;
              card.append(exImg);
            }
          }
          if (q.latex) {
            const fNode = E('div', 'exam-question-latex');
            fNode.innerHTML = renderDedicatedLatex(q.latex);
            card.append(fNode);
          }

          const navCell = button(String(qNum), 'exam-unified-nav-cell exu-tabular', () => scrollToQuestionOnPaper(q.id));
          omrRowMap.set(q.id, navCell);
          navGrid.append(navCell);

          if (q.part === 'I') {
            const optsWrap = E('div', 'exam-unified-mc-grid');
            const dispOpts = Array.isArray(q.displayOptions) && q.displayOptions.length === 4
              ? q.displayOptions
              : ['A', 'B', 'C', 'D'].map((l, idx) => ({
                  displayLetter: l,
                  origChoice: l,
                  text: q.options?.[idx] || `Phương án ${l}`,
                  image: q.optionImages?.[idx] || ''
                }));
            const optNodes = [];
            for (const opt of dispOpts) {
              const btn = button('', 'exam-unified-opt', () => {
                if (answers[q.id] === opt.origChoice) delete answers[q.id];
                else answers[q.id] = opt.origChoice;
                queueDraftSave();
                updateProgress();
              });
              const badge = E('span', 'exam-unified-opt-letter', opt.displayLetter);
              const contentBox = E('div', 'exam-unified-opt-body');
              const safeOptImg = imageDataURL(opt.image);
              if (safeOptImg) {
                const oi = document.createElement('img');
                oi.className = 'exam-unified-opt-img';
                oi.src = safeOptImg;
                oi.alt = `Phương án ${opt.displayLetter}`;
                contentBox.append(oi);
              } else {
                setRichText(contentBox, opt.text);
              }
              btn.append(badge, contentBox);
              optsWrap.append(btn);
              optNodes.push({ origChoice: opt.origChoice, node: btn, badge });
            }
            card.append(optsWrap);

            syncUIHooks.set(q.id, () => {
              const cur = answers[q.id] || '';
              const flg = flaggedQuestions.has(q.id);
              navCell.classList.toggle('is-answered', Boolean(cur));
              navCell.classList.toggle('is-flagged', flg);
              flagBtn.textContent = flg ? '★ Đã gắn cờ' : '☆ Xem lại';
              flagBtn.classList.toggle('is-flagged', flg);
              for (const { origChoice, node, badge } of optNodes) {
                const picked = cur === origChoice;
                node.classList.toggle('is-selected', picked);
                badge.classList.toggle('is-selected', picked);
              }
            });
          } else if (q.part === 'II') {
            const tfList = E('div', 'exam-unified-tf-list');
            const tfButtons = [];
            for (let i = 0; i < 4; i++) {
              const row = E('div', 'exam-unified-tf-row');
              const stmt = E('div', 'exam-unified-tf-text');
              const safeOptImg = imageDataURL(q.optionImages?.[i]);
              if (safeOptImg) {
                stmt.append(E('strong', '', `${'abcd'[i]}) `));
                const oi = document.createElement('img');
                oi.className = 'exam-unified-opt-img';
                oi.src = safeOptImg;
                oi.alt = `Ý ${'abcd'[i]}`;
                stmt.append(oi);
              } else {
                const lbl = E('strong', 'exam-unified-tf-letter', `${'abcd'[i]}) `);
                const inner = E('span', '');
                setRichText(inner, q.options?.[i] || `Nhận định ${'abcd'[i]}`);
                stmt.append(lbl, inner);
              }
              const pair = E('div', 'exam-omr-tf-pair');
              const btnD = button('Đúng', 'exam-omr-mini-tf exam-unified-tf-btn', () => {
                if (!Array.isArray(answers[q.id])) answers[q.id] = [null, null, null, null];
                answers[q.id][i] = answers[q.id][i] === true ? null : true;
                queueDraftSave(); updateProgress();
              });
              const btnS = button('Sai', 'exam-omr-mini-tf exam-unified-tf-btn', () => {
                if (!Array.isArray(answers[q.id])) answers[q.id] = [null, null, null, null];
                answers[q.id][i] = answers[q.id][i] === false ? null : false;
                queueDraftSave(); updateProgress();
              });
              pair.append(btnD, btnS);
              row.append(stmt, pair);
              tfList.append(row);
              tfButtons.push({ i, btnD, btnS });
            }
            card.append(tfList);

            syncUIHooks.set(q.id, () => {
              const arr = Array.isArray(answers[q.id]) ? answers[q.id] : [null, null, null, null];
              const flg = flaggedQuestions.has(q.id);
              const doneAny = arr.some(v => v === true || v === false);
              navCell.classList.toggle('is-answered', doneAny);
              navCell.classList.toggle('is-flagged', flg);
              flagBtn.textContent = flg ? '★ Đã gắn cờ' : '☆ Xem lại';
              flagBtn.classList.toggle('is-flagged', flg);
              for (const { i, btnD, btnS } of tfButtons) {
                btnD.classList.toggle('is-true', arr[i] === true);
                btnS.classList.toggle('is-false', arr[i] === false);
              }
            });
          } else {
            const shortWrap = E('div', 'exam-paper-short-inline');
            shortWrap.append(E('span', '', 'Nhập đáp số:'));
            const shortIn = field('text', 'Điền kết quả số (VD: 12,5 hoặc -4)…', typeof answers[q.id] === 'string' ? answers[q.id] : '');
            shortIn.inputMode = 'decimal';
            shortIn.maxLength = 200;
            shortIn.oninput = () => {
              answers[q.id] = shortIn.value;
              queueDraftSave(); updateProgress();
            };
            shortWrap.append(shortIn);
            card.append(shortWrap);

            syncUIHooks.set(q.id, () => {
              const val = typeof answers[q.id] === 'string' ? answers[q.id].trim() : '';
              const flg = flaggedQuestions.has(q.id);
              navCell.classList.toggle('is-answered', Boolean(val));
              navCell.classList.toggle('is-flagged', flg);
              flagBtn.textContent = flg ? '★ Đã gắn cờ' : '☆ Xem lại';
              flagBtn.classList.toggle('is-flagged', flg);
            });
          }

          questionsCol.append(card);
        }
      }
      workspaceEl.append(questionsCol, navPane);
    } else {
      // === KIỂU 1: ĐỀ VÀ PHIẾU RIÊNG (SPLIT WORKSPACE — GIỮ NGUYÊN CÁCH HIỆN TẠI) ===
      const splitLayout = E('div', 'exam-split-workspace');
      const leftPane = E('section', 'exam-left-paper-pane');
      const leftHead = E('div', 'exam-pane-head');
      leftHead.append(E('strong', '', 'ĐỀ THI'));

      const rightPane = E('aside', 'exam-right-omr-pane');
      const omrCard = E('section', 'exam-omr-sheet-card');
      const omrHead = E('div', 'exam-omr-card-head');
      const omrTitleRow = E('div', 'exam-omr-title-row');
      omrTitleRow.append(E('strong', '', 'PHIẾU TRẢ LỜI'), E('span', 'exam-omr-sub', 'Bấm chữ cái để khoanh tròn'));
      const filterBar = E('div', 'exam-omr-filter-bar');
      const filterBtns = new Map();
      for (const [fKey, fLabel] of [['all', 'Tất cả'], ['unanswered', 'Chưa làm'], ['flagged', '★ Xem lại']]) {
        const fb = button(fLabel, `exam-omr-filter-pill ${fKey === 'all' ? 'is-active' : ''}`, () => {
          omrFilter = fKey;
          for (const [k, btn] of filterBtns) btn.classList.toggle('is-active', k === fKey);
          applyOmrFilter();
        });
        filterBtns.set(fKey, fb);
        filterBar.append(fb);
      }
      omrHead.append(omrTitleRow, progressTrack, filterBar);

      const omrBody = E('div', 'exam-omr-sheet-body');
      const omrFooter = E('div', 'exam-omr-sheet-footer');
      const bottomSubmitBtn = button('Nộp bài & Chấm điểm', 'primary-btn exam-omr-submit-btn', confirmSubmit);
      omrFooter.append(status, bottomSubmitBtn);
      omrCard.append(omrHead, omrBody, omrFooter);
      rightPane.append(omrCard);

      let paperSheet = null;
      if (data.exam.sourceUrl) {
        const pages = E('div', 'exam-pdf-pages');
        pages.append(E('p', 'exam-message', 'Đang tải đề thi…'));
        const showIframeFallback = () => {
          const sourceFrame = document.createElement('iframe');
          sourceFrame.className = 'exam-source-document';
          sourceFrame.title = 'Tài liệu đề thi';
          sourceFrame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
          sourceFrame.src = data.exam.sourceUrl;
          pages.replaceWith(sourceFrame);
        };
        const reloadDocBtn = button('', 'exam-session-tool exam-reload-doc-btn', () => {
          pages.replaceChildren(E('p', 'exam-message', 'Đang tải đề thi…'));
          renderExamPdf(id, pages).catch(showIframeFallback);
        });
        reloadDocBtn.append(icon('refresh', 13), document.createTextNode(' Tải lại đề'));
        leftHead.append(reloadDocBtn);
        leftPane.append(leftHead, pages);
        renderExamPdf(id, pages).catch(showIframeFallback);
      } else {
        const isPlaceholderOnlyPaper = questions.length > 0 && questions.every((q) => {
          const pText = String(q.prompt || '').trim();
          const genericPrompt = !pText || /^Câu\s+\d+$/i.test(pText);
          if (!genericPrompt || q.image || q.latex) return false;
          if (q.part === 'I') return Array.isArray(q.options) && q.options.every((opt, i) => !opt || opt === `Phương án ${'ABCD'[i]}`);
          if (q.part === 'II') return Array.isArray(q.options) && q.options.every((opt, i) => !opt || opt === `Nhận định ${'abcd'[i]}`);
          return true;
        });
        if (isPlaceholderOnlyPaper) {
          leftHead.append(E('span', 'exam-pane-note', 'Chế độ phát đề giấy (chưa gắn link file đề)'));
          const emptyPaperNotice = E('div', 'exam-creator-doc-placeholder exam-missing-doc-notice');
          emptyPaperNotice.append(
            icon('exam-paper', 38),
            E('strong', '', 'Phòng thi này chưa đính kèm link đề Google Drive / PDF'),
            E('p', '', 'Hãy đọc bản đề giấy được phát và khoanh đáp án ở Phiếu trả lời bên phải.')
          );
          leftPane.append(leftHead, emptyPaperNotice);
        } else {
          leftHead.append(E('span', 'exam-pane-note', 'Đọc đề bên trái · Khoanh trên phiếu bên phải'));
          paperSheet = E('div', 'exam-paper-sheet');
          leftPane.append(leftHead, paperSheet);
        }
      }

      let globalIdx = 0;
      for (const [partCode, partTitle, partHint] of partMeta) {
        const partQuestions = questions.filter(q => q.part === partCode);
        if (!partQuestions.length) continue;

        if (paperSheet) {
          const secHead = E('div', 'exam-paper-sec-head');
          secHead.append(E('strong', '', partTitle), E('span', '', partHint));
          paperSheet.append(secHead);
        }

        const omrSec = E('div', 'exam-omr-run-section');
        const omrSecHead = E('div', 'exam-omr-run-sec-head');
        omrSecHead.append(E('strong', '', partTitle), E('span', 'exu-tabular', `${partQuestions.length} câu`));
        const omrSecList = E('div', `exam-omr-run-list is-part-${partCode}`);
        omrSec.append(omrSecHead, omrSecList);
        omrBody.append(omrSec);

        for (const q of partQuestions) {
          globalIdx += 1;
          const qNum = globalIdx;
          const padNum = String(qNum).padStart(2, '0');
          const paperOptionNodes = [];
          const omrBubbleNodes = [];
          let paperShortInput = null;
          let omrShortInput = null;

          if (paperSheet) {
            const pItem = E('article', 'exam-paper-q');
            paperItemMap.set(q.id, pItem);
            const pPromptRow = E('div', 'exam-paper-q-head');
            pPromptRow.append(E('span', 'exam-paper-q-num', `Câu ${qNum}.`));
            const pPrompt = E('div', 'exam-paper-q-prompt exam-markdown-body');
            setRichText(pPrompt, q.prompt);
            pPromptRow.append(pPrompt);
            pItem.append(pPromptRow);

            const imageUrl = imageDataURL(q.image);
            if (imageUrl) {
              const img = document.createElement('img');
              img.className = 'exam-markdown-uploaded-image';
              img.src = imageUrl;
              img.alt = `Hình câu ${qNum}`;
              pItem.append(img);
            }
            if (q.latex) {
              const fNode = E('div', 'exam-question-latex');
              fNode.innerHTML = renderDedicatedLatex(q.latex);
              pItem.append(fNode);
            }

            if (q.part === 'I') {
              const pOpts = E('div', 'exam-paper-opts');
              (q.options || []).forEach((opt, i) => {
                const choice = 'ABCD'[i];
                const optBtn = button('', 'exam-paper-opt-item', () => {
                  answers[q.id] = answers[q.id] === choice ? '' : choice;
                  if (!answers[q.id]) delete answers[q.id];
                  queueDraftSave(); updateProgress();
                });
                const badge = E('span', 'exam-paper-opt-letter', choice);
                const txt = E('span', 'exam-paper-opt-text');
                setRichText(txt, opt);
                optBtn.append(badge, txt);
                paperOptionNodes.push({ choice, node: optBtn, badge });
                pOpts.append(optBtn);
              });
              pItem.append(pOpts);
            } else if (q.part === 'II') {
              const pTfList = E('div', 'exam-paper-tf-list');
              (q.options || []).forEach((opt, i) => {
                const line = E('div', 'exam-paper-tf-line');
                const txt = E('div', 'exam-paper-opt-text');
                setRichText(txt, `<strong>${'abcd'[i]})</strong> ${opt}`);
                line.append(txt);
                pTfList.append(line);
              });
              pItem.append(pTfList);
            } else {
              const inlineAns = E('div', 'exam-paper-short-inline');
              inlineAns.append(E('span', '', 'Đáp số:'));
              paperShortInput = field('text', 'Điền kết quả số (VD: 12,5)…', typeof answers[q.id] === 'string' ? answers[q.id] : '');
              paperShortInput.inputMode = 'decimal';
              paperShortInput.maxLength = 200;
              paperShortInput.oninput = () => {
                answers[q.id] = paperShortInput.value;
                if (omrShortInput && omrShortInput.value !== paperShortInput.value) omrShortInput.value = paperShortInput.value;
                queueDraftSave(); updateProgress();
              };
              inlineAns.append(paperShortInput);
              pItem.append(inlineAns);
            }
            paperSheet.append(pItem);
          }

          const flagBtn = button('☆', 'exam-omr-star', () => toggleFlag(q.id));
          flagBtn.title = 'Đánh dấu xem lại';
          const qJumpBtn = button(q.part === 'I' ? padNum : `Câu ${padNum}`, 'exam-omr-qjump exu-tabular', () => scrollToQuestionOnPaper(q.id));

          if (q.part === 'I') {
            const row = E('div', 'exam-omr-row');
            omrRowMap.set(q.id, row);
            const bubbles = E('div', 'exam-omr-bubbles');
            for (const choice of 'ABCD') {
              const b = button(choice, 'exam-omr-bubble', () => {
                if (answers[q.id] === choice) delete answers[q.id];
                else answers[q.id] = choice;
                queueDraftSave(); updateProgress();
              });
              omrBubbleNodes.push({ choice, node: b });
              bubbles.append(b);
            }
            row.append(qJumpBtn, bubbles, flagBtn);
            omrSecList.append(row);

            syncUIHooks.set(q.id, () => {
              const cur = answers[q.id] || '';
              const flg = flaggedQuestions.has(q.id);
              row.classList.toggle('is-answered', Boolean(cur));
              row.classList.toggle('is-flagged', flg);
              flagBtn.textContent = flg ? '★' : '☆';
              flagBtn.classList.toggle('is-flagged', flg);
              for (const { choice, node } of omrBubbleNodes) node.classList.toggle('is-selected', cur === choice);
              for (const { choice, node, badge } of paperOptionNodes) {
                node.classList.toggle('is-selected', cur === choice);
                badge.classList.toggle('is-selected', cur === choice);
              }
            });
          } else if (q.part === 'II') {
            const card = E('div', 'exam-omr-tf-card');
            omrRowMap.set(q.id, card);
            const head = E('div', 'exam-omr-tf-head');
            head.append(qJumpBtn, flagBtn);
            const grid = E('div', 'exam-omr-tf-list');
            const tfButtons = [];
            for (let i = 0; i < 4; i++) {
              const subRow = E('div', 'exam-omr-tf-row');
              subRow.append(E('small', '', `${'abcd'[i]})`));
              const pair = E('div', 'exam-omr-tf-pair');
              const btnD = button('Đ', 'exam-omr-mini-tf', () => {
                if (!Array.isArray(answers[q.id])) answers[q.id] = [null, null, null, null];
                answers[q.id][i] = answers[q.id][i] === true ? null : true;
                queueDraftSave(); updateProgress();
              });
              const btnS = button('S', 'exam-omr-mini-tf', () => {
                if (!Array.isArray(answers[q.id])) answers[q.id] = [null, null, null, null];
                answers[q.id][i] = answers[q.id][i] === false ? null : false;
                queueDraftSave(); updateProgress();
              });
              pair.append(btnD, btnS);
              subRow.append(pair);
              grid.append(subRow);
              tfButtons.push({ i, btnD, btnS });
            }
            card.append(head, grid);
            omrSecList.append(card);

            syncUIHooks.set(q.id, () => {
              const arr = Array.isArray(answers[q.id]) ? answers[q.id] : [null, null, null, null];
              const flg = flaggedQuestions.has(q.id);
              card.classList.toggle('is-answered', arr.some(v => v === true || v === false));
              card.classList.toggle('is-flagged', flg);
              flagBtn.textContent = flg ? '★' : '☆';
              flagBtn.classList.toggle('is-flagged', flg);
              for (const { i, btnD, btnS } of tfButtons) {
                btnD.classList.toggle('is-true', arr[i] === true);
                btnS.classList.toggle('is-false', arr[i] === false);
              }
            });
          } else {
            const row = E('div', 'exam-omr-row is-short');
            omrRowMap.set(q.id, row);
            omrShortInput = field('text', 'Đáp số…', typeof answers[q.id] === 'string' ? answers[q.id] : '');
            omrShortInput.className = 'exam-input exam-omr-short-input';
            omrShortInput.inputMode = 'decimal';
            omrShortInput.maxLength = 200;
            omrShortInput.oninput = () => {
              answers[q.id] = omrShortInput.value;
              if (paperShortInput && paperShortInput.value !== omrShortInput.value) paperShortInput.value = omrShortInput.value;
              queueDraftSave(); updateProgress();
            };
            row.append(qJumpBtn, omrShortInput, flagBtn);
            omrSecList.append(row);

            syncUIHooks.set(q.id, () => {
              const val = typeof answers[q.id] === 'string' ? answers[q.id].trim() : '';
              const flg = flaggedQuestions.has(q.id);
              row.classList.toggle('is-answered', Boolean(val));
              row.classList.toggle('is-flagged', flg);
              flagBtn.textContent = flg ? '★' : '☆';
              flagBtn.classList.toggle('is-flagged', flg);
            });
          }
        }
      }
      splitLayout.append(leftPane, rightPane);
      workspaceEl = splitLayout;
    }

    const update = () => {
      if (!host.isConnected) { clearTimer(); return; }
      const ms = remaining(), seconds = Math.ceil(ms / 1000);
      timer.textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
      timer.classList.toggle('exam-timer-urgent', ms <= 60000);
      if (ms <= 0) submit(true);
    };

    const flushKeepaliveDraft = () => {
      if (busy || data.session.status !== 'active') return;
      writeLocalDraft(uid, id, answers, [...flaggedQuestions]);
      if (!cachedIdToken) return;
      try {
        fetch('/api/exam', {
          method: 'POST',
          keepalive: true,
          headers: { Authorization: `Bearer ${cachedIdToken}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'save-draft', id, answers: cloneAnswers(answers), flaggedQuestions: [...flaggedQuestions] })
        }).catch(() => {});
      } catch { /* ignore */ }
    };

    const recordViolation = (reason) => {
      if (busy || data.session.status !== 'active') return;
      const nowMs = Date.now();
      if (nowMs - lastViolationSentAt < 1500) return;
      lastViolationSentAt = nowMs;
      leaveScreenCount += 1;
      violationBadge.hidden = false;
      violationBadge.textContent = `Rời màn hình: ${leaveScreenCount}`;
      status.textContent = `Phát hiện thoát màn hình (${leaveScreenCount} lần) — bài làm sẽ cần người tạo đề duyệt trước khi lên bảng xếp hạng.`;
      status.classList.add('exam-save-warning');
      const sendWithToken = (token) => {
        if (!token) return;
        fetch('/api/exam', {
          method: 'POST',
          keepalive: true,
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'report-violation', id, reason })
        })
          .then((res) => (res.ok ? res.json().catch(() => null) : null))
          .then((payload) => {
            if (payload && Number(payload.leaveScreenCount) > leaveScreenCount) {
              leaveScreenCount = Number(payload.leaveScreenCount);
              violationBadge.hidden = false;
              violationBadge.textContent = `Rời màn hình: ${leaveScreenCount}`;
            }
          })
          .catch(() => {});
      };
      if (cachedIdToken) sendWithToken(cachedIdToken);
      else auth?.currentUser?.getIdToken?.().then((tk) => { cachedIdToken = tk || ''; sendWithToken(cachedIdToken); }).catch(() => {});
    };

    p.append(topBar, workspaceEl);
    host.replaceChildren(p);
    enterExamLockdown(id, {
      onLeaveScreen: (hidden) => {
        if (hidden) recordViolation('tab-hidden');
        else update();
      },
      onPageHide: flushKeepaliveDraft,
      onFullscreenChange: (isFs) => {
        setFsButtonLabel(isFs);
        if (isFs) enteredFullscreenOnce = true;
        else if (enteredFullscreenOnce && !busy) recordViolation('fullscreen-exit');
      }
    });
    updateProgress();
    if (localIsNewer || answeredCount(answers) > 0 || flaggedQuestions.size > 0) queueDraftSave();
    ticker = setInterval(update, 250); autosaveTicker = setInterval(syncDraft, 25000); update();
  } catch (e) {
    exitExamLockdown();
    if (e?.code === 'PASSWORD_REQUIRED' || e?.code === 'PASSWORD_INVALID') {
      return showRoomLobby(host, id, { passwordError: e.message });
    }
    showError(host, e);
  }
}

function formatViolationSummary(events = []) {
  if (!Array.isArray(events) || !events.length) return '';
  return events
    .slice(0, 8)
    .map((ev) => {
      const timeStr = ev?.at ? new Date(ev.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
      const labelStr = ev?.reason === 'fullscreen-exit' ? 'Thoát toàn màn hình' : 'Chuyển tab/ẩn màn hình';
      return timeStr ? `${timeStr} (${labelStr})` : labelStr;
    })
    .join(' · ');
}

function renderModerationLabel(reviewStatus, leaveCount) {
  if (leaveCount <= 0) return { text: 'Hợp lệ', cls: 'is-clean' };
  if (reviewStatus === 'approved') return { text: `Đã duyệt lên BXH (${leaveCount} lần rời màn hình)`, cls: 'is-approved' };
  if (reviewStatus === 'rejected') return { text: `Từ chối lên BXH (${leaveCount} lần rời màn hình)`, cls: 'is-rejected' };
  return { text: `Chờ duyệt · Thoát màn hình ${leaveCount} lần`, cls: 'is-pending' };
}

function showResult(host, result, id, meta = {}) {
  clearTimer();
  exitExamLockdown();
  const isOwnerViewing = Boolean(meta.isOwnerViewing);
  const actorLabel = isOwnerViewing ? 'Học sinh' : 'Bạn';
  const titleText = isOwnerViewing
    ? `Bài làm của ${meta.studentName || 'Học sinh'} · ${meta.examTitle || id}`
    : (meta.examTitle ? `Xem lại bài thi · ${meta.examTitle}` : 'Kết quả & Xem lại bài thi');
  const p = panel(titleText); if (!result) return showError(host, Error('Chưa nhận được kết quả.'));

  const leaveCount = Math.max(0, Number(meta.leaveScreenCount) || 0);
  const reviewStatus = leaveCount > 0 ? (meta.reviewStatus || 'pending') : 'clean';
  const attemptId = meta.attemptId || result.attemptId || '';

  if (meta.autoSubmitted || result.autoSubmitted) {
    p.append(E('p', 'exam-auto-banner', `Hết giờ làm bài — hệ thống đã tự động nộp bài làm gần nhất${isOwnerViewing ? ` của ${meta.studentName || 'học sinh'}` : ' của bạn'}${meta.attemptNumber ? ` (Lượt #${meta.attemptNumber})` : ''}.`));
  } else if (meta.attemptNumber) {
    p.append(E('p', 'exam-message', `${isOwnerViewing ? `Thí sinh: ${meta.studentName || 'Học sinh'} · ` : ''}Lượt làm thứ #${meta.attemptNumber}${meta.maxAttempts > 0 ? ` / ${meta.maxAttempts} lượt tối đa` : ' (không giới hạn lượt)'}${meta.submittedAt ? ` · Nộp lúc ${formatDateTime(meta.submittedAt)}` : ''}.`));
  }

  if (leaveCount > 0 || reviewStatus === 'pending' || reviewStatus === 'rejected') {
    const modBanner = E('div', `exam-mod-banner is-${reviewStatus}`);
    const modHeadline = reviewStatus === 'approved'
      ? `Người tạo đề đã duyệt hợp lệ lượt làm này (${leaveCount} lần thoát màn hình) — đã tính vào bảng xếp hạng.`
      : reviewStatus === 'rejected'
        ? `Lượt làm này không được duyệt lên bảng xếp hạng do dấu hiệu thoát màn hình (${leaveCount} lần).`
        : `Phát hiện ${leaveCount} lần thoát màn hình trong lúc làm bài — kết quả đang chờ người tạo đề duyệt trước khi hiển thị trên bảng xếp hạng.`;
    modBanner.append(E('strong', '', modHeadline));
    const timeline = formatViolationSummary(meta.violationEvents);
    if (timeline) modBanner.append(E('small', 'exam-mod-timeline', `Mốc ghi nhận: ${timeline}`));
    if (meta.reviewNote) modBanner.append(E('small', 'exam-mod-timeline', `Ghi chú giáo viên: ${meta.reviewNote}`));
    if ((isOwnerViewing || meta.isOwner) && meta.studentUid && attemptId) {
      const modControls = E('div', 'exam-mod-controls');
      const noteInput = field('text', 'Ghi chú duyệt (tùy chọn)…', meta.reviewNote || '');
      noteInput.className = 'exam-input exam-mod-note-input';
      const modMsg = E('small', 'exam-drive-tip', '');
      const doModerate = async (decision) => {
        approveBtn.disabled = true; rejectBtn.disabled = true;
        modMsg.textContent = 'Đang lưu quyết định duyệt…';
        try {
          await api('moderate-attempt', { id, studentUid: meta.studentUid, attemptId, decision, note: noteInput.value.trim() });
          reviewHistory(host, id, attemptId, meta.studentUid);
        } catch (err) {
          modMsg.textContent = err.message || String(err);
          approveBtn.disabled = false; rejectBtn.disabled = false;
        }
      };
      const approveBtn = button(reviewStatus === 'approved' ? '✓ Đã duyệt lên BXH' : '✓ Duyệt lên BXH', 'exam-mod-btn is-approve', () => doModerate('approved'));
      const rejectBtn = button(reviewStatus === 'rejected' ? '✕ Đã từ chối BXH' : '✕ Từ chối lên BXH', 'exam-mod-btn is-reject', () => doModerate('rejected'));
      if (reviewStatus === 'approved') approveBtn.disabled = true;
      if (reviewStatus === 'rejected') rejectBtn.disabled = true;
      modControls.append(noteInput, approveBtn, rejectBtn);
      modBanner.append(modControls, modMsg);
    }
    p.append(modBanner);
  }

  if (Array.isArray(meta.attempts) && meta.attempts.length > 1) {
    const attemptBar = E('div', 'exam-review-attempts');
    for (const a of meta.attempts) {
      const active = (a.attemptId && attemptId ? a.attemptId === attemptId : (a.attemptNumber || 1) === (meta.attemptNumber || 1));
      const flagSuffix = a.leaveScreenCount > 0
        ? (a.reviewStatus === 'approved' ? ' · ✓ Đã duyệt' : a.reviewStatus === 'rejected' ? ' · ✕ Từ chối' : ' · ⚠ Chờ duyệt')
        : '';
      const ab = button(
        `Lượt #${a.attemptNumber || 1} · ${Number(a.score || 0).toFixed(2)}đ${flagSuffix}`,
        active ? 'exam-tab selected' : 'exam-tab',
        () => reviewHistory(host, id, a.attemptId, isOwnerViewing ? meta.studentUid : '')
      );
      attemptBar.append(ab);
    }
    p.append(attemptBar);
  }

  const maxScoreVal = Number(result.maxScore || 10);
  p.append(
    E('div', 'exam-score exu-tabular', `${Number(result.score || 0).toFixed(2)} / ${Number.isInteger(maxScoreVal) ? maxScoreVal : maxScoreVal.toFixed(2)}`),
    E('p', 'exam-message exu-tabular', `Đúng trọn vẹn ${result.fullyCorrect || 0}/${result.total || 0} câu${meta.elapsedMs ? ` · Thời gian làm ${formatDurationClock(meta.elapsedMs)}` : ''}`)
  );

  // Per-Part Score Breakdown
  if (result.partBreakdown && typeof result.partBreakdown === 'object') {
    const bdGrid = E('div', 'exam-part-breakdown-grid');
    for (const [partCode, partLabel, subNote] of [
      ['I', 'Phần I · Trắc nghiệm A–D', ''],
      ['II', 'Phần II · Đúng / Sai', 'Thang lũy tiến 10/25/50/100%'],
      ['III', 'Phần III · Trả lời ngắn', '']
    ]) {
      const b = result.partBreakdown[partCode];
      if (!b || !b.count) continue;
      const card = E('article', 'exam-part-breakdown-card');
      card.append(
        E('small', '', partLabel),
        E('strong', 'exu-tabular', `${Number(b.earnedPoints || 0).toFixed(2)} / ${Number(b.maxPoints || 0).toFixed(2)} đ`),
        E('span', 'exu-tabular', `Đúng trọn ${b.correct}/${b.count} câu${subNote ? ` · ${subNote}` : ''}`)
      );
      bdGrid.append(card);
    }
    if (bdGrid.children.length) p.append(bdGrid);
  }

  const details = Array.isArray(result.details) ? result.details : [];
  const isBlankDetail = (d) => d.response == null || d.response === '' || (Array.isArray(d.response) && d.response.every(v => v == null));
  const counts = {
    all: details.length,
    wrong: details.filter(d => !d.correct).length,
    correct: details.filter(d => d.correct).length,
    blank: details.filter(isBlankDetail).length
  };

  const filterBar = E('div', 'exam-review-filter-bar');
  const filterBtns = new Map();
  const cardRefs = [];
  const emptyFilterMsg = E('p', 'exam-message', 'Không có câu nào thuộc nhóm lọc này.');
  emptyFilterMsg.hidden = true;

  const applyReviewFilter = (key) => {
    for (const [k, btn] of filterBtns.entries()) btn.classList.toggle('is-active', k === key);
    let shown = 0;
    for (const entry of cardRefs) {
      const visible = key === 'all'
        || (key === 'wrong' && !entry.detail.correct)
        || (key === 'correct' && entry.detail.correct)
        || (key === 'blank' && entry.blank);
      entry.node.hidden = !visible;
      if (visible) shown += 1;
    }
    emptyFilterMsg.hidden = shown > 0;
  };

  for (const [key, text] of [
    ['all', `Tất cả (${counts.all})`],
    ['wrong', `Sai / thiếu điểm (${counts.wrong})`],
    ['correct', `Đúng (${counts.correct})`],
    ['blank', `Bỏ trống (${counts.blank})`]
  ]) {
    const fb = button(text, `exam-omr-filter-pill ${key === 'all' ? 'is-active' : ''}`, () => applyReviewFilter(key));
    filterBtns.set(key, fb);
    filterBar.append(fb);
  }

  const qById = new Map((Array.isArray(meta.questions) ? meta.questions : []).map((q) => [q.id, q]));
  const reviewList = E('div', 'exam-review-list');
  for (const d of details) {
    const qObj = qById.get(d.id);
    const earnedPts = Math.round((Number(d.earned || 0) / 100) * 1000) / 1000;
    const maxPts = Math.round((Number(d.possible || 0) / 100) * 1000) / 1000;
    const blank = isBlankDetail(d);
    const stateCls = d.correct ? 'is-correct' : (d.earned > 0 ? 'is-partial' : 'is-wrong');
    const stateLabel = d.correct ? '✓ Đúng' : (d.earned > 0 ? '△ Đúng một phần' : (blank ? '— Bỏ trống' : '✗ Sai'));

    const item = E('article', `exam-review-card ${stateCls}`);
    const head = E('div', 'exam-review-card-head');
    head.append(
      E('strong', 'exu-tabular', `${d.id.toUpperCase()} · Phần ${d.part} · ${earnedPts}/${maxPts} điểm`),
      E('span', `exam-review-badge ${stateCls}`, stateLabel)
    );
    item.append(head);

    const promptText = qObj?.prompt || d.prompt || '';
    if (promptText) {
      const body = E('div', 'exam-markdown-body');
      body.innerHTML = richMathHTML(promptText);
      item.append(body);
    }
    if (qObj?.latex) {
      const fbox = E('div', 'exam-markdown-body');
      fbox.innerHTML = richMathHTML(`$$${qObj.latex}$$`);
      item.append(fbox);
    }
    if (imageDataURL(qObj?.image)) {
      const img = document.createElement('img');
      img.src = qObj.image;
      img.alt = `Hình minh họa ${d.id}`;
      img.className = 'exam-markdown-uploaded-image';
      item.append(img);
    }
    if (Array.isArray(qObj?.extraImages)) {
      for (const exSrc of qObj.extraImages) {
        if (!imageDataURL(exSrc)) continue;
        const img = document.createElement('img');
        img.src = exSrc;
        img.alt = `Hình phụ ${d.id}`;
        img.className = 'exam-markdown-uploaded-image';
        item.append(img);
      }
    }

    if (d.part === 'I') {
      const opts = Array.isArray(qObj?.options) ? qObj.options : null;
      const optImgs = Array.isArray(qObj?.optionImages) ? qObj.optionImages : null;
      const optList = E('div', 'exam-review-options');
      const userChoice = typeof d.response === 'string' ? d.response.trim().toUpperCase() : '';
      const correctChoice = String(d.answer || '').trim().toUpperCase();
      ['A', 'B', 'C', 'D'].forEach((letter, idx) => {
        const isCorrect = letter === correctChoice;
        const isUserPick = letter === userChoice;
        const cls = isCorrect ? 'is-correct' : (isUserPick ? 'is-wrong' : '');
        const optRow = E('div', `exam-review-opt ${cls}`);
        const contentSpan = E('span', 'exam-review-opt-text');
        if (imageDataURL(optImgs?.[idx])) {
          contentSpan.append(E('strong', '', `${letter}. `));
          const oi = document.createElement('img');
          oi.src = optImgs[idx];
          oi.className = 'exam-unified-opt-img';
          oi.alt = `Phương án ${letter}`;
          contentSpan.append(oi);
        } else {
          const optText = opts?.[idx] ? `${letter}. ${opts[idx]}` : `Phương án ${letter}`;
          contentSpan.innerHTML = richMathHTML(optText);
        }
        optRow.append(contentSpan);
        if (isCorrect || isUserPick) {
          optRow.append(E('small', 'exam-review-opt-tag', isCorrect && isUserPick ? `${actorLabel} chọn · Đáp án đúng` : isCorrect ? 'Đáp án đúng' : `${actorLabel} chọn`));
        }
        optList.append(optRow);
      });
      item.append(optList);
    } else if (d.part === 'II') {
      const stmts = Array.isArray(qObj?.options) ? qObj.options : ['Ý a', 'Ý b', 'Ý c', 'Ý d'];
      const optImgs = Array.isArray(qObj?.optionImages) ? qObj.optionImages : null;
      const userArr = Array.isArray(d.response) ? d.response : [null, null, null, null];
      const keyArr = Array.isArray(d.answer) ? d.answer : [];
      const tfList = E('div', 'exam-review-options');
      ['a', 'b', 'c', 'd'].forEach((letter, idx) => {
        const uVal = userArr[idx];
        const kVal = keyArr[idx];
        const match = uVal === kVal;
        const tfRow = E('div', `exam-review-opt ${match ? 'is-correct' : 'is-wrong'}`);
        const textSpan = E('span', 'exam-review-opt-text');
        if (imageDataURL(optImgs?.[idx])) {
          textSpan.append(E('strong', '', `${letter}) `));
          const oi = document.createElement('img');
          oi.src = optImgs[idx];
          oi.className = 'exam-unified-opt-img';
          oi.alt = `Ý ${letter}`;
          textSpan.append(oi);
        } else {
          textSpan.innerHTML = richMathHTML(`${letter}) ${stmts[idx] || ''}`);
        }
        const uText = uVal === true ? 'Đúng' : uVal === false ? 'Sai' : 'Trống';
        const kText = kVal === true ? 'Đúng' : 'Sai';
        tfRow.append(textSpan, E('small', 'exam-review-opt-tag', `${actorLabel}: ${uText} · Đáp án: ${kText}`));
        tfList.append(tfRow);
      });
      item.append(tfList);
    } else {
      item.append(E('p', 'exam-review-short exu-tabular', `${actorLabel} nhập: ${d.response ? String(d.response) : '(Bỏ trống)'}   ·   Đáp án chuẩn: ${String(d.answer ?? '')}`));
    }

    if (qObj?.explanation || imageDataURL(qObj?.explanationImage)) {
      const expWrap = E('div', 'exam-review-explanation');
      expWrap.append(E('strong', '', 'Lời giải chi tiết'));
      if (qObj.explanation) {
        const expBody = E('div', 'exam-markdown-body');
        expBody.innerHTML = richMathHTML(qObj.explanation);
        expWrap.append(expBody);
      }
      if (imageDataURL(qObj.explanationImage)) {
        const expImg = document.createElement('img');
        expImg.src = qObj.explanationImage;
        expImg.alt = `Ảnh lời giải ${d.id}`;
        expImg.className = 'exam-markdown-uploaded-image';
        expWrap.append(expImg);
      }
      item.append(expWrap);
    }

    cardRefs.push({ detail: d, blank, node: item });
    reviewList.append(item);
  }

  if (meta.sourceUrl) {
    const splitWrap = E('div', 'exam-review-split');
    const paperCol = E('section', 'exam-review-paper-col');
    const paperHead = E('div', 'exam-review-paper-head');
    paperHead.append(E('strong', '', 'ĐỀ THI GỐC (PDF / DRIVE)'));
    const docBox = E('div', 'exam-pdf-pages');
    const toggleDocBtn = button('Thu gọn đề', 'exam-tab', () => {
      const nextHidden = !docBox.hidden;
      docBox.hidden = nextHidden;
      splitWrap.classList.toggle('is-doc-collapsed', nextHidden);
      toggleDocBtn.textContent = nextHidden ? 'Mở lại đề gốc' : 'Thu gọn đề';
    });
    paperHead.append(toggleDocBtn);
    docBox.append(E('p', 'exam-message', 'Đang tải đề thi gốc…'));
    paperCol.append(paperHead, docBox);

    const answersCol = E('section', 'exam-review-answers-col');
    answersCol.append(filterBar, emptyFilterMsg, reviewList);
    splitWrap.append(paperCol, answersCol);
    p.append(splitWrap);

    renderExamPdf(id, docBox).catch(() => {
      const frame = document.createElement('iframe');
      frame.className = 'exam-source-document';
      frame.src = meta.sourceUrl;
      frame.title = 'Tài liệu đề thi gốc';
      docBox.replaceChildren(frame);
    });
  } else {
    p.append(filterBar, emptyFilterMsg, reviewList);
  }

  const resultActions = E('div', 'exam-tabs');
  if (isOwnerViewing) {
    resultActions.append(
      button('← Danh sách bài nộp & Duyệt', 'primary-btn', () => showSubmissions(host, id, meta.examTitle || '')),
      button('Bảng xếp hạng đề này', 'exam-tab', () => showLeaderboard(host, id, meta.examTitle || '')),
      button('Quay lại kho đề', 'exam-tab', () => showList(host))
    );
  } else {
    if (meta.canRetake !== false) {
      resultActions.append(button('Làm lại lượt mới →', 'primary-btn', () => begin(host, id, { retake: true })));
    }
    resultActions.append(
      button('Bảng xếp hạng đề này', meta.canRetake === false ? 'primary-btn' : 'exam-tab', () => showLeaderboard(host, id, meta.examTitle || current?.exam?.title || '')),
      button('Lịch sử & thống kê', 'exam-tab', () => showHistory(host)),
      button('Quay lại kho đề', 'exam-tab', () => showList(host))
    );
    if (current?.exam?.id === id && current?.exam?.isOwner) {
      const delBtn = button('', 'exam-card-delete-btn', () => deleteExamById(host, id, current.exam.title, () => showList(host)));
      delBtn.append(icon('trash', 14), document.createTextNode(' Xóa đề này khỏi kho'));
      resultActions.append(delBtn);
    }
  }
  p.append(resultActions);
  host.replaceChildren(p);
}

async function showSubmissions(host, id, titleHint = '') {
  const p = panel(titleHint ? `Bài làm học sinh & Duyệt vi phạm · ${titleHint}` : `Bài làm học sinh · ${id}`);
  p.append(E('p', 'exam-message', 'Đang tải danh sách bài nộp của học sinh…'));
  host.replaceChildren(p);
  if (!requireLogin(host)) return;
  try {
    const data = await api('submissions', { id }, 'GET');
    const heading = p.querySelector('.exam-heading');
    if (heading && data.examTitle) heading.textContent = `Bài làm học sinh & Duyệt vi phạm · ${data.examTitle}`;
    const loadingMsg = p.querySelector('.exam-message');
    if (loadingMsg) loadingMsg.remove();

    const stats = E('div', 'exam-history-stats');
    for (const [name, value, note] of [
      ['Tổng bài nộp', data.totalSubmissions ?? 0, `${data.uniqueStudents ?? 0} học sinh đã nộp`],
      ['Chờ duyệt vi phạm', data.pendingCount ?? 0, 'Thoát màn hình chưa lên BXH'],
      ['Đã duyệt / Từ chối', `${data.approvedCount ?? 0} / ${data.rejectedCount ?? 0}`, 'Các bài vi phạm đã xử lý']
    ]) {
      const card = E('article', 'exam-history-stat');
      card.append(E('small', '', name), E('strong', 'exu-tabular', String(value)), E('span', '', note));
      stats.append(card);
    }
    p.append(stats);

    const submissions = Array.isArray(data.submissions) ? data.submissions : [];
    const defaultFilter = (data.pendingCount || 0) > 0 ? 'pending' : 'all';
    const filterBar = E('div', 'exam-review-filter-bar');
    const filterBtns = new Map();
    const listWrap = E('div', 'exam-submissions-list');

    const renderFiltered = (filterKey) => {
      for (const [k, btn] of filterBtns.entries()) btn.classList.toggle('is-active', k === filterKey);
      listWrap.replaceChildren();
      const filtered = submissions.filter((sub) => {
        if (filterKey === 'pending') return sub.reviewStatus === 'pending';
        if (filterKey === 'approved') return sub.reviewStatus === 'approved' && sub.leaveScreenCount > 0;
        if (filterKey === 'rejected') return sub.reviewStatus === 'rejected';
        return true;
      });
      if (!filtered.length) {
        listWrap.append(E('p', 'exam-message', filterKey === 'pending'
          ? 'Không có bài làm nào đang chờ duyệt vi phạm.'
          : 'Chưa có bài nộp nào trong mục này.'));
        return;
      }
      for (const sub of filtered) {
        const card = E('article', `exam-submission-card is-${sub.reviewStatus}`);
        const top = E('div', 'exam-submission-top');
        const info = E('div', 'exam-submission-info');
        const badgeInfo = renderModerationLabel(sub.reviewStatus, sub.leaveScreenCount);
        info.append(
          E('strong', '', `${sub.name} · Lượt #${sub.attemptNumber || 1}`),
          E('small', 'exu-tabular', `Đúng ${sub.fullyCorrect}/${sub.total} câu · Thời gian ${formatDurationClock(sub.elapsedMs)} · Nộp ${formatDateTime(sub.submittedAt)}${sub.autoSubmitted ? ' · Tự nộp' : ''}`)
        );
        const rightMeta = E('div', 'exam-submission-right');
        rightMeta.append(
          E('strong', 'exam-lb-score exu-tabular', `${Number(sub.score || 0).toFixed(2)}đ`),
          E('span', `exam-mod-pill ${badgeInfo.cls}`, badgeInfo.text)
        );
        top.append(info, rightMeta);
        card.append(top);

        if (sub.leaveScreenCount > 0 && Array.isArray(sub.violationEvents) && sub.violationEvents.length) {
          card.append(E('small', 'exam-mod-timeline', `Mốc thoát màn hình: ${formatViolationSummary(sub.violationEvents)}`));
        }
        if (sub.reviewNote) card.append(E('small', 'exam-mod-timeline', `Ghi chú: ${sub.reviewNote}`));

        const actionRow = E('div', 'exam-tabs');
        actionRow.append(button('Xem bài làm kèm đề', 'exam-tab', () => reviewHistory(host, id, sub.attemptId, sub.uid)));
        if (sub.leaveScreenCount > 0) {
          if (sub.reviewStatus !== 'approved') {
            const approveBtn = button('✓ Duyệt lên BXH', 'exam-mod-btn is-approve', async () => {
              approveBtn.disabled = true;
              try {
                await api('moderate-attempt', { id, studentUid: sub.uid, attemptId: sub.attemptId, decision: 'approved' });
                showSubmissions(host, id, data.examTitle);
              } catch (err) { alert(err.message || String(err)); approveBtn.disabled = false; }
            });
            actionRow.append(approveBtn);
          }
          if (sub.reviewStatus !== 'rejected') {
            const rejectBtn = button('✕ Từ chối BXH', 'exam-mod-btn is-reject', async () => {
              rejectBtn.disabled = true;
              try {
                await api('moderate-attempt', { id, studentUid: sub.uid, attemptId: sub.attemptId, decision: 'rejected' });
                showSubmissions(host, id, data.examTitle);
              } catch (err) { alert(err.message || String(err)); rejectBtn.disabled = false; }
            });
            actionRow.append(rejectBtn);
          }
        }
        card.append(actionRow);
        listWrap.append(card);
      }
    };

    for (const [key, labelText] of [
      ['pending', `Chờ duyệt vi phạm (${data.pendingCount || 0})`],
      ['all', `Tất cả bài nộp (${submissions.length})`],
      ['approved', `Đã duyệt (${data.approvedCount || 0})`],
      ['rejected', `Từ chối BXH (${data.rejectedCount || 0})`]
    ]) {
      const btn = button(labelText, `exam-omr-filter-pill ${key === defaultFilter ? 'is-active' : ''}`, () => renderFiltered(key));
      filterBtns.set(key, btn);
      filterBar.append(btn);
    }

    p.append(filterBar, listWrap);
    renderFiltered(defaultFilter);

    const nav = E('div', 'exam-tabs');
    nav.append(
      button('Bảng xếp hạng đề này', 'exam-tab', () => showLeaderboard(host, id, data.examTitle || titleHint)),
      button('Quay lại kho đề', 'exam-tab', () => showList(host))
    );
    p.append(nav);
  } catch (e) { showError(host, e); }
}

async function showLeaderboard(host, id, titleHint = '') {
  const p = panel(titleHint ? `Bảng xếp hạng · ${titleHint}` : `Bảng xếp hạng · ${id}`);
  p.append(E('p', 'exam-message', 'Đang tổng hợp điểm cao nhất của từng thí sinh…'));
  host.replaceChildren(p);
  try {
    const data = await api('leaderboard', { id }, 'GET');
    const heading = p.querySelector('.exam-heading');
    if (heading && data.examTitle) heading.textContent = `Bảng xếp hạng · ${data.examTitle}`;
    const note = p.querySelector('.exam-message');
    if (note) {
      note.textContent = data.isLocked
        ? 'Phòng thi hiện đang khóa. Chỉ các lượt thi hợp lệ (hoặc đã được người tạo đề duyệt) mới hiển thị trên bảng xếp hạng.'
        : 'Bảng xếp theo điểm cao nhất trong các lượt hợp lệ (cùng điểm xếp thời gian làm bài nhanh hơn lên trước).';
    }
    if (data.myModerationStatus?.hasPending) {
      p.append(E('p', 'exam-mod-banner is-pending', `Bài làm của bạn có ghi nhận thoát màn hình (${data.myModerationStatus.latestFlaggedLeaveCount} lần) và đang chờ người tạo đề duyệt trước khi hiển thị trên bảng xếp hạng.`));
    } else if (data.myModerationStatus?.reviewStatus === 'rejected') {
      p.append(E('p', 'exam-mod-banner is-rejected', `Lượt làm có dấu hiệu thoát màn hình của bạn không được người tạo đề duyệt lên bảng xếp hạng.`));
    }
    const ranking = data.ranking || [];
    if (!ranking.length) {
      p.append(E('p', 'exam-message', 'Chưa có bài nộp hợp lệ nào hiển thị trên bảng xếp hạng cho đề thi này.'));
    } else {
      const listEl = E('div', 'exam-leaderboard-list');
      const meUid = scopeUid();
      for (const [i, r] of ranking.entries()) {
        const row = E('div', `exam-leaderboard-row${i < 3 ? ` is-top-${i + 1}` : ''}${r.uid === meUid ? ' is-self' : ''}`);
        const left = E('div', 'exam-lb-left');
        const rankBadge = E('span', 'exam-lb-rank exu-tabular', `#${i + 1}`);
        const nameBlock = E('div', 'exam-lb-name');
        nameBlock.append(
          E('strong', '', `${r.name}${r.uid === meUid ? ' (Bạn)' : ''}`),
          E('small', 'exu-tabular', `${r.attemptCount || 1} lượt hợp lệ · Thời gian tốt nhất ${formatDurationClock(r.elapsedMs)}${r.flaggedApproved ? ' · Đã duyệt' : ''}`)
        );
        left.append(rankBadge, nameBlock);
        const right = E('div', 'exam-lb-right');
        right.append(E('strong', 'exam-lb-score exu-tabular', `${Number(r.score || 0).toFixed(2)}đ`));
        if (data.isOwner) {
          right.append(button('Xem bài', 'exam-lb-review-btn', () => reviewHistory(host, id, r.bestAttemptId || '', r.uid)));
        } else if (r.uid === meUid) {
          right.append(button('Xem bài', 'exam-lb-review-btn', () => reviewHistory(host, id, r.bestAttemptId || '')));
        }
        row.append(left, right);
        listEl.append(row);
      }
      p.append(listEl);
    }
    const nav = E('div', 'exam-tabs');
    if (data.isOwner) {
      const modLabel = data.pendingCount > 0 ? `Bài làm & Duyệt (${data.pendingCount} chờ duyệt)` : 'Xem tất cả bài làm';
      nav.append(button(modLabel, data.pendingCount > 0 ? 'primary-btn' : 'exam-tab', () => showSubmissions(host, id, data.examTitle || titleHint)));
    }
    if (!data.isLocked) nav.append(button('Vào phòng thi →', data.isOwner && data.pendingCount > 0 ? 'exam-tab' : 'primary-btn', () => showRoomLobby(host, id)));
    nav.append(
      button('Quay lại kho đề', 'exam-tab', () => showList(host)),
      button('Lịch sử cá nhân', 'exam-tab', () => showHistory(host))
    );
    p.append(nav);
  } catch (e) { showError(host, e); }
}

async function showHistory(host) {
  const p = panel('Lịch sử & thống kê luyện thi'); host.replaceChildren(p);
  if (!requireLogin(host)) return;
  try {
    const data = await api('history', {}, 'GET'), summary = data.summary || {}, history = data.history || [];
    const stats = E('div', 'exam-history-stats');
    for (const [name, value, note] of [
      ['Tổng lượt đã nộp', summary.total ?? history.length, 'Mỗi lượt thi được tính riêng'],
      ['Điểm trung bình', `${Number(summary.averageScore || 0).toFixed(2)}`, 'Trên lịch sử đã nộp'],
      ['Điểm cao nhất', `${Number(summary.bestScore || 0).toFixed(2)}`, 'Kết quả tốt nhất']
    ]) { const card = E('article', 'exam-history-stat'); card.append(E('small', '', name), E('strong', 'exu-tabular', String(value)), E('span', '', note)); stats.append(card); }
    p.append(stats);
    const actions = E('div', 'exam-tabs');
    actions.append(button('Xuất bản sao lưu JSON', 'exam-tab', () => {
      const backup = { exportedAt: new Date().toISOString(), platform: 'HTVVM Studio', summary, history };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' });
      const href = URL.createObjectURL(blob), link = E('a', 'exam-link', 'Tải tệp sao lưu'); link.href = href; link.download = `htvvm-lich-su-thi-${new Date().toISOString().slice(0, 10)}.json`; link.click(); setTimeout(() => URL.revokeObjectURL(href), 1000);
    }));
    p.append(actions);
    if (!history.length) p.append(E('p', 'exam-message', 'Bạn chưa có lượt thi nào được nộp trên máy chủ.'));
    for (const record of history) {
      const card = E('article', 'exam-history-row'), top = E('div', 'exam-history-row-top');
      const info = E('div', 'exam-history-info');
      info.append(
        E('strong', '', `${record.examTitle || record.examId} (Lượt #${record.attemptNumber || 1})`),
        E('small', 'exu-tabular', `${record.examId}${record.autoSubmitted ? ' · Tự nộp khi hết giờ' : ''} · ${record.submittedAt ? new Date(record.submittedAt).toLocaleString('vi-VN') : 'Không rõ thời điểm'}`)
      );
      top.append(info, E('strong', 'exam-history-score exu-tabular', `${Number(record.score || 0).toFixed(2)}/${Number(record.maxScore || 10)}`));
      const rowBtns = E('div', 'exam-tabs');
      rowBtns.append(
        button('Xem lại đáp án', 'exam-tab', () => reviewHistory(host, record.examId, record.attemptId)),
        button('Bảng xếp hạng', 'exam-tab', () => showLeaderboard(host, record.examId, record.examTitle))
      );
      card.append(top, E('p', 'exam-message exu-tabular', `${record.fullyCorrect || 0}/${record.total || 0} câu đúng trọn vẹn · ${formatDurationClock(record.elapsedMs)}`), rowBtns);
      p.append(card);
    }
    p.append(button('Quay lại kho đề', 'exam-tab', () => showList(host)));
  } catch (e) { showError(host, e); }
}

async function reviewHistory(host, id, attemptId = '', studentUid = '') {
  host.replaceChildren(E('p', 'exam-message', 'Đang tải chi tiết bài làm…'));
  try {
    const query = { id };
    if (attemptId) query.attemptId = attemptId;
    if (studentUid) query.studentUid = studentUid;
    const data = await api('review', query, 'GET');
    showResult(host, data.result, id, {
      attemptId: data.attemptId || attemptId,
      studentUid: data.studentUid || studentUid || scopeUid(),
      studentName: data.studentName || '',
      isOwner: Boolean(data.isOwner),
      isOwnerViewing: Boolean(data.isOwnerViewing),
      autoSubmitted: data.autoSubmitted,
      attemptNumber: data.attemptNumber,
      submittedAt: data.submittedAt,
      elapsedMs: data.elapsedMs,
      examTitle: data.examTitle,
      displayMode: data.displayMode || 'split_omr',
      scoringConfig: data.scoringConfig || null,
      maxAttempts: data.maxAttempts || 0,
      canRetake: data.canRetake !== false,
      sourceUrl: data.sourceUrl || null,
      leaveScreenCount: Number(data.leaveScreenCount) || 0,
      violationEvents: Array.isArray(data.violationEvents) ? data.violationEvents : [],
      reviewStatus: data.reviewStatus || 'clean',
      reviewedAt: Number(data.reviewedAt) || 0,
      reviewNote: data.reviewNote || '',
      questions: data.questions || [],
      attempts: data.attempts || []
    });
  } catch (error) { showError(host, error); }
}

async function showMistakes(host) {
  const p = panel('Sổ tay câu sai'); host.replaceChildren(p); if (!requireLogin(host)) return;
  try {
    const data = await api('mistakes', {}, 'GET');
    if (!data.mistakes.length) p.append(E('p', 'exam-message', 'Bạn chưa có câu trả lời sai được lưu.'));
    for (const d of data.mistakes) {
      const item = E('div', 'exam-result-line');
      item.append(E('strong', '', `${d.examId} • ${d.id} • Phần ${d.part}`), E('span', '', d.prompt), E('span', '', `Đã trả lời: ${JSON.stringify(d.response)} | Đáp án đúng: ${JSON.stringify(d.answer)}`));
      p.append(item);
    }
    p.append(button('Lịch sử & thống kê', 'exam-tab', () => showHistory(host)));
  } catch (e) { showError(host, e); }
}

function showCreator(host) {
  unmountActiveStudio();

  const p = panel('Tạo phòng thi trực tuyến');
  if (!AppStore.get('user')) {
    const authHint = E('div', 'exam-lock-banner');
    authHint.append(
      E('span', '', 'Bạn có thể chọn chế độ, quét đề Word/PDF và chia điểm ngay. Hệ thống chỉ yêu cầu đăng nhập Google khi bấm Tạo phòng thi để lưu lên máy chủ.'),
      button('Đăng nhập Google', 'exam-tab', async () => {
        try { await signInGoogle(); } catch (err) { AppStore.set('notice', describeAuthError(err)); }
      })
    );
    p.append(authHint);
  }
  const title = field('text', 'Tên đề, ví dụ: Đề kiểm tra Hóa học 12 - Giữa kỳ 1', 'Đề kiểm tra định kỳ');
  const duration = field('number', 'Thời gian (phút)', '50');
  duration.min = '5'; duration.max = '240'; duration.step = '1';
  const maxAttemptsInput = field('number', '0 = không giới hạn', '0');
  maxAttemptsInput.min = '0'; maxAttemptsInput.max = '50'; maxAttemptsInput.step = '1';
  const deadlineInput = field('datetime-local', '', '');
  const passwordInput = field('password', 'Trống = mở tự do (4–32 ký tự)', '');
  passwordInput.maxLength = 32;
  passwordInput.autocomplete = 'new-password';
  const togglePassBtn = button('Hiện', 'exam-tab', () => {
    const isHidden = passwordInput.type === 'password';
    passwordInput.type = isHidden ? 'text' : 'password';
    togglePassBtn.textContent = isHidden ? 'Ẩn' : 'Hiện';
  });

  const common = E('div', 'exam-creator-common exam-creator-header-bar is-five-col');
  const titleWrap = E('div', 'exam-creator-field-col');
  titleWrap.append(label('Tên đề thi / Phòng thi'), title);
  const durationWrap = E('div', 'exam-creator-field-col is-compact');
  durationWrap.append(label('Thời gian (5–240p)'), duration);
  const attemptsWrap = E('div', 'exam-creator-field-col is-compact');
  attemptsWrap.append(label('Số lượt (0 = ∞)'), maxAttemptsInput);
  const deadlineWrap = E('div', 'exam-creator-field-col is-deadline');
  deadlineWrap.append(label('Hạn chót đóng phòng (tùy chọn)'), deadlineInput);
  const passWrap = E('div', 'exam-creator-field-col is-password');
  const passRow = E('div', 'exam-password-input-row');
  passRow.append(passwordInput, togglePassBtn);
  passWrap.append(label('Mật khẩu phòng (tùy chọn)'), passRow);
  common.append(titleWrap, durationWrap, attemptsWrap, deadlineWrap, passWrap);

  // Shared Per-Part Scoring Control (used identically by Mode 1 & Mode 2)
  const scoringControl = createScoringConfigControl({ initialCounts: { I: 12, II: 4, III: 6 } });

  // Clear 2-mode selector
  const modeBar = E('div', 'exam-mode-switcher');
  const mode1Btn = button('', 'exam-mode-card is-active', () => switchMode('split_omr'));
  mode1Btn.append(
    E('strong', '', 'Kiểu 1 · Đề và phiếu riêng'),
    E('small', '', 'Gắn link Google Drive / PDF ở bên trái, học sinh tô tròn trên phiếu OMR tách biệt bên phải.')
  );
  const mode2Btn = button('', 'exam-mode-card', () => switchMode('unified_inline'));
  mode2Btn.append(
    E('strong', '', 'Kiểu 2 · Phiếu và đề chung'),
    E('small', '', 'Quét tự động tệp .DOCX / .PDF / .TEX hoặc đề từ mục Soạn đề; câu hỏi và lựa chọn hiển thị liền khối.')
  );
  const openA4SuiteBtn = button('', 'exam-tab exu-btn-inline', () => navigate('/exam-paper'));
  openA4SuiteBtn.append(icon('exam-paper', 15), document.createTextNode(' Mở mục Soạn đề →'));
  modeBar.append(mode1Btn, mode2Btn);

  const modeTopRow = E('div', 'exam-mode-row-wrap');
  modeTopRow.append(modeBar, openA4SuiteBtn);

  const content = E('div', 'exam-creator-content');
  const message = E('p', 'exam-message');
  p.append(common, scoringControl.el, modeTopRow, content, message);
  host.replaceChildren(p);

  let pendingPaper = null;
  let mode = 'split_omr';
  let sourceEmbedUrl = '';
  let sourceOpenUrl = '';

  // Check if an exam was pushed from `Soạn đề` (/exam-paper) -> auto-open Kiểu 2 & scan!
  try {
    const pendingRaw = localStorage.getItem('htvvm_pending_exam_paper');
    if (pendingRaw) {
      const parsed = JSON.parse(pendingRaw);
      if (parsed && ((Array.isArray(parsed.questions) && parsed.questions.length) || parsed.rawExamText)) {
        pendingPaper = parsed;
        if (parsed.title) title.value = parsed.title;
        mode = 'unified_inline';
        message.textContent = `Đã tiếp nhận đề từ mục Soạn đề và mở sẵn ở Kiểu 2 (Phiếu & đề chung). Kiểm tra rà soát bên dưới rồi bấm “Tạo phòng thi”.`;
        localStorage.removeItem('htvvm_pending_exam_paper');
      }
    }
  } catch { /* ignore */ }

  const getDuration = () => {
    const minutes = Number(duration.value);
    if (!Number.isInteger(minutes) || minutes < 5 || minutes > 240) throw Error('Thời gian làm bài phải từ 5 đến 240 phút.');
    return minutes;
  };
  const getMaxAttempts = () => {
    const raw = maxAttemptsInput.value.trim();
    if (!raw) return 0;
    const count = Number(raw);
    if (!Number.isInteger(count) || count < 0 || count > 50) throw Error('Số lần làm tối đa phải từ 0 đến 50 (0 = không giới hạn).');
    return count;
  };
  const getTitle = () => {
    const value = title.value.trim();
    if (value.length < 3 || value.length > 140) throw Error('Tên đề phải từ 3 đến 140 ký tự.');
    return value;
  };
  const getPassword = () => {
    const val = passwordInput.value.trim();
    if (val && (val.length < 4 || val.length > 32)) {
      throw Error('Mật khẩu phòng thi phải từ 4 đến 32 ký tự (hoặc để trống nếu mở tự do).');
    }
    return val;
  };

  async function publishExam(questions, {
    displayMode = 'split_omr',
    sourceUrl = '',
    sourceOpenUrl: openUrl = '',
    shuffleQuestions = false,
    shuffleOptions = false
  } = {}) {
    const examTitle = getTitle();
    const minutes = getDuration();
    const maxAttempts = getMaxAttempts();
    const password = getPassword();
    if (!Array.isArray(questions) || !questions.length) throw Error('Hãy thêm ít nhất một câu hỏi và đáp án.');
    let deadlineAt = null;
    if (deadlineInput.value.trim()) {
      deadlineAt = new Date(deadlineInput.value.trim()).getTime();
      if (!Number.isFinite(deadlineAt) || deadlineAt <= Date.now() + 60_000) {
        throw Error('Hạn chót đóng phòng phải lớn hơn thời điểm hiện tại ít nhất 1 phút.');
      }
    }
    const scoringConfig = scoringControl.getConfig();
    message.textContent = 'Đang lưu đề và khởi tạo phòng thi…';
    const response = await api('create', {
      title: examTitle,
      durationMinutes: minutes,
      maxAttempts,
      displayMode,
      scoringConfig,
      shuffleQuestions,
      shuffleOptions,
      ...(password ? { password } : {}),
      ...(deadlineAt ? { deadlineAt } : {}),
      questions,
      ...(sourceUrl ? { sourceUrl, sourceOpenUrl: openUrl } : {})
    });

    unmountActiveStudio();
    message.textContent = `Đã tạo phòng thi thành công (${displayMode === 'unified_inline' ? 'Kiểu 2 · Phiếu & đề chung' : 'Kiểu 1 · Đề & phiếu riêng'}).`;

    const createdPanel = E('div', 'exam-created-result');
    createdPanel.append(
      E('h4', '', 'Phòng thi đã sẵn sàng — Gửi Link hoặc Mã QR cho học sinh'),
      buildShareRoomPanel({
        exam: response.exam,
        passwordHint: password,
        onOpenRoom: () => begin(host, response.exam.id),
        onBackToList: () => showList(host),
        onDelete: () => deleteExamById(host, response.exam.id, examTitle, () => showList(host))
      })
    );
    content.replaceChildren(createdPanel);
    createdPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const updateModeTabs = () => {
    mode1Btn.classList.toggle('is-active', mode === 'split_omr');
    mode2Btn.classList.toggle('is-active', mode === 'unified_inline');
  };

  function switchMode(next) {
    unmountActiveStudio();
    mode = next;
    updateModeTabs();
    if (next === 'split_omr') renderSplitOmrCreator();
    else renderUnifiedInlineCreator();
  }

  function renderUnifiedInlineCreator() {
    content.replaceChildren();
    const mountHost = E('div', 'exu-studio-mount');
    content.append(mountHost);
    const initialPaper = pendingPaper;
    pendingPaper = null;
    studioUnmount = mountExamUnifiedStudio(mountHost, {
      initialPendingPaper: initialPaper,
      onDetectedTitle: (detected) => {
        if (detected && (!title.value.trim() || title.value.trim() === 'Đề kiểm tra định kỳ')) {
          title.value = detected.slice(0, 140);
        }
      },
      onCountsChange: (counts) => {
        scoringControl.updateCounts(counts);
      },
      onPublishPayload: async ({ questions, shuffleQuestions, shuffleOptions }) => {
        await publishExam(questions, {
          displayMode: 'unified_inline',
          shuffleQuestions,
          shuffleOptions
        });
      }
    });
  }

  function renderSplitOmrCreator() {
    content.replaceChildren();

    const splitWrap = E('div', 'exam-split-workspace is-creator');
    const leftDocPane = E('section', 'exam-left-paper-pane exam-creator-doc-pane');
    const docHead = E('div', 'exam-pane-head');
    docHead.append(E('strong', '', 'ĐỀ THI BÊN TRÁI (GOOGLE DRIVE / DOCS / PDF)'), E('span', 'exam-pane-note', 'Dán link là hiện đề ngay bên dưới'));
    const sourceRow = E('div', 'exam-source-input-row');
    const sourceInput = field('url', 'Dán link chia sẻ tệp Google Drive / Google Docs / PDF (https://...)…', sourceOpenUrl || '');
    const previewButton = button('Xem đề', 'primary-btn', () => syncSourceLink({ strict: false }));
    sourceRow.append(sourceInput, previewButton);
    const drivePermHint = E('small', 'exam-drive-tip', 'Quan trọng: Trên Google Drive, hãy chọn Chia sẻ → “Bất kỳ ai có liên kết (Người xem)” để mọi học sinh vào thi đều hiện đề.');

    const openDocument = E('a', 'exam-link', 'Mở kiểm tra tài liệu ở tab mới ↗');
    openDocument.hidden = !sourceOpenUrl; openDocument.target = '_blank'; openDocument.rel = 'noopener noreferrer';
    if (sourceOpenUrl) openDocument.href = sourceOpenUrl;
    const sourceMessage = E('p', 'exam-message', '');
    const emptyDocHint = E('div', 'exam-creator-doc-placeholder');
    emptyDocHint.append(
      icon('exam-paper', 34),
      E('strong', '', 'Dán liên kết Google Drive / PDF để hiện đề tại đây'),
      E('p', '', 'Chỉ cần dán liên kết chia sẻ của tệp PDF hoặc Google Docs trên Google Drive vào ô phía trên, trang đề sẽ hiển thị ở khung bên trái song song với phiếu OMR bên phải.')
    );
    emptyDocHint.hidden = Boolean(sourceEmbedUrl);

    const previewFrame = document.createElement('iframe');
    previewFrame.className = 'exam-source-document'; previewFrame.title = 'Bản xem trước tài liệu đề thi';
    previewFrame.loading = 'eager'; previewFrame.referrerPolicy = 'strict-origin-when-cross-origin';
    previewFrame.allow = 'autoplay'; previewFrame.allowFullscreen = true;
    previewFrame.hidden = !sourceEmbedUrl;
    if (sourceEmbedUrl) previewFrame.src = sourceEmbedUrl;

    let previewDebounce = null;
    function syncSourceLink({ strict = false } = {}) {
      const raw = sourceInput.value.trim();
      if (!raw) {
        sourceEmbedUrl = ''; sourceOpenUrl = '';
        previewFrame.hidden = true; openDocument.hidden = true; emptyDocHint.hidden = false;
        sourceMessage.textContent = '';
        sourceMessage.classList.remove('exam-error');
        return { embedUrl: '', openUrl: '' };
      }
      try {
        const resource = resolveResourceLink(raw);
        if (resource.type !== 'drive' && resource.type !== 'pdf') {
          throw Error('Phòng thi chỉ nhận liên kết tệp Google Drive / Google Docs hoặc đường dẫn file .pdf (HTTPS).');
        }
        sourceEmbedUrl = resource.embedUrl;
        sourceOpenUrl = resource.openUrl;
        if (previewFrame.src !== resource.embedUrl) previewFrame.src = resource.embedUrl;
        previewFrame.hidden = false; emptyDocHint.hidden = true;
        openDocument.href = resource.openUrl; openDocument.hidden = false;
        sourceMessage.textContent = '✓ Đã kết nối đề thi bên trái.';
        sourceMessage.classList.remove('exam-error');
        return { embedUrl: resource.embedUrl, openUrl: resource.openUrl };
      } catch (error) {
        sourceEmbedUrl = ''; sourceOpenUrl = '';
        previewFrame.hidden = true; openDocument.hidden = true; emptyDocHint.hidden = false;
        sourceMessage.textContent = error.message || String(error);
        sourceMessage.classList.add('exam-error');
        if (strict) throw error;
        return { embedUrl: '', openUrl: '' };
      }
    }
    sourceInput.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); syncSourceLink({ strict: false }); } });
    sourceInput.addEventListener('paste', () => { if (previewDebounce) clearTimeout(previewDebounce); previewDebounce = setTimeout(() => syncSourceLink({ strict: false }), 40); });
    sourceInput.addEventListener('input', () => { if (previewDebounce) clearTimeout(previewDebounce); previewDebounce = setTimeout(() => syncSourceLink({ strict: false }), 280); });
    sourceInput.addEventListener('change', () => syncSourceLink({ strict: false }));
    const docControls = E('div', 'exam-creator-doc-controls');
    docControls.append(sourceRow, drivePermHint, openDocument, sourceMessage);
    leftDocPane.append(docHead, docControls, emptyDocHint, previewFrame);

    const rightOmrPane = E('aside', 'exam-right-omr-pane');
    const omrSheet = E('section', 'exam-omr-sheet-card');
    const omrTop = E('div', 'exam-omr-card-head');
    const omrTitleRow = E('div', 'exam-omr-title-row');
    const totalLabel = E('span', 'exam-omr-sub exu-tabular', '22 câu');
    omrTitleRow.append(E('strong', '', 'PHIẾU ĐÁP ÁN MẪU (KIỂU 1)'), totalLabel);

    const maxPerSection = MAX_EXAM_QUESTIONS;
    const defaultCounts = { I: 12, II: 4, III: 6 };
    const sectionDefs = [
      { part: 'I', title: 'PHẦN I · Trắc nghiệm A – D', shortTitle: 'Phần I (A–D)', placeholder: 'Dán nhanh: ABCD... hoặc 1A 2B 3C...', makeKey: () => ({ value: 'A' }) },
      { part: 'II', title: 'PHẦN II · Đúng / Sai (a–d)', shortTitle: 'Phần II (Đ/S)', placeholder: 'Dán nhanh: ĐSĐS, ĐĐSS...', makeKey: () => ({ values: ['true', 'false', 'true', 'false'] }) },
      { part: 'III', title: 'PHẦN III · Trả lời ngắn', shortTitle: 'Phần III (Số)', placeholder: 'Dán nhanh: 12,5; 0,25; 48...', makeKey: () => ({ value: '0' }) }
    ];

    const sectionState = {};
    const countInputsRow = E('div', 'exam-count-inputs-grid');
    for (const section of sectionDefs) {
      const box = E('div', 'exam-count-box');
      box.append(E('label', '', section.shortTitle));
      const count = field('number', '0', String(defaultCounts[section.part] ?? 0));
      count.min = '0'; count.max = String(maxPerSection); count.step = '1';
      box.append(count);
      countInputsRow.append(box);
      sectionState[section.part] = { ...section, count, state: { keys: [] } };
    }

    const presetBtns = E('div', 'exam-preset-pills');
    const applyPreset = (iCount, iiCount, iiiCount) => {
      sectionState.I.count.value = String(iCount);
      sectionState.II.count.value = String(iiCount);
      sectionState.III.count.value = String(iiiCount);
      for (const s of sectionDefs) sectionState[s.part].renderKeys();
    };
    presetBtns.append(
      button('Toán 2025 (12-4-6)', 'exam-preset-pill', () => applyPreset(12, 4, 6)),
      button('Lý·Hóa·Sinh·Địa (18-4-6)', 'exam-preset-pill', () => applyPreset(18, 4, 6)),
      button('Sử·Tin (24-4-0)', 'exam-preset-pill', () => applyPreset(24, 4, 0)),
      button('40 câu A–D', 'exam-preset-pill', () => applyPreset(40, 0, 0))
    );

    const totalError = E('p', 'exam-error');
    omrTop.append(omrTitleRow, presetBtns, countInputsRow, totalError);

    const sectionPanels = E('div', 'exam-omr-sheet-body');
    for (const section of sectionDefs) {
      const panelEl = E('div', 'exam-omr-run-section');
      const headerRow = E('div', 'exam-omr-run-sec-head');
      const titleEl = E('strong', '', section.title);
      const badgeEl = E('span', 'exu-tabular', '0 câu');
      headerRow.append(titleEl, badgeEl);

      const quickBar = E('div', 'exam-omr-quick-bar');
      const quickInput = field('text', section.placeholder, '');
      const applyQuickBtn = button('Điền', 'exam-tab', () => {
        const raw = quickInput.value.trim();
        if (!raw) return;
        const currentKeys = sectionState[section.part].state.keys;
        if (section.part === 'I') {
          const pairs = [...raw.toUpperCase().matchAll(/(\d+)\s*[:.-]?\s*([ABCD])/g)];
          if (pairs.length) {
            for (const m of pairs) { const idx = Number(m[1]) - 1; if (currentKeys[idx]) currentKeys[idx].value = m[2]; }
          } else {
            const letters = raw.toUpperCase().replace(/[^ABCD]/g, '');
            for (let i = 0; i < Math.min(letters.length, currentKeys.length); i++) currentKeys[i].value = letters[i];
          }
        } else if (section.part === 'II') {
          const tokens = raw.toUpperCase().split(/[,;\s]+/).filter(Boolean);
          tokens.forEach((tok, idx) => {
            if (!currentKeys[idx]) return;
            const chars = [...tok].filter(ch => 'ĐDSSTF10'.includes(ch));
            if (chars.length >= 4) currentKeys[idx].values = chars.slice(0, 4).map(ch => ('ĐDT1'.includes(ch) ? 'true' : 'false'));
          });
        } else {
          const nums = raw.split(/[;\n]+/).map(s => s.trim()).filter(Boolean);
          nums.forEach((val, idx) => { if (currentKeys[idx]) currentKeys[idx].value = val; });
        }
        renderKeys();
        message.textContent = `✓ Đã điền nhanh đáp án cho ${section.shortTitle}.`;
      });
      quickBar.append(quickInput, applyQuickBtn);

      const keyList = E('div', `exam-omr-run-list is-part-${section.part}`);
      panelEl.append(headerRow, quickBar, keyList);

      const oldState = sectionState[section.part].state;
      const renderKeys = () => {
        const amount = Number(sectionState[section.part].count.value);
        if (!Number.isInteger(amount) || amount < 0 || amount > maxPerSection) {
          badgeEl.textContent = 'Lỗi';
          keyList.replaceChildren(E('p', 'exam-error', `Từ 0 đến ${maxPerSection} câu.`));
          refreshTotal(); return;
        }
        badgeEl.textContent = `${amount} câu`;
        panelEl.hidden = amount === 0;

        const previous = oldState.keys;
        oldState.keys = Array.from({ length: amount }, (_, i) => previous[i] || section.makeKey());
        keyList.replaceChildren();
        if (amount === 0) { refreshTotal(); return; }

        const fragment = document.createDocumentFragment();
        oldState.keys.forEach((key, index) => {
          const qLabel = String(index + 1).padStart(2, '0');
          if (section.part === 'I') {
            const row = E('div', 'exam-omr-row is-answered');
            row.append(E('span', 'exam-omr-qjump is-static exu-tabular', qLabel));
            const bubbles = E('div', 'exam-omr-bubbles');
            for (const choice of 'ABCD') {
              const b = button(choice, `exam-omr-bubble ${key.value === choice ? 'is-selected' : ''}`, () => {
                key.value = choice;
                for (const child of bubbles.children) child.classList.toggle('is-selected', child.textContent === choice);
              });
              bubbles.append(b);
            }
            row.append(bubbles);
            fragment.append(row);
          } else if (section.part === 'II') {
            const card = E('div', 'exam-omr-tf-card is-answered');
            const head = E('div', 'exam-omr-tf-head');
            head.append(E('span', 'exam-omr-qjump is-static exu-tabular', `Câu ${qLabel}`));
            const tfList = E('div', 'exam-omr-tf-list');
            for (let i = 0; i < 4; i++) {
              const itemRow = E('div', 'exam-omr-tf-row');
              itemRow.append(E('small', '', `${'abcd'[i]})`));
              const pair = E('div', 'exam-omr-tf-pair');
              const isTrue = key.values?.[i] !== 'false';
              const btnD = button('Đ', `exam-omr-mini-tf ${isTrue ? 'is-true' : ''}`, () => {
                key.values[i] = 'true'; btnD.classList.add('is-true'); btnS.classList.remove('is-false');
              });
              const btnS = button('S', `exam-omr-mini-tf ${!isTrue ? 'is-false' : ''}`, () => {
                key.values[i] = 'false'; btnS.classList.add('is-false'); btnD.classList.remove('is-true');
              });
              pair.append(btnD, btnS);
              itemRow.append(pair);
              tfList.append(itemRow);
            }
            card.append(head, tfList);
            fragment.append(card);
          } else {
            const row = E('div', 'exam-omr-row is-short is-answered');
            row.append(E('span', 'exam-omr-qjump is-static exu-tabular', `Câu ${qLabel}`));
            const input = field('text', 'Đáp số…', key.value ?? '0');
            input.className = 'exam-input exam-omr-short-input';
            input.inputMode = 'decimal';
            input.addEventListener('input', () => { key.value = input.value; });
            row.append(input);
            fragment.append(row);
          }
        });
        keyList.append(fragment);
        refreshTotal();
      };

      sectionState[section.part].renderKeys = renderKeys;
      sectionState[section.part].count.addEventListener('change', renderKeys);
      sectionState[section.part].count.addEventListener('input', renderKeys);
      sectionPanels.append(panelEl);
    }

    const footerActions = E('div', 'exam-omr-sheet-footer');
    const createRoomBtn = button('Tạo phòng thi Kiểu 1 →', 'primary-btn exam-omr-submit-btn', createRoomNow);
    footerActions.append(createRoomBtn);

    function selectedCounts() {
      return Object.fromEntries(sectionDefs.map(({ part }) => [part, Number(sectionState[part].count.value)]));
    }
    function refreshTotal() {
      const counts = selectedCounts();
      const validEach = Object.values(counts).every(value => Number.isInteger(value) && value >= 0 && value <= maxPerSection);
      const sum = validEach ? Object.values(counts).reduce((a, b) => a + b, 0) : 0;
      totalLabel.textContent = `Tổng ${sum} câu (${counts.I || 0} · ${counts.II || 0} · ${counts.III || 0})`;
      totalError.textContent = !validEach
        ? `Số câu mỗi phần từ 0 đến ${maxPerSection}.`
        : sum > maxPerSection
          ? `Tối đa ${maxPerSection} câu.`
          : sum < 1
            ? 'Chọn ít nhất 1 câu.'
            : '';
      createRoomBtn.disabled = Boolean(totalError.textContent);
      if (validEach) scoringControl.updateCounts(counts);
    }

    for (const section of sectionDefs) sectionState[section.part].renderKeys();

    function collectRoomQuestions() {
      const counts = selectedCounts();
      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      if (Object.values(counts).some(value => !Number.isInteger(value) || value < 0 || value > maxPerSection)) {
        throw Error(`Mỗi phần phải từ 0 đến ${maxPerSection} câu.`);
      }
      if (total < 1) throw Error('Hãy chọn ít nhất 1 câu cho đề thi.');
      if (total > maxPerSection) throw Error(`Tổng số câu tối đa là ${maxPerSection}.`);

      const questions = [];
      let ordinal = 1;

      const partI = sectionState.I.state.keys.slice(0, counts.I);
      if (partI.some(key => !/^[ABCD]$/.test(key.value || ''))) throw Error('Phần I: hãy chọn đáp án A–D cho tất cả câu.');
      partI.forEach((key) => {
        questions.push({
          part: 'I',
          prompt: `Câu ${ordinal}`,
          options: ['Phương án A', 'Phương án B', 'Phương án C', 'Phương án D'],
          answer: key.value
        });
        ordinal++;
      });

      const partII = sectionState.II.state.keys.slice(0, counts.II);
      if (partII.some(key => !Array.isArray(key.values) || key.values.some(value => value !== 'true' && value !== 'false'))) {
        throw Error('Phần II: hãy chọn Đúng/Sai đủ 4 ý cho tất cả câu.');
      }
      partII.forEach((key) => {
        questions.push({
          part: 'II',
          prompt: `Câu ${ordinal}`,
          options: ['Nhận định a', 'Nhận định b', 'Nhận định c', 'Nhận định d'],
          answer: key.values.map(value => value === 'true')
        });
        ordinal++;
      });

      const partIII = sectionState.III.state.keys.slice(0, counts.III);
      if (partIII.some(key => !String(key.value ?? '').trim())) throw Error('Phần III: hãy nhập đáp số cho tất cả câu.');
      partIII.forEach((key) => {
        questions.push({
          part: 'III',
          prompt: `Câu ${ordinal}`,
          answer: String(key.value).trim(),
          tolerance: 0.01
        });
        ordinal++;
      });

      return questions;
    }

    async function createRoomNow() {
      try {
        totalError.textContent = '';
        const { embedUrl, openUrl } = syncSourceLink({ strict: true });
        if (!embedUrl) {
          const okWithoutDoc = confirm('Bạn chưa dán link đề Google Drive / PDF ở khung bên trái.\n\nNếu tiếp tục, học sinh vào phòng sẽ chỉ có Phiếu OMR bên phải (dùng kèm đề phát giấy).\n\nBấm Cancel để dán link đề trước, hoặc OK để tạo phòng ngay.');
          if (!okWithoutDoc) { sourceInput.focus(); return; }
        }
        const questions = collectRoomQuestions();
        await publishExam(questions, {
          displayMode: 'split_omr',
          sourceUrl: embedUrl,
          sourceOpenUrl: openUrl
        });
      } catch (error) {
        const errMsg = error.message || String(error);
        totalError.textContent = errMsg;
        message.textContent = errMsg;
      }
    }

    omrSheet.append(omrTop, sectionPanels, footerActions);
    rightOmrPane.append(omrSheet);
    splitWrap.append(leftDocPane, rightOmrPane);
    content.append(splitWrap);
    refreshTotal();
  }

  switchMode(mode);
}

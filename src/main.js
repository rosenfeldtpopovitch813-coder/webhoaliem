import 'katex/dist/katex.min.css';
import './css/input.css';
import { AppStore } from './core/store.js';
import { AppClock } from './core/clock.js';
import { startRouter, ROUTES, resolveRoute, loadRouteView, navigate } from './core/router.js';
import { initializeTheme, THEMES, changeTheme } from './core/theme.js';
import { auth, firebaseReady, databaseReady, signInGoogle, signOutUser, detectInAppBrowser, describeAuthError } from './core/firebase.js';
import { startAuth } from './core/auth.js';
import { element, button } from './core/dom.js';
import { icon } from './core/icons.js';
import { mountPersistentMusicPlayer } from './core/music-player.js';
import { mountPersistentFocusWidget } from './core/focus-session.js';
import { mountPersistentYouTubePlayer } from './core/youtube-player.js';
import { mountAIBot } from './modules/ai-bot.js';

const root = document.getElementById('app');
const nav = [
  ['/', 'home', 'Tổng quan'],
  ['/exam-paper', 'exam-paper', 'Soạn đề'],
  ['/whiteboard', 'whiteboard', 'Bảng vẽ Mực'],
  ['/exam', 'exam-room', 'Phòng thi'],
  ['/arena', 'arena', 'Đấu trường học tập'],
  ['/experiments', 'flask', 'Mô hình thí nghiệm'],
  ['/handbook', 'handbook', 'Sổ tay'],
  ['/focus', 'focus', 'Góc tập trung'],
  ['/library', 'library', 'Thư viện học liệu'],
  ['/admissions', 'admissions', 'Nguyện vọng'],
  ['/community', 'ai', 'Trợ lý AI']
];
let renderId = 0;
let frame;
let sidebarOpen = false;
const SIDEBAR_COLLAPSED_KEY = 'htvvm-sidebar-collapsed-v1';
const SIDEBAR_WIDTH_KEY = 'htvvm-sidebar-width-v1';
let sidebarCollapsed = (() => {
  try { return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1'; } catch { return false; }
})();
let sidebarWidth = (() => {
  try {
    const v = Number(localStorage.getItem(SIDEBAR_WIDTH_KEY));
    return Number.isFinite(v) && v >= 180 && v <= 340 ? Math.round(v) : 252;
  } catch { return 252; }
})();

function makeButton(text, className, handler) { return button(text, className, handler); }
function createShell() {
  root.replaceChildren();
  const shell = element('div', 'app-shell');
  shell.style.setProperty('--sidebar-w', `${sidebarWidth}px`);
  const sidebar = element('aside', 'sidebar'); sidebar.id = 'sidebar';
  const backdrop = element('div', 'sidebar-backdrop');
  backdrop.addEventListener('click', () => { sidebarOpen = false; updateSidebar(); });
  const brand = element('div', 'brand');
  const collapsePinBtn = makeButton('«', 'sidebar-collapse-pin', () => toggleSidebar());
  collapsePinBtn.title = 'Thu gọn thanh điều hướng (Ctrl+B hoặc kéo mép phải)';
  brand.append(element('span', 'brand-symbol', 'H'), element('div', 'brand-copy'), collapsePinBtn);
  brand.children[1].append(element('strong', '', 'HTVVM'), element('span', '', 'STUDIO'));
  const navLabel = element('div', 'nav-section-label', 'ĐIỀU HƯỚNG');
  const links = element('nav', 'nav-list');
  for (const [path, iconName, title] of nav) {
    const link = element('a', 'nav-link'); link.href = path; link.dataset.path = path; link.title = title;
    const glyphWrap = element('span', 'nav-glyph');
    glyphWrap.append(icon(iconName, 18));
    link.append(glyphWrap, element('span', 'nav-link-text', title));
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); sidebarOpen = false; updateSidebar(); navigate(path);
    }); links.append(link);
  }
  const sideFooter = element('div', 'sidebar-bottom');
  sideFooter.append(element('span', 'brand-status-dot'), element('span', '', 'Không gian học tập'));

  const resizer = element('div', 'sidebar-resizer');
  resizer.title = 'Kéo sang trái để ẩn hoặc thay đổi độ rộng thanh điều hướng (Nhấp đúp để đặt lại)';
  resizer.addEventListener('dblclick', () => {
    sidebarWidth = 252;
    sidebarCollapsed = false;
    updateSidebar();
  });
  resizer.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    resizer.setPointerCapture?.(e.pointerId);
    shell.classList.add('is-resizing-sidebar');
    const onMove = (ev) => {
      const x = ev.clientX;
      if (x < 120) {
        if (!sidebarCollapsed) {
          sidebarCollapsed = true;
          updateSidebar();
        }
      } else {
        sidebarCollapsed = false;
        sidebarWidth = Math.max(180, Math.min(340, Math.round(x)));
        shell.style.setProperty('--sidebar-w', `${sidebarWidth}px`);
        updateSidebar();
      }
    };
    const onUp = () => {
      shell.classList.remove('is-resizing-sidebar');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      updateSidebar();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  sidebar.append(brand, navLabel, links, sideFooter, resizer);

  const expandEdgeBtn = makeButton('»', 'sidebar-expand-edge', () => {
    sidebarCollapsed = false;
    sidebarOpen = true;
    updateSidebar();
  });
  expandEdgeBtn.title = 'Hiện thanh điều hướng (Ctrl+B)';

  const content = element('div', 'content-area');
  const topbar = element('header', 'topbar');
  const left = element('div', 'top-left');
  const toggleBtn = makeButton('☰', 'mobile-menu sidebar-toggle-btn', () => toggleSidebar());
  toggleBtn.title = 'Ẩn / hiện thanh điều hướng (Ctrl+B)';
  left.append(toggleBtn, element('div', 'page-title', 'Tổng quan'));
  left.lastChild.id = 'page-title';
  const right = element('div', 'top-right');
  const status = element('span', 'server-status', 'Đang đồng bộ giờ'); status.id = 'server-status';
  const select = element('select', 'theme-select'); select.id = 'theme-select'; select.setAttribute('aria-label', 'Chọn giao diện');
  Object.entries(THEMES).forEach(([key, label]) => { const option = document.createElement('option'); option.value = key; option.textContent = label; select.append(option); });
  select.addEventListener('change', () => changeTheme(select.value));
  const account = element('div', 'account'); account.id = 'account';
  const installApp = makeButton('Cài ứng dụng', 'install-app-btn', async () => {
    const promptEvent = window.__htvvmInstallPrompt;
    if (!promptEvent) return;
    promptEvent.prompt();
    await promptEvent.userChoice.catch(() => null);
    window.__htvvmInstallPrompt = null;
    installApp.hidden = true;
  });
  installApp.hidden = true; installApp.id = 'install-app-btn';
  const diagnosticsButton = makeButton('Chẩn đoán Firebase', 'firebase-diagnostics-btn', () => runFirebaseDiagnostics());
  right.append(status, diagnosticsButton, installApp, select, account); topbar.append(left, right);
  const notice = element('div', 'notice'); notice.id = 'notice'; notice.hidden = true;
  const main = element('main', 'main-content'); main.id = 'main-content';
  content.append(topbar, notice, main); shell.append(sidebar, expandEdgeBtn, backdrop, content); root.append(shell);
  frame = { shell, sidebar, backdrop, links, select, account, main, notice, status, installApp, toggleBtn, expandEdgeBtn };
  updateSidebar();
}
let entryScreen = null;
function safeWelcomeSeen(uid) { try { return localStorage.getItem(`htvvm-welcome-seen:${uid}`) === '1'; } catch { return false; } }
function markWelcomeSeen(uid) { try { localStorage.setItem(`htvvm-welcome-seen:${uid}`, '1'); } catch {} }
function removeEntryScreen() { if (entryScreen) entryScreen.remove(); entryScreen = null; }
function drawEntryScreen() {
  removeEntryScreen();
  if (!firebaseReady) return;
  const { user, authLoading } = AppStore.getState();
  const screen = element('section', 'entry-screen');
  entryScreen = screen;
  if (authLoading) {
    const loading = element('div', 'entry-loading-card');
    loading.append(element('span', 'entry-logo', 'H'), element('h1', 'entry-title', 'Đang kiểm tra phiên đăng nhập'), element('p', 'entry-copy', 'Đang kết nối tới tài khoản Google của bạn…'));
    screen.append(loading);
  } else if (!user) {
    const layout = element('div', 'entry-layout');
    const intro = element('div', 'entry-intro');
    intro.append(element('span', 'entry-logo', 'H'), element('h1', 'entry-title', 'HTVVM Studio'), element('p', 'entry-copy', 'Soạn đề chuẩn in, tổ chức thi trên phiếu OMR theo giờ máy chủ và ôn tập Hóa – Toán – Anh.'));
    const featureList = element('div', 'entry-feature-list');
    for (const [iconName, title, desc] of [['exam-room','Phòng thi OMR','Tách đôi đề PDF/Drive bên trái và phiếu tô bên phải'],['exam-paper','Soạn đề','Gõ trực tiếp trên trang, định dạng từng đoạn, công thức KaTeX và xuất .docx / PDF'],['focus','Góc tập trung','Bấm giờ Pomodoro, Focus Mode và tài liệu học tập']]) {
      const item = element('div', 'entry-feature'); const ic = element('span',''); ic.append(icon(iconName, 18)); item.append(ic, element('div','', ''));
      item.lastChild.append(element('strong','',title), element('small','',desc)); featureList.append(item);
    }
    intro.append(featureList);
    const login = element('div', 'entry-login-card');
    login.append(element('span','entry-google-mark','G'), element('h2','entry-login-title','Đăng nhập để bắt đầu'), element('p','entry-login-copy','Dùng tài khoản Google để đồng bộ hồ sơ và lưu tiến trình học tập của bạn.'));
    const inApp = detectInAppBrowser();
    if (inApp.isInApp) {
      const tip = element('div', 'entry-webview-tip');
      tip.append(
        element('strong', '', `Đang mở bằng ${inApp.name}`),
        element('p', '', inApp.isIOS
          ? 'Google thường chặn hoặc làm mất phiên đăng nhập trong ứng dụng. Hãy bấm ⋯ hoặc biểu tượng chia sẻ → Mở bằng Safari.'
          : 'Google thường chặn đăng nhập trong ứng dụng. Hãy bấm Mở bằng Chrome hoặc dấu ⋮ → Mở bằng trình duyệt.')
      );
      const actions = element('div', 'entry-webview-actions');
      if (inApp.isAndroid) {
        const scheme = location.protocol.replace(':', '') || 'https';
        const chromeLink = element('a', 'entry-webview-btn', 'Mở bằng Chrome');
        chromeLink.href = `intent://${location.host}${location.pathname}${location.search}#Intent;scheme=${scheme};package=com.android.chrome;end`;
        actions.append(chromeLink);
      }
      const copyBtn = makeButton('Sao chép liên kết', 'entry-webview-btn is-secondary', async () => {
        try {
          if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(location.href);
          copyBtn.textContent = 'Đã chép liên kết';
        } catch {
          copyBtn.textContent = 'Hãy chép trên thanh địa chỉ';
        }
      });
      actions.append(copyBtn);
      tip.append(actions);
      login.append(tip);
    }
    const authError = element('p', 'entry-auth-error', '');
    const resetLoginButton = () => {
      loginButton.disabled = false;
      loginButton.textContent = 'Tiếp tục với Google';
    };
    const redirectFallbackBtn = makeButton('Thử đăng nhập chuyển hướng', 'entry-redirect-fallback', async () => {
      redirectFallbackBtn.disabled = true;
      redirectFallbackBtn.textContent = 'Đang chuyển trang Google…';
      try { await signInGoogle({ preferRedirect: true }); }
      catch (error) {
        const message = describeAuthError(error);
        authError.textContent = message;
        AppStore.set('notice', `Không thể đăng nhập: ${message}`);
        redirectFallbackBtn.disabled = false;
        redirectFallbackBtn.textContent = 'Thử đăng nhập chuyển hướng';
      }
    });
    redirectFallbackBtn.hidden = true;
    const loginButton = makeButton('Tiếp tục với Google', 'entry-google-button', async () => {
      authError.textContent = '';
      loginButton.disabled = true; loginButton.textContent = 'Đang mở đăng nhập Google…';
      try { await signInGoogle(); }
      catch (error) {
        const message = describeAuthError(error);
        authError.textContent = message;
        AppStore.set('notice', `Không thể đăng nhập: ${message}`);
        resetLoginButton();
        if (!inApp.isInApp && error?.code !== 'auth/popup-closed-by-user') redirectFallbackBtn.hidden = false;
      }
    });
    login.append(loginButton, redirectFallbackBtn, authError, element('p','entry-privacy-note','Thông tin xác thực được xử lý qua Firebase Authentication.'));
    layout.append(intro, login); screen.append(layout);
  } else if (!safeWelcomeSeen(user.uid)) {
    const card = element('div', 'entry-welcome-card');
    card.append(
      element('span', 'entry-logo', 'H'),
      element('h1', 'entry-title', `Chào ${user.displayName ? user.displayName.split(' ').slice(-1)[0] : 'bạn'}`),
      element('p', 'entry-copy', 'Tài khoản đã đồng bộ. Bạn có thể vào ngay bảng điều khiển để làm đề thi, soạn bài A4 hoặc luyện tập.')
    );
    const enter = makeButton('Mở bảng điều khiển', 'entry-google-button', () => { markWelcomeSeen(user.uid); removeEntryScreen(); });
    card.append(enter); screen.append(card);
  } else {
    entryScreen = null;
    return;
  }
  root.append(screen);
}

async function runFirebaseDiagnostics() {
  const overlay = element('div', 'firebase-diagnostic-backdrop');
  const dialog = element('section', 'firebase-diagnostic-dialog');
  dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true'); dialog.setAttribute('aria-labelledby', 'firebase-diagnostic-title'); dialog.tabIndex = -1;
  const heading = element('div', 'firebase-diagnostic-heading');
  heading.append(element('h2', '', 'Chẩn đoán Firebase'), makeButton('Đóng', 'firebase-diagnostic-close', () => overlay.remove()));
  const summary = element('p', 'firebase-diagnostic-summary', 'Đang kiểm tra cấu hình phía máy chủ…');
  const results = element('div', 'firebase-diagnostic-results');
  const steps = element('ol', 'firebase-diagnostic-steps');
  dialog.append(heading, summary, results, steps); overlay.append(dialog);
  overlay.addEventListener('click', event => { if (event.target === overlay) overlay.remove(); });
  dialog.addEventListener('keydown', event => { if (event.key === 'Escape') overlay.remove(); });
  root.append(overlay); dialog.focus();
  try {
    const token = auth?.currentUser ? await auth.currentUser.getIdToken().catch(() => '') : '';
    if (!token) {
      summary.textContent = 'Cần đăng nhập Google để chạy chẩn đoán Firebase.';
      summary.classList.remove('is-ok');
      results.append(element('p', 'firebase-diagnostic-hint', 'API chẩn đoán chỉ cho phép tài khoản đã đăng nhập (và quản trị viên khi đã cấu hình ADMIN_EMAILS).'));
      return;
    }
    const response = await fetch('/api/diagnostics/firebase', {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      summary.textContent = data.error || 'Phiên đăng nhập không hợp lệ. Hãy đăng nhập lại.';
      return;
    }
    if (response.status === 403) {
      summary.textContent = data.error || 'Chỉ quản trị viên mới có quyền chạy chẩn đoán hệ thống.';
      results.append(element('p', 'firebase-diagnostic-hint', 'Quản trị viên có thể thêm email của mình vào biến môi trường ADMIN_EMAILS trên Vercel.'));
      return;
    }
    if (response.status === 429) {
      summary.textContent = data.error || 'Bạn gọi chẩn đoán quá nhiều lần. Vui lòng thử lại sau.';
      return;
    }
    summary.textContent = data.ok ? 'Kết nối Realtime Database đã được xác minh.' : `Chẩn đoán chưa đạt. HTTP ${response.status}.`;
    summary.classList.toggle('is-ok', Boolean(data.ok));
    if (data.checks) {
      for (const [key, check] of Object.entries(data.checks)) {
        const line = element('div', `firebase-diagnostic-row ${(check?.ok === false) ? 'is-fail' : 'is-ok'}`);
        const labelText = ({databaseUrl:'URL Realtime Database',adminCredentials:'Thông tin xác thực Firebase Admin',projectIds:'Project ID frontend/backend',databaseConnection:'Kết nối Realtime Database',authenticationAdmin:'Firebase Admin Authentication',frontend:'Biến Firebase frontend'})[key] || key;
        line.append(element('strong', '', `${check?.ok === false ? '✕' : '✓'} ${labelText}`));
        const detail = Object.entries(check || {}).filter(([field]) => !['ok'].includes(field)).map(([field, value]) => `${field}: ${typeof value === 'object' ? JSON.stringify(value) : String(value)}`).join(' · ');
        if (detail) line.append(element('small', '', detail));
        results.append(line);
      }
    }
    if (data.rootCauseHint) results.append(element('p', 'firebase-diagnostic-hint', data.rootCauseHint));
    for (const text of (data.nextSteps || [])) steps.append(element('li', '', text));
    if (!response.ok) AppStore.set('notice', 'Firebase cần được sửa cấu hình. Mở “Chẩn đoán Firebase” để xem chính xác biến nào thiếu hoặc sai.');
  } catch (error) {
    summary.textContent = `Không gọi được API chẩn đoán: ${error.message || 'Lỗi mạng'}`;
    results.append(element('p', 'firebase-diagnostic-hint', 'Kiểm tra deployment có chứa api/diagnostics/firebase.js không; mở Vercel → Deployments → Functions Logs để xem lỗi serverless.'));
  }
}

function toggleSidebar() {
  if (window.matchMedia('(max-width: 780px)').matches) {
    sidebarOpen = !sidebarOpen;
  } else {
    sidebarCollapsed = !sidebarCollapsed;
  }
  updateSidebar();
}

function updateSidebar() {
  if (!frame) return;
  frame.sidebar.classList.toggle('open', sidebarOpen);
  frame.sidebar.classList.toggle('is-collapsed', sidebarCollapsed);
  if (frame.shell) {
    frame.shell.classList.toggle('sidebar-collapsed', sidebarCollapsed);
    frame.shell.style.setProperty('--sidebar-w', `${sidebarWidth}px`);
  }
  if (frame.backdrop) frame.backdrop.classList.toggle('open', sidebarOpen);
  try {
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, sidebarCollapsed ? '1' : '0');
    localStorage.setItem(SIDEBAR_WIDTH_KEY, String(sidebarWidth));
  } catch {}
}

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b') {
    const target = e.target;
    if (target && typeof target.closest === 'function' && target.closest('input, textarea, select, [contenteditable="true"]')) {
      return;
    }
    e.preventDefault();
    toggleSidebar();
  }
});
function drawAccount() {
  const { user, authLoading } = AppStore.getState();
  frame.account.replaceChildren();
  if (authLoading) { frame.account.append(element('span', 'account-loading', 'Đang xác thực…')); return; }
  if (!firebaseReady) { frame.account.append(element('span', 'setup-pill', 'Chưa cấu hình Firebase')); return; }
  if (!user) {
    frame.account.append(makeButton('Đăng nhập Google', 'login-btn', async () => {
      try { await signInGoogle(); } catch (error) { AppStore.set('notice', `Không thể đăng nhập: ${describeAuthError(error)}`); }
    })); return;
  }
  const badge = element('div', 'user-chip');
  const safePhoto = typeof user.photoURL === 'string' && (/^https:\/\//i.test(user.photoURL) || /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(user.photoURL))
    ? user.photoURL
    : '';
  if (safePhoto) {
    const avatar = document.createElement('img');
    avatar.src = safePhoto;
    avatar.alt = '';
    avatar.referrerPolicy = 'no-referrer';
    avatar.onerror = () => {
      avatar.replaceWith(element('span', 'avatar-fallback', (user.displayName || 'H').slice(0, 1).toUpperCase()));
    };
    badge.append(avatar);
  } else { badge.append(element('span', 'avatar-fallback', (user.displayName || 'H').slice(0, 1).toUpperCase())); }
  const texts = element('div', 'user-meta'); texts.append(element('strong', '', user.displayName || 'Người học'), element('small', '', 'Tài khoản Google'));
  badge.append(texts);
  frame.account.append(badge, makeButton('Thoát', 'logout-btn', () => {
    if (AppStore.get('examLockdown')) {
      AppStore.set('notice', 'Không thể đăng xuất khi đang làm bài thi. Hãy nộp bài trước.');
      return;
    }
    signOutUser().catch((error) => AppStore.set('notice', error.message));
  }));
}
async function drawRoute() {
  const state = AppStore.getState();
  const route = resolveRoute(state.route);
  if (state.examLockdown && route.path === '/exam' && frame.main.querySelector('.exam-runner-shell')) {
    return;
  }
  const id = ++renderId;
  document.getElementById('page-title').textContent = route.title;
  for (const link of frame.links.children) {
    const active = link.dataset.path === route.path;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  }
  frame.main.replaceChildren(element('div', 'route-loading', 'Đang mở không gian…'));
  try {
    const view = await loadRouteView(route);
    if (id === renderId) frame.main.replaceChildren(view);
  } catch (error) {
    console.error('Route failed:', error);
    if (id === renderId) {
      const problem = element('section', 'route-error-panel');
      problem.append(element('h2', '', `Không mở được ${route.title.toLowerCase()}`));
      problem.append(element('p', '', 'Hãy tải lại trang bằng Ctrl + F5 để cập nhật mã nguồn. Nếu lỗi vẫn còn, mở phần Chi tiết kỹ thuật bên dưới để biết nguyên nhân.'));
      const details = document.createElement('details'); details.className = 'route-error-details';
      details.append(element('summary', '', 'Chi tiết kỹ thuật'));
      details.append(element('code', '', `${error?.name || 'Error'}: ${error?.message || String(error)}`));
      problem.append(details);
      frame.main.replaceChildren(problem);
    }
  }
}
function updateNotice() {
  const message = AppStore.get('notice');
  frame.notice.hidden = !message;
  frame.notice.textContent = message;
}
function setSyncBadge() { frame.status.textContent = AppClock.isSynced ? 'Giờ máy chủ đã đồng bộ' : 'Giờ máy chủ chưa đồng bộ'; frame.status.classList.toggle('synced', AppClock.isSynced); }
async function syncClock() { await AppClock.syncWithServer(); AppStore.set('timeSynced', AppClock.isSynced); setSyncBadge(); }

initializeTheme(); createShell(); mountAIBot(); mountPersistentMusicPlayer(); mountPersistentFocusWidget(); mountPersistentYouTubePlayer(); startRouter(); startAuth();
frame.select.value = AppStore.get('theme');
AppStore.subscribe('theme', value => { frame.select.value = value; });
AppStore.subscribe('route', drawRoute);
AppStore.subscribe('role', drawRoute);
AppStore.subscribe('roleVerified', drawRoute);
AppStore.subscribe('user', drawAccount);
AppStore.subscribe('role', drawAccount);
AppStore.subscribe('roleVerified', drawAccount);
AppStore.subscribe('authLoading', drawAccount);
AppStore.subscribe('user', drawEntryScreen);
AppStore.subscribe('authLoading', drawEntryScreen);
AppStore.subscribe('notice', updateNotice);
if (!firebaseReady) AppStore.set('notice', 'Chế độ xem thử: thêm các biến VITE_FIREBASE_* để bật đăng nhập.');
else if (!databaseReady) AppStore.set('notice', 'Chưa cấu hình URL Realtime Database hợp lệ. Bấm “Chẩn đoán Firebase” để xem biến còn thiếu hoặc URL sai.');
window.addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); window.__htvvmInstallPrompt = event; if (frame?.installApp) frame.installApp.hidden = false; });
window.addEventListener('appinstalled', () => { window.__htvvmInstallPrompt = null; if (frame?.installApp) frame.installApp.hidden = true; });
if ('serviceWorker' in navigator && import.meta.env.PROD) navigator.serviceWorker.register('/sw.js').catch((error) => console.warn('PWA worker registration failed:', error));
drawAccount(); drawEntryScreen(); drawRoute(); syncClock();
window.addEventListener('pageshow', syncClock);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncClock(); });

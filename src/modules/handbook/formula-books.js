import { element, button } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { FORMULA_BOOKS, getFormulaBookById } from '../../../shared/formula-books.js';
import {
  openFormulaBookPopup,
  openFormulaBookExternalWindow
} from '../../core/formula-book-popup.js';

export function mountFormulaBooksTab(host) {
  let activeBookId = null;

  const shell = element('div', 'fb-shell');
  host.replaceChildren(shell);

  function renderShelf() {
    activeBookId = null;
    shell.classList.remove('is-reading');

    const intro = element('div', 'fb-intro');
    const introCopy = element('div', 'fb-intro-copy');
    introCopy.append(
      element('strong', '', 'Tủ sách Công thức THPT · 5 môn trọng tâm'),
      element(
        'p',
        '',
        'Mỗi môn là một quyển sách riêng giữ nguyên giao diện giấy đọc độc lập. Bấm Đọc sách để xem trực tiếp tại đây, hoặc Mở Popup nổi để vừa tra cứu vừa làm bài ở Bảng vẽ Mực, Góc tập trung hay Soạn đề.'
      )
    );
    const quickPopupBtn = button(' Mở nhanh Popup Toán (KISEKI)', 'focus-btn is-sm', () => {
      openFormulaBookPopup('math', { preset: 'single' });
    });
    quickPopupBtn.prepend(icon('pip', 14));
    intro.append(introCopy, quickPopupBtn);

    const grid = element('div', 'fb-shelf-grid');
    for (const book of FORMULA_BOOKS) {
      const isReady = book.status === 'ready';
      const card = element('article', `fb-book-card ${isReady ? 'is-ready' : 'is-upcoming'}`);
      card.dataset.bookId = book.id;
      card.style.setProperty('--fb-accent', book.accent);
      card.style.setProperty('--fb-accent-soft', book.accentSoft);

      // Left / Top visual hardcover miniature
      const coverWrap = element('div', 'fb-cover-wrap');
      if (isReady && book.coverImage) {
        const img = document.createElement('img');
        img.src = book.coverImage;
        img.alt = `Bìa sách ${book.title}`;
        img.className = 'fb-cover-img';
        img.loading = 'lazy';
        coverWrap.append(img);
        coverWrap.addEventListener('click', () => renderReader(book.id));
        coverWrap.title = `Bấm để mở sách ${book.title}`;
      } else {
        const placeholder = element('div', 'fb-cover-placeholder');
        placeholder.append(
          element('span', 'fb-cover-spine-mark', book.shortLabel.toUpperCase()),
          element('strong', '', book.subject),
          element('small', '', 'Sắp phát hành')
        );
        coverWrap.append(placeholder);
      }

      // Metadata & Actions
      const meta = element('div', 'fb-book-meta');
      const badges = element('div', 'fb-badge-row');
      badges.append(
        element('span', 'fb-subject-pill', book.subject),
        element('span', `fb-status-pill ${isReady ? 'is-ready' : 'is-soon'}`, isReady ? 'Đã mở sách' : 'Sắp ra mắt')
      );

      const titleEl = element('h3', 'fb-book-title', book.title);
      const edEl = element('small', 'fb-book-edition', book.edition);
      const descEl = element('p', 'fb-book-desc', book.summary);

      const chapList = element('div', 'fb-chip-list');
      for (const ch of book.chapters) {
        chapList.append(element('span', 'fb-chap-chip', ch));
      }

      const actions = element('div', 'fb-book-actions');
      if (isReady) {
        const readBtn = button(' Đọc sách ngay', 'primary-btn fb-read-btn', () => renderReader(book.id));
        readBtn.prepend(icon('book', 15));

        const popupBtn = button(' Mở Popup nổi', 'focus-btn is-sm fb-popup-trigger', () => {
          openFormulaBookPopup(book.id, { preset: 'single' });
        });
        popupBtn.prepend(icon('pip', 14));
        popupBtn.title = 'Mở sách dưới dạng cửa sổ nổi kéo thả để tra cứu khi chuyển trang';

        const extBtn = button('', 'exam-tab fb-ext-btn', () => {
          openFormulaBookExternalWindow(book.id);
        });
        extBtn.title = 'Mở cửa sổ trình duyệt rời (phù hợp chia đôi màn hình)';
        extBtn.setAttribute('aria-label', `Mở ${book.title} ở cửa sổ rời`);
        extBtn.append(icon('external', 14));

        actions.append(readBtn, popupBtn, extBtn);
      } else {
        actions.append(element('span', 'fb-upcoming-note', 'Bộ sách đang được biên soạn — sẽ mở khóa ngay khi hoàn thiện.'));
      }

      meta.append(badges, titleEl, edEl, descEl, chapList, actions);
      card.append(coverWrap, meta);
      grid.append(card);
    }

    shell.replaceChildren(intro, grid);
  }

  function renderReader(bookId) {
    const book = getFormulaBookById(bookId);
    if (!book || book.status !== 'ready' || !book.src) {
      renderShelf();
      return;
    }
    activeBookId = book.id;
    shell.classList.add('is-reading');

    const readerWrap = element('div', 'fb-reader-shell');

    const bar = element('div', 'fb-reader-bar');
    const leftSide = element('div', 'fb-reader-left');
    const backBtn = button('← Kệ sách Công thức', 'exam-tab', renderShelf);
    const titleTag = element('span', 'fb-reader-title');
    titleTag.append(
      element('span', 'fb-subject-pill', book.subject),
      element('strong', '', book.title)
    );
    leftSide.append(backBtn, titleTag);

    const rightSide = element('div', 'fb-reader-actions');

    const popoutBtn = button(' Ghim Popup nổi', 'focus-btn is-sm', () => {
      openFormulaBookPopup(book.id, { preset: 'spread' });
      renderShelf();
    });
    popoutBtn.prepend(icon('pip', 14));
    popoutBtn.title = 'Tách sách thành cửa sổ nổi xuyên trang để tra cứu khi đang học ở mục khác';

    const fullBtn = button(' Toàn màn hình', 'focus-btn is-sm', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await readerWrap.requestFullscreen();
      } catch {
        openFormulaBookExternalWindow(book.id);
      }
    });
    fullBtn.prepend(icon('maximize', 14));

    const extBtn = button(' Cửa sổ rời', 'exam-tab', () => {
      openFormulaBookExternalWindow(book.id);
    });
    extBtn.prepend(icon('external', 14));

    rightSide.append(popoutBtn, fullBtn, extBtn);
    bar.append(leftSide, rightSide);

    // Completely isolated book iframe — retains the book's own independent theme & typography
    const iframe = document.createElement('iframe');
    iframe.className = 'fb-reader-iframe';
    iframe.src = book.src;
    iframe.title = `${book.subject} — ${book.title}`;
    iframe.allow = 'clipboard-read; clipboard-write; fullscreen';
    iframe.allowFullscreen = true;

    readerWrap.append(bar, iframe);
    shell.replaceChildren(readerWrap);
  }

  renderShelf();

  return {
    cleanup() {
      activeBookId = null;
    },
    openBook(id) {
      renderReader(id);
    }
  };
}

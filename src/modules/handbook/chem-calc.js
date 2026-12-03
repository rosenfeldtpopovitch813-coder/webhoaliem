import katex from 'katex';
import {
  STANDARD_MOLAR_VOLUME_DKC,
  CHEM_EQUATION_PRESETS,
  MOLAR_MASS_PRESETS,
  calculateMolarMass,
  balanceChemicalEquation
} from '../../../shared/chem-calc.js';
import { element, button } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import { navigate } from '../../core/router.js';

function renderKatexBox(container, latexStr, displayMode = false) {
  container.replaceChildren();
  try {
    container.innerHTML = katex.renderToString(latexStr, {
      displayMode,
      throwOnError: false,
      trust: false,
      strict: 'ignore'
    });
  } catch {
    container.textContent = latexStr;
  }
}

function fmtNum(n, maxDecimals = 4) {
  if (!Number.isFinite(n)) return '';
  return Number(n.toFixed(maxDecimals)).toString();
}

export function mountChemCalcTab(host) {
  const root = element('div', 'cc-shell');

  const intro = element('div', 'cc-intro');
  intro.append(
    element('strong', '', 'Máy tính Hóa học · Chuẩn chương trình GDPT 2018 & danh pháp IUPAC'),
    element(
      'p',
      '',
      'Cân bằng phương trình phản ứng có kiểm tra tính khả thi hóa học (dãy điện hóa E°, bảng tính tan, halogen, thụ động hóa) và tính phân tử khối, thành phần %, quy đổi mol ở đkc (24,79 L/mol).'
    )
  );

  const grid = element('div', 'cc-grid');

  // ============================================================================
  // PANEL 1: EQUATION BALANCER & CHEMICAL FEASIBILITY CHECKER
  // ============================================================================
  const eqCard = element('section', 'cc-card');
  const eqHead = element('div', 'cc-card-head');
  const eqTitleWrap = element('div', 'cc-card-title-wrap');
  const eqIcon = element('span', 'cc-card-icon');
  eqIcon.append(icon('flask', 18));
  eqTitleWrap.append(
    eqIcon,
    element('div', '', '')
  );
  eqTitleWrap.lastChild.append(
    element('h3', '', 'Cân bằng & Kiểm tra phương trình'),
    element('small', '', 'Tự động phát hiện phản ứng không xảy ra (acid, base, muối, kim loại, halogen)')
  );
  eqHead.append(eqTitleWrap);

  const eqForm = document.createElement('form');
  eqForm.className = 'cc-input-row';
  const eqInput = document.createElement('input');
  eqInput.type = 'text';
  eqInput.className = 'exam-input cc-main-input';
  eqInput.value = 'Cu + HNO3 -> Cu(NO3)2 + NO2 + H2O';
  eqInput.placeholder = 'VD: FeSO4 + KMnO4 + H2SO4 -> ... (gõ chữ thường vẫn tự nhận diện)';
  eqInput.setAttribute('aria-label', 'Nhập phương trình hóa học');
  const eqSubmit = button('Cân bằng', 'primary-btn cc-submit-btn', () => {});
  eqSubmit.type = 'submit';
  eqForm.append(eqInput, eqSubmit);

  // Quick token insertion chips
  const quickTokensRow = element('div', 'cc-token-bar');
  for (const tok of [' + ', ' -> ', ' <=> ', 'HCl', 'H2SO4', 'HNO3', 'NaOH', 'Cu', 'Fe', 'AgNO3', 'BaCl2', 'H2O']) {
    const label = tok.trim() === '->' ? '→' : tok.trim() === '<=>' ? '⇌' : tok.trim();
    const chip = button(label, 'cc-token-chip', () => {
      const start = eqInput.selectionStart ?? eqInput.value.length;
      const end = eqInput.selectionEnd ?? eqInput.value.length;
      eqInput.value = eqInput.value.slice(0, start) + tok + eqInput.value.slice(end);
      eqInput.focus();
      const pos = start + tok.length;
      eqInput.setSelectionRange(pos, pos);
    });
    quickTokensRow.append(chip);
  }

  // Curated presets: Valid + Impossible Trap examples
  const presetsWrap = element('div', 'cc-presets');
  const okGroup = element('div', 'cc-preset-row');
  okGroup.append(element('span', 'cc-preset-label', 'Ví dụ xảy ra:'));
  const trapGroup = element('div', 'cc-preset-row');
  trapGroup.append(element('span', 'cc-preset-label is-trap', 'Thử bẫy không xảy ra:'));

  for (const p of CHEM_EQUATION_PRESETS) {
    const btn = button(p.label, `cc-preset-chip ${p.kind === 'trap' ? 'is-trap' : ''}`, () => {
      eqInput.value = p.eq;
      runBalancer();
    });
    if (p.kind === 'trap') trapGroup.append(btn);
    else okGroup.append(btn);
  }
  presetsWrap.append(okGroup, trapGroup);

  const eqOutput = element('div', 'cc-result-area');

  function runBalancer() {
    eqOutput.replaceChildren();
    const raw = eqInput.value.trim();
    if (!raw) {
      eqOutput.append(element('p', 'cc-muted', 'Nhập một phương trình hóa học ở trên rồi nhấn Cân bằng.'));
      return;
    }
    try {
      const res = balanceChemicalEquation(raw);
      const { feasibility } = res;

      // Status alert card (impossible / caution / feasible / verify-conditions)
      const alertBox = element('div', `cc-alert cc-alert--${feasibility.status}`);
      const badgeText = feasibility.status === 'impossible'
        ? 'KHÔNG XẢY RA'
        : feasibility.status === 'feasible'
          ? 'HỢP LỆ'
          : feasibility.status === 'caution'
            ? 'LƯU Ý ĐIỀU KIỆN'
            : 'KIỂM TRA ĐIỀU KIỆN';

      const alertHead = element('div', 'cc-alert-head');
      alertHead.append(
        element('span', 'cc-status-badge', badgeText),
        element('strong', '', feasibility.title)
      );
      alertBox.append(alertHead, element('p', 'cc-alert-reason', feasibility.reason));

      if (feasibility.suggestion) {
        const sugRow = element('div', 'cc-alert-suggestion');
        sugRow.append(element('span', '', feasibility.suggestion));
        if (feasibility.suggestedEquation && feasibility.status === 'impossible') {
          const tryBtn = button('Thử phương trình đúng →', 'cc-inline-btn', () => {
            eqInput.value = feasibility.suggestedEquation;
            runBalancer();
          });
          sugRow.append(tryBtn);
        }
        alertBox.append(sugRow);
      }

      if (res.autoCorrected) {
        alertBox.append(
          element('small', 'cc-muted', 'Đã tự chuẩn hóa chữ hoa/thường theo ký hiệu nguyên tố IUPAC.')
        );
      }

      eqOutput.append(alertBox);

      if (feasibility.status === 'impossible') {
        // Do NOT display an impossible reaction as a valid answer — hide pure math balance behind collapsed disclosure
        const details = document.createElement('details');
        details.className = 'cc-math-only-details';
        details.append(element('summary', '', 'Xem hệ số cân bằng toán học thuần túy (chỉ bảo toàn nguyên tố — phản ứng không xảy ra thực tế)'));
        const mathPreview = element('div', 'cc-eq-math is-muted');
        renderKatexBox(mathPreview, res.balancedLatex, true);
        details.append(mathPreview);
        eqOutput.append(details);
      } else {
        const eqPanel = element('div', 'cc-eq-display');
        const mathBox = element('div', 'cc-eq-math');
        renderKatexBox(mathBox, res.balancedLatex, true);

        const actions = element('div', 'cc-eq-actions');
        const copyPlainBtn = button(' Sao chép văn bản', 'cc-action-btn', async () => {
          try {
            await navigator.clipboard.writeText(res.balancedPlain);
            copyPlainBtn.textContent = '✓ Đã sao chép';
            window.setTimeout(() => {
              copyPlainBtn.replaceChildren(icon('copy', 13), document.createTextNode(' Sao chép văn bản'));
            }, 1800);
          } catch {}
        });
        copyPlainBtn.prepend(icon('copy', 13));

        const copyTexBtn = button('Sao chép KaTeX', 'cc-action-btn', async () => {
          try {
            await navigator.clipboard.writeText(`$${res.balancedLatex}$`);
            copyTexBtn.textContent = '✓ Đã chép KaTeX';
            window.setTimeout(() => { copyTexBtn.textContent = 'Sao chép KaTeX'; }, 1800);
          } catch {}
        });

        const askAiBtn = button('Hỏi Trợ lý AI về điều kiện ↗', 'cc-action-btn', () => navigate('/community'));
        actions.append(copyPlainBtn, copyTexBtn, askAiBtn);
        eqPanel.append(mathBox, actions);
        eqOutput.append(eqPanel);

        // Element conservation verification table
        const tableWrap = element('div', 'cc-table-wrap');
        const tbl = document.createElement('table');
        tbl.className = 'cc-table';
        const thead = document.createElement('thead');
        const htr = document.createElement('tr');
        for (const h of ['Nguyên tố', 'Tên IUPAC', 'Vế trái', 'Vế phải', 'Bảo toàn']) {
          htr.append(element('th', '', h));
        }
        thead.append(htr);
        const tbody = document.createElement('tbody');
        for (const row of res.atomBalance) {
          const tr = document.createElement('tr');
          tr.append(
            element('td', 'cc-sym-cell', row.symbol),
            element('td', '', row.iupacName),
            element('td', 'exu-tabular', String(row.left)),
            element('td', 'exu-tabular', String(row.right)),
            element('td', 'cc-ok-cell', row.balanced ? '✓ Khớp' : '✕ Lệch')
          );
          tbody.append(tr);
        }
        tbl.append(thead, tbody);
        tableWrap.append(tbl);
        eqOutput.append(tableWrap);
      }
    } catch (err) {
      const errBox = element('div', 'cc-alert cc-alert--impossible');
      errBox.append(
        element('strong', '', 'Không thể cân bằng phương trình'),
        element('p', 'cc-alert-reason', err?.message || 'Cú pháp phương trình chưa hợp lệ.')
      );
      eqOutput.append(errBox);
    }
  }

  eqForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runBalancer();
  });

  eqCard.append(eqHead, eqForm, quickTokensRow, presetsWrap, eqOutput);

  // ============================================================================
  // PANEL 2: MOLAR MASS (M), % COMPOSITION & GDPT 2018 MOLE CONVERTER (24.79 L/mol)
  // ============================================================================
  const mmCard = element('section', 'cc-card');
  const mmHead = element('div', 'cc-card-head');
  const mmTitleWrap = element('div', 'cc-card-title-wrap');
  const mmIcon = element('span', 'cc-card-icon');
  mmIcon.append(icon('sliders', 18));
  mmTitleWrap.append(mmIcon, element('div', '', ''));
  mmTitleWrap.lastChild.append(
    element('h3', '', 'Tính phân tử khối (M) & Quy đổi mol'),
    element('small', '', 'Hỗ trợ ngoặc kép, tinh thể ngậm nước (.) và thể tích khí ở đkc (24,79 L/mol)')
  );

  let massPrecision = 'school'; // 'school' | 'iupac'
  const precSeg = element('div', 'cc-seg');
  const schoolBtn = button('SGK THPT', 'cc-seg-btn is-active', () => setPrecision('school'));
  schoolBtn.title = 'Nguyên tử khối làm tròn theo SGK GDPT 2018 (VD: Cl = 35,5; Cu = 64)';
  const iupacBtn = button('IUPAC chuẩn', 'cc-seg-btn', () => setPrecision('iupac'));
  iupacBtn.title = 'Nguyên tử khối IUPAC chính xác (VD: Cl = 35,45; Cu = 63,546)';
  precSeg.append(schoolBtn, iupacBtn);

  function setPrecision(next) {
    massPrecision = next;
    schoolBtn.classList.toggle('is-active', next === 'school');
    iupacBtn.classList.toggle('is-active', next === 'iupac');
    runMolarMass();
  }

  mmHead.append(mmTitleWrap, precSeg);

  const mmForm = document.createElement('form');
  mmForm.className = 'cc-input-row';
  const mmInput = document.createElement('input');
  mmInput.type = 'text';
  mmInput.className = 'exam-input cc-main-input';
  mmInput.value = 'CuSO4.5H2O';
  mmInput.placeholder = 'VD: Fe2(SO4)3, CuSO4.5H2O, CH3COOC2H5, [Cu(NH3)4](OH)2';
  mmInput.setAttribute('aria-label', 'Nhập công thức hóa học để tính phân tử khối');
  const mmSubmit = button('Tính M', 'primary-btn cc-submit-btn', () => {});
  mmSubmit.type = 'submit';
  mmForm.append(mmInput, mmSubmit);

  const mmPresets = element('div', 'cc-preset-row');
  mmPresets.append(element('span', 'cc-preset-label', 'Mẫu nhanh:'));
  for (const sample of MOLAR_MASS_PRESETS) {
    mmPresets.append(button(sample, 'cc-preset-chip', () => {
      mmInput.value = sample;
      runMolarMass();
    }));
  }

  const mmOutput = element('div', 'cc-result-area');

  function runMolarMass() {
    mmOutput.replaceChildren();
    const raw = mmInput.value.trim();
    if (!raw) {
      mmOutput.append(element('p', 'cc-muted', 'Nhập một công thức hóa học để tính phân tử khối và % khối lượng.'));
      return;
    }
    try {
      const res = calculateMolarMass(raw, { precision: massPrecision });

      // Hero Molar Mass summary card
      const heroBox = element('div', 'cc-mm-hero');
      const formulaSlot = element('div', 'cc-mm-formula');
      renderKatexBox(formulaSlot, res.latex, false);

      const valCol = element('div', 'cc-mm-val-col');
      valCol.append(
        element('strong', 'cc-mm-big exu-tabular', `M = ${res.molarMass} g/mol`),
        element(
          'small',
          'cc-mm-sub exu-tabular',
          massPrecision === 'school'
            ? `Theo IUPAC chính xác: ${res.molarMassIupac} g/mol (amu)`
            : `Theo SGK làm tròn: ${res.molarMassSchool} g/mol (amu)`
        )
      );
      heroBox.append(formulaSlot, valCol);
      mmOutput.append(heroBox);

      // GDPT 2018 Mole <-> Mass <-> Gas Volume (24.79 L/mol) Converter
      const convBox = element('div', 'cc-converter');
      convBox.append(element('div', 'cc-converter-title', `Quy đổi nhanh m ↔ n ↔ V khí (đkc 25°C, 1 bar: ${STANDARD_MOLAR_VOLUME_DKC} L/mol)`));
      const convGrid = element('div', 'cc-converter-grid');

      const massInp = document.createElement('input');
      massInp.type = 'number';
      massInp.step = 'any';
      massInp.className = 'exam-input cc-conv-input';
      massInp.value = String(res.molarMass);

      const molInp = document.createElement('input');
      molInp.type = 'number';
      molInp.step = 'any';
      molInp.className = 'exam-input cc-conv-input';
      molInp.value = '1';

      const volInp = document.createElement('input');
      volInp.type = 'number';
      volInp.step = 'any';
      volInp.className = 'exam-input cc-conv-input';
      volInp.value = String(STANDARD_MOLAR_VOLUME_DKC);

      const syncFromMol = (nVal, skipEl) => {
        if (!Number.isFinite(nVal) || nVal < 0) return;
        if (skipEl !== molInp) molInp.value = fmtNum(nVal, 5);
        if (skipEl !== massInp) massInp.value = fmtNum(nVal * res.molarMass, 4);
        if (skipEl !== volInp) volInp.value = fmtNum(nVal * STANDARD_MOLAR_VOLUME_DKC, 4);
      };

      massInp.addEventListener('input', () => {
        const m = Number(massInp.value);
        if (Number.isFinite(m) && res.molarMass > 0) syncFromMol(m / res.molarMass, massInp);
      });
      molInp.addEventListener('input', () => {
        const n = Number(molInp.value);
        if (Number.isFinite(n)) syncFromMol(n, molInp);
      });
      volInp.addEventListener('input', () => {
        const v = Number(volInp.value);
        if (Number.isFinite(v)) syncFromMol(v / STANDARD_MOLAR_VOLUME_DKC, volInp);
      });

      for (const [lbl, inp] of [
        ['Khối lượng m (g)', massInp],
        ['Số mol n (mol)', molInp],
        ['Thể tích khí đkc V (L)', volInp]
      ]) {
        const wrapLbl = element('label', 'cc-conv-field', lbl);
        wrapLbl.append(inp);
        convGrid.append(wrapLbl);
      }
      convBox.append(convGrid);
      mmOutput.append(convBox);

      // Composition table with visual percentage bars
      const tableWrap = element('div', 'cc-table-wrap');
      const tbl = document.createElement('table');
      tbl.className = 'cc-table';
      const thead = document.createElement('thead');
      const htr = document.createElement('tr');
      for (const h of ['Nguyên tố', 'Tên IUPAC', 'SL', 'NTK', 'Khối lượng', '% khối lượng']) {
        htr.append(element('th', '', h));
      }
      thead.append(htr);
      const tbody = document.createElement('tbody');
      for (const item of res.composition) {
        const tr = document.createElement('tr');
        const pctTd = element('td', 'cc-pct-cell exu-tabular');
        const pctBar = element('div', 'cc-pct-bar');
        const pctFill = element('span', 'cc-pct-fill');
        pctFill.style.width = `${Math.min(100, Math.max(2, item.percent))}%`;
        pctBar.append(pctFill);
        pctTd.append(element('span', '', `${item.percent.toFixed(2)}%`), pctBar);

        tr.append(
          element('td', 'cc-sym-cell', item.symbol),
          element('td', '', item.iupacName),
          element('td', 'exu-tabular', String(item.count)),
          element('td', 'exu-tabular', String(item.atomicMass)),
          element('td', 'exu-tabular', String(item.subtotal)),
          pctTd
        );
        tbody.append(tr);
      }
      tbl.append(thead, tbody);
      tableWrap.append(tbl);
      mmOutput.append(tableWrap);
    } catch (err) {
      const errBox = element('div', 'cc-alert cc-alert--impossible');
      errBox.append(
        element('strong', '', 'Công thức chưa hợp lệ'),
        element('p', 'cc-alert-reason', err?.message || 'Kiểm tra lại ký hiệu nguyên tố viết hoa/thường (VD: Fe, Cu, Cl, Na).')
      );
      mmOutput.append(errBox);
    }
  }

  mmForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runMolarMass();
  });

  mmCard.append(mmHead, mmForm, mmPresets, mmOutput);

  grid.append(eqCard, mmCard);
  root.append(intro, grid);
  host.replaceChildren(root);

  // Run initial demos so learners see immediate working output
  runBalancer();
  runMolarMass();
}

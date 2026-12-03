import katex from 'katex';
import { element, button } from '../../core/dom.js';
import { icon } from '../../core/icons.js';
import {
  ELECTROCHEM_METALS,
  LEMON_PAIRS,
  LIION_CATHODES,
  computeGalvaniCell,
  computeLemonCell,
  computeLeadAcidCell,
  computeLithiumIonCell,
  computeFuelCell
} from '../../../shared/electrochem-sim.js';

function renderMathInto(el, tex) {
  el.replaceChildren();
  try {
    el.innerHTML = katex.renderToString(tex, { throwOnError: false, trust: false, strict: 'ignore' });
  } catch {
    el.textContent = tex;
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawElectronDot(ctx, x, y, r = 5.5) {
  ctx.save();
  ctx.fillStyle = '#facc15';
  ctx.shadowColor = 'rgba(250,204,21,0.75)';
  ctx.shadowBlur = 7;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 8px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('e⁻', x, y + 0.5);
  ctx.restore();
}

function drawIonBadge(ctx, x, y, label, bg, fg = '#0f172a', r = 10) {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = '700 9px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 0.5);
  ctx.restore();
}

function samplePolyline(pts, t) {
  const clamped = ((t % 1) + 1) % 1;
  const segs = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(len);
    total += len;
  }
  let target = clamped * total;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const f = segs[i] > 0 ? target / segs[i] : 0;
      return [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f
      ];
    }
    target -= segs[i];
  }
  return pts[0];
}

function drawArrow(ctx, x1, y1, x2, y2, color, size = 7) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - size * Math.cos(ang - 0.45), y2 - size * Math.sin(ang - 0.45));
  ctx.lineTo(x2 - size * Math.cos(ang + 0.45), y2 - size * Math.sin(ang + 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVoltmeter(ctx, cx, cy, voltage, label, isLight, accent = '#10b981') {
  ctx.save();
  drawRoundedRect(ctx, cx - 54, cy - 28, 108, 56, 12);
  ctx.fillStyle = isLight ? '#ffffff' : '#0f172a';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = isLight ? '#475569' : '#94a3b8';
  ctx.font = '700 9.5px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, cx, cy - 13);

  ctx.fillStyle = isLight ? '#0f172a' : '#f8fafc';
  ctx.font = '800 18px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(`${voltage.toFixed(2)} V`, cx, cy + 12);
  ctx.restore();
}

export function mountElectrochemSim(host, cellKind = 'galvani') {
  const stageShell = element('section', 'exp-sim-shell');

  const metaByKind = {
    galvani: {
      title: 'Mô phỏng tương tác · Pin Galvani (Điện cực & Cầu muối)',
      hint: 'Đổi cặp kim loại, nồng độ dung dịch hoặc rút cầu muối KCl để quan sát chiều dòng electron và sức điện động.'
    },
    lemon: {
      title: 'Mô phỏng tương tác · Pin chanh (Mắc nối tiếp thắp sáng LED)',
      hint: 'Thay đổi số quả chanh nối tiếp (1–4 quả) và cặp kim loại để vượt ngưỡng ~1,75 V thắp sáng bóng LED.'
    },
    'lead-acid': {
      title: 'Mô phỏng tương tác · Ắc quy chì (Phóng điện ↔ Nạp sạc)',
      hint: 'Chuyển giữa Phóng điện và Nạp sạc để quan sát lớp PbSO₄ bám/tan trên bản cực và nồng độ H₂SO₄ thay đổi.'
    },
    'li-ion': {
      title: 'Mô phỏng tương tác · Pin Lithium-ion (Ion Li⁺ xen kẽ)',
      hint: 'Quan sát ion Li⁺ di chuyển qua màng ngăn giữa cực Graphite (C₆) và cực dương LiCoO₂ / LiFePO₄ khi xả và sạc.'
    },
    'fuel-cell': {
      title: 'Mô phỏng tương tác · Pin nhiên liệu Hydrogen – Oxygen (H₂ – O₂)',
      hint: 'Điều chỉnh van cấp khí H₂ / O₂ và chuyển môi trường acid (PEMFC) ↔ kiềm (KOH) để xem dòng điện và nước tinh khiết tạo thành.'
    }
  };

  const info = metaByKind[cellKind] || metaByKind.galvani;

  // Top bar
  const topBar = element('div', 'exp-sim-topbar');
  const titleGroup = element('div', 'exp-sim-title-group');
  titleGroup.append(
    element('strong', '', info.title),
    element('small', 'exp-sim-hint', info.hint)
  );
  const topActions = element('div', 'exp-sim-top-actions');
  const btnFull = button('Toàn màn hình', 'focus-btn is-sm', async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      await stageShell.requestFullscreen();
    } catch { /* ignore */ }
  });
  btnFull.prepend(icon('maximize', 14));
  topActions.append(btnFull);
  topBar.append(titleGroup, topActions);

  // Viewport + Control Panel
  const simGrid = element('div', 'exp-sim-grid');
  const viewportWrap = element('div', 'exp-canvas-wrap exp-ec-canvas-wrap');
  const canvas = document.createElement('canvas');
  canvas.className = 'exp-canvas is-static';
  canvas.setAttribute('aria-label', info.title);

  const hudBar = element('div', 'exp-hud-bar');
  const hud1 = element('span', 'exp-hud-pill', 'E = 0.00 V');
  const hud2 = element('span', 'exp-hud-pill', 'I = 0 mA');
  const hud3 = element('span', 'exp-hud-pill', 'Trạng thái');
  hudBar.append(hud1, hud2, hud3);

  viewportWrap.append(canvas, hudBar);

  const ctrlPanel = element('aside', 'exp-ctrl-panel');

  // Shared simulation state per cell kind
  const state = {
    // Galvani
    leftMetal: 'Zn',
    rightMetal: 'Cu',
    saltBridge: true,
    switchClosed: true,
    concLeft: 1.0,
    concRight: 1.0,
    tempC: 25,
    // Lemon
    pairId: 'Zn-Cu',
    lemonCount: 3,
    // Lead-acid
    mode: 'discharge',
    cellCount: 6,
    soc: 75,
    // Li-ion
    cathodeId: 'LCO',
    // Fuel cell
    medium: 'acid',
    fuelFlow: 70,
    // Playback
    playing: true,
    phase: 0,
    wearProgress: 0
  };

  let controlsSyncers = [];
  const registerSync = (fn) => controlsSyncers.push(fn);

  // Build controls specific to cellKind
  if (cellKind === 'galvani') {
    const metalEntries = Object.values(ELECTROCHEM_METALS);
    const makeMetalSelect = (labelText, key) => {
      const f = element('label', 'exp-ctrl-field');
      f.append(element('span', 'exp-ctrl-label', labelText));
      const sel = document.createElement('select');
      sel.className = 'exam-input';
      for (const m of metalEntries) {
        const opt = element('option', '', `${m.symbol} — ${m.name} (E° = ${m.e0 >= 0 ? '+' : ''}${m.e0.toFixed(2)} V)`);
        opt.value = m.symbol;
        sel.append(opt);
      }
      sel.value = state[key];
      sel.onchange = () => {
        state[key] = sel.value;
        state.wearProgress = 0;
        recomputeAndPaintPanel();
      };
      registerSync(() => { sel.value = state[key]; });
      f.append(sel);
      return f;
    };

    const makeConcSlider = (labelText, key) => {
      const f = element('div', 'exp-ctrl-field');
      const head = element('div', 'exp-ctrl-row');
      const valEl = element('strong', '', `${state[key].toFixed(2)} M`);
      head.append(element('span', 'exp-ctrl-label', labelText), valEl);
      const sl = document.createElement('input');
      sl.type = 'range';
      sl.min = '0.05';
      sl.max = '2.00';
      sl.step = '0.05';
      sl.value = String(state[key]);
      sl.className = 'exp-slider';
      sl.oninput = () => {
        state[key] = Number(sl.value);
        valEl.textContent = `${state[key].toFixed(2)} M`;
        recomputeAndPaintPanel();
      };
      registerSync(() => {
        sl.value = String(state[key]);
        valEl.textContent = `${state[key].toFixed(2)} M`;
      });
      f.append(head, sl);
      return f;
    };

    const checks = element('div', 'exp-ctrl-checks');
    const makeCb = (txt, key) => {
      const l = element('label', 'exp-check-row');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = state[key];
      cb.onchange = () => {
        state[key] = cb.checked;
        recomputeAndPaintPanel();
      };
      registerSync(() => { cb.checked = state[key]; });
      l.append(cb, element('span', '', txt));
      return l;
    };
    checks.append(
      makeCb('Lắp cầu muối KCl bão hòa (khép kín mạch ion)', 'saltBridge'),
      makeCb('Đóng khóa K mạch ngoài (cho dòng e⁻ chạy)', 'switchClosed')
    );

    ctrlPanel.append(
      makeMetalSelect('Điện cực bên trái (cốc 1)', 'leftMetal'),
      makeMetalSelect('Điện cực bên phải (cốc 2)', 'rightMetal'),
      makeConcSlider('Nồng độ ion cốc trái', 'concLeft'),
      makeConcSlider('Nồng độ ion cốc phải', 'concRight'),
      checks
    );
  } else if (cellKind === 'lemon') {
    const pairField = element('label', 'exp-ctrl-field');
    pairField.append(element('span', 'exp-ctrl-label', 'Cặp thanh kim loại cắm vào chanh'));
    const pairSel = document.createElement('select');
    pairSel.className = 'exam-input';
    for (const p of Object.values(LEMON_PAIRS)) {
      const o = element('option', '', `${p.label} (~${p.emfPerLemon.toFixed(2)} V / quả)`);
      o.value = p.id;
      pairSel.append(o);
    }
    pairSel.value = state.pairId;
    pairSel.onchange = () => { state.pairId = pairSel.value; recomputeAndPaintPanel(); };
    registerSync(() => { pairSel.value = state.pairId; });
    pairField.append(pairSel);

    const cntField = element('div', 'exp-ctrl-field');
    const cntHead = element('div', 'exp-ctrl-row');
    const cntVal = element('strong', '', `${state.lemonCount} quả nối tiếp`);
    cntHead.append(element('span', 'exp-ctrl-label', 'Số quả chanh mắc nối tiếp'), cntVal);
    const cntSl = document.createElement('input');
    cntSl.type = 'range';
    cntSl.min = '1';
    cntSl.max = '4';
    cntSl.step = '1';
    cntSl.value = String(state.lemonCount);
    cntSl.className = 'exp-slider';
    cntSl.oninput = () => {
      state.lemonCount = Number(cntSl.value);
      cntVal.textContent = `${state.lemonCount} quả nối tiếp`;
      recomputeAndPaintPanel();
    };
    registerSync(() => {
      cntSl.value = String(state.lemonCount);
      cntVal.textContent = `${state.lemonCount} quả nối tiếp`;
    });
    cntField.append(cntHead, cntSl);

    const checks = element('div', 'exp-ctrl-checks');
    const l = element('label', 'exp-check-row');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = state.switchClosed;
    cb.onchange = () => { state.switchClosed = cb.checked; recomputeAndPaintPanel(); };
    registerSync(() => { cb.checked = state.switchClosed; });
    l.append(cb, element('span', '', 'Đóng công tắc mạch đèn LED'));
    checks.append(l);

    ctrlPanel.append(pairField, cntField, checks);
  } else if (cellKind === 'lead-acid' || cellKind === 'li-ion') {
    const modeField = element('div', 'exp-ctrl-field');
    modeField.append(element('span', 'exp-ctrl-label', 'Chế độ hoạt động'));
    const modeRow = element('div', 'exp-speed-row');
    const modeBtns = [];
    for (const [mId, mTxt] of [['discharge', 'Phóng điện'], ['charge', 'Nạp sạc (DC)'], ['idle', 'Nghỉ']]) {
      const b = button(mTxt, `exam-tab${state.mode === mId ? ' selected' : ''}`, () => {
        state.mode = mId;
        modeBtns.forEach(([id, el]) => el.classList.toggle('selected', id === mId));
        recomputeAndPaintPanel();
      });
      modeBtns.push([mId, b]);
      modeRow.append(b);
    }
    registerSync(() => {
      modeBtns.forEach(([id, el]) => el.classList.toggle('selected', id === state.mode));
    });
    modeField.append(modeRow);

    if (cellKind === 'lead-acid') {
      const packField = element('div', 'exp-ctrl-field');
      packField.append(element('span', 'exp-ctrl-label', 'Cấu hình ngăn ắc quy'));
      const packRow = element('div', 'exp-speed-row');
      const packBtns = [];
      for (const [cnt, txt] of [[1, '1 ngăn (~2 V)'], [6, '6 ngăn nối tiếp (~12 V)']]) {
        const b = button(txt, `exam-tab${state.cellCount === cnt ? ' selected' : ''}`, () => {
          state.cellCount = cnt;
          packBtns.forEach(([c, el]) => el.classList.toggle('selected', c === cnt));
          recomputeAndPaintPanel();
        });
        packBtns.push([cnt, b]);
        packRow.append(b);
      }
      registerSync(() => {
        packBtns.forEach(([c, el]) => el.classList.toggle('selected', c === state.cellCount));
      });
      packField.append(packRow);
      ctrlPanel.append(modeField, packField);
    } else {
      const cathField = element('label', 'exp-ctrl-field');
      cathField.append(element('span', 'exp-ctrl-label', 'Vật liệu cực dương (Cathode)'));
      const sel = document.createElement('select');
      sel.className = 'exam-input';
      for (const c of Object.values(LIION_CATHODES)) {
        const o = element('option', '', c.label);
        o.value = c.id;
        sel.append(o);
      }
      sel.value = state.cathodeId;
      sel.onchange = () => { state.cathodeId = sel.value; recomputeAndPaintPanel(); };
      registerSync(() => { sel.value = state.cathodeId; });
      cathField.append(sel);
      ctrlPanel.append(modeField, cathField);
    }

    const socField = element('div', 'exp-ctrl-field');
    const socHead = element('div', 'exp-ctrl-row');
    const socVal = element('strong', '', `${Math.round(state.soc)}%`);
    socHead.append(element('span', 'exp-ctrl-label', 'Mức dung lượng pin (SOC)'), socVal);
    const socSl = document.createElement('input');
    socSl.type = 'range';
    socSl.min = '0';
    socSl.max = '100';
    socSl.step = '1';
    socSl.value = String(state.soc);
    socSl.className = 'exp-slider';
    socSl.oninput = () => {
      state.soc = Number(socSl.value);
      socVal.textContent = `${Math.round(state.soc)}%`;
      recomputeAndPaintPanel();
    };
    registerSync(() => {
      socSl.value = String(Math.round(state.soc));
      socVal.textContent = `${Math.round(state.soc)}%`;
    });
    socField.append(socHead, socSl);
    ctrlPanel.append(socField);
  } else if (cellKind === 'fuel-cell') {
    const medField = element('div', 'exp-ctrl-field');
    medField.append(element('span', 'exp-ctrl-label', 'Môi trường chất điện li'));
    const medRow = element('div', 'exp-speed-row');
    const medBtns = [];
    for (const [mId, mTxt] of [['acid', 'Màng PEM acid (H⁺)'], ['alkaline', 'Dung dịch kiềm KOH (OH⁻)']]) {
      const b = button(mTxt, `exam-tab${state.medium === mId ? ' selected' : ''}`, () => {
        state.medium = mId;
        medBtns.forEach(([id, el]) => el.classList.toggle('selected', id === mId));
        recomputeAndPaintPanel();
      });
      medBtns.push([mId, b]);
      medRow.append(b);
    }
    registerSync(() => {
      medBtns.forEach(([id, el]) => el.classList.toggle('selected', id === state.medium));
    });
    medField.append(medRow);

    const flowField = element('div', 'exp-ctrl-field');
    const flowHead = element('div', 'exp-ctrl-row');
    const flowVal = element('strong', '', `${state.fuelFlow}%`);
    flowHead.append(element('span', 'exp-ctrl-label', 'Lưu lượng khí nhiên liệu H₂ / O₂'), flowVal);
    const flowSl = document.createElement('input');
    flowSl.type = 'range';
    flowSl.min = '0';
    flowSl.max = '100';
    flowSl.step = '5';
    flowSl.value = String(state.fuelFlow);
    flowSl.className = 'exp-slider';
    flowSl.oninput = () => {
      state.fuelFlow = Number(flowSl.value);
      flowVal.textContent = `${state.fuelFlow}%`;
      recomputeAndPaintPanel();
    };
    registerSync(() => {
      flowSl.value = String(state.fuelFlow);
      flowVal.textContent = `${state.fuelFlow}%`;
    });
    flowField.append(flowHead, flowSl);

    const checks = element('div', 'exp-ctrl-checks');
    const l = element('label', 'exp-check-row');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = state.switchClosed;
    cb.onchange = () => { state.switchClosed = cb.checked; recomputeAndPaintPanel(); };
    registerSync(() => { cb.checked = state.switchClosed; });
    l.append(cb, element('span', '', 'Đóng mạch tải ngoài (động cơ điện)'));
    checks.append(l);

    ctrlPanel.append(medField, flowField, checks);
  }

  // Live dynamic KaTeX half-reactions + status note
  const rxBox = element('div', 'exp-ec-rx-box');
  const rxTitle = element('span', 'exp-ctrl-label', 'Bán phản ứng tại hai điện cực');
  const rxAnode = element('div', 'exp-ec-rx-line');
  const rxCathode = element('div', 'exp-ec-rx-line');
  const rxOverall = element('div', 'exp-ec-rx-line is-total');
  const rxStatus = element('p', 'exp-ec-status', '');
  rxBox.append(rxTitle, rxAnode, rxCathode, rxOverall, rxStatus);

  const playActions = element('div', 'exp-play-actions');
  const btnPlay = button('Tạm dừng', 'primary-btn', () => {
    state.playing = !state.playing;
    btnPlay.textContent = state.playing ? 'Tạm dừng' : 'Tiếp tục';
  });
  const btnReset = button('Đặt lại', 'exam-tab', () => {
    state.leftMetal = 'Zn';
    state.rightMetal = 'Cu';
    state.saltBridge = true;
    state.switchClosed = true;
    state.concLeft = 1.0;
    state.concRight = 1.0;
    state.pairId = 'Zn-Cu';
    state.lemonCount = 3;
    state.mode = 'discharge';
    state.cellCount = 6;
    state.soc = 75;
    state.cathodeId = 'LCO';
    state.medium = 'acid';
    state.fuelFlow = 70;
    state.wearProgress = 0;
    controlsSyncers.forEach((fn) => fn());
    recomputeAndPaintPanel();
  });
  playActions.append(btnPlay, btnReset);

  ctrlPanel.append(rxBox, playActions);

  simGrid.append(viewportWrap, ctrlPanel);
  stageShell.append(topBar, simGrid);
  host.replaceChildren(stageShell);

  let model = null;

  function computeModel() {
    if (cellKind === 'galvani') return computeGalvaniCell(state);
    if (cellKind === 'lemon') return computeLemonCell(state);
    if (cellKind === 'lead-acid') return computeLeadAcidCell(state);
    if (cellKind === 'li-ion') return computeLithiumIonCell(state);
    return computeFuelCell(state);
  }

  function recomputeAndPaintPanel() {
    model = computeModel();
    renderMathInto(rxAnode, model.anodeLatex);
    renderMathInto(rxCathode, model.cathodeLatex);
    renderMathInto(rxOverall, model.overallLatex);
    rxStatus.textContent = model.statusText;

    if (cellKind === 'galvani') {
      hud1.textContent = `E = ${model.cellVoltage.toFixed(2)} V (E° = ${model.standardEmf.toFixed(2)} V)`;
      hud2.textContent = `I = ${model.currentMa.toFixed(1)} mA`;
      hud3.textContent = model.sameMetal
        ? 'Không chênh lệch thế'
        : `Anode (−): ${model.anode.symbol} · Cathode (+): ${model.cathode.symbol}`;
    } else if (cellKind === 'lemon') {
      hud1.textContent = `E = ${model.cellVoltage.toFixed(2)} V (${model.lemonCount} quả)`;
      hud2.textContent = `I = ${model.currentMa.toFixed(2)} mA`;
      hud3.textContent = model.ledLit ? 'LED: Đang sáng' : 'LED: Chưa đủ áp (~1,75 V)';
    } else if (cellKind === 'lead-acid') {
      hud1.textContent = `U = ${model.cellVoltage.toFixed(2)} V (${model.cellCount} ngăn)`;
      hud2.textContent = `H₂SO₄: ${model.acidDensity.toFixed(2)} g/cm³`;
      hud3.textContent = `SOC: ${Math.round(model.soc)}% · ${model.mode === 'charge' ? 'Đang sạc' : model.mode === 'discharge' ? 'Đang phóng' : 'Nghỉ'}`;
    } else if (cellKind === 'li-ion') {
      hud1.textContent = `U = ${model.cellVoltage.toFixed(2)} V (${model.cathode.id})`;
      hud2.textContent = `I = ${model.currentMa} mA`;
      hud3.textContent = `SOC: ${Math.round(model.soc)}% · ${model.mode === 'charge' ? 'Li⁺ → Graphite' : model.mode === 'discharge' ? 'Li⁺ → Cathode' : 'Nghỉ'}`;
    } else {
      hud1.textContent = `E = ${model.cellVoltage.toFixed(2)} V · P = ${model.powerW} W`;
      hud2.textContent = `I = ${model.currentA} A · H₂O: ${model.waterMlPerMin} mL/p`;
      hud3.textContent = `Tải ion: ${model.ionCarrier} (${model.medium === 'acid' ? 'PEM acid' : 'Kiềm KOH'})`;
    }
  }

  recomputeAndPaintPanel();

  // HiDPI Canvas Sizing
  let cssW = 640;
  let cssH = 440;
  const ctx = canvas.getContext('2d');
  const resizeCanvas = () => {
    const rect = viewportWrap.getBoundingClientRect();
    cssW = Math.max(300, Math.floor(rect.width || 640));
    cssH = Math.max(340, Math.floor(rect.height || 440));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const ro = new ResizeObserver(resizeCanvas);
  ro.observe(viewportWrap);
  resizeCanvas();

  // ============================================================================
  // DRAWING ROUTINES FOR THE 5 ELECTROCHEMICAL CELLS
  // ============================================================================

  function drawGalvaniScene(w, h, isLight) {
    const m = model;
    const textMain = isLight ? '#0f172a' : '#f1f5f9';
    const textMuted = isLight ? '#475569' : '#94a3b8';
    const wireColor = isLight ? '#334155' : '#cbd5e1';

    const beakerW = Math.min(180, w * 0.29);
    const beakerH = Math.min(185, h * 0.42);
    const beakerY = h * 0.48;
    const leftX = w * 0.25 - beakerW / 2;
    const rightX = w * 0.75 - beakerW / 2;

    const drawBeaker = (bx, metal, side) => {
      const isAnode = m.anodeSide === side;
      const isCathode = m.cathodeSide === side;
      const solY = beakerY + beakerH * 0.24;
      const solH = beakerH * 0.74;

      // Solution fill
      ctx.save();
      drawRoundedRect(ctx, bx + 4, solY, beakerW - 8, solH, 10);
      ctx.fillStyle = metal.solColor;
      ctx.fill();
      ctx.restore();

      // Electrode bar (subtly erodes at anode / thickens at cathode)
      const deltaW = m.electronDirection !== 0 ? state.wearProgress * 4.5 : 0;
      const barW = Math.max(14, 24 + (isCathode ? deltaW : isAnode ? -deltaW : 0));
      const barX = bx + beakerW * 0.46 - barW / 2;
      const barTop = beakerY - 34;
      const barBot = beakerY + beakerH * 0.84;

      ctx.save();
      drawRoundedRect(ctx, barX, barTop, barW, barBot - barTop, 5);
      ctx.fillStyle = metal.color;
      ctx.fill();
      ctx.strokeStyle = isLight ? 'rgba(15,23,42,0.45)' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Cathode deposited metal sparkle rim
      if (isCathode && deltaW > 0.4) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX + 1, solY + 4, barW - 2, barBot - solY - 6);
      }

      // Sign badge (− Anode / + Cathode)
      const badgeY = barTop - 16;
      if (isAnode || isCathode) {
        ctx.fillStyle = isAnode ? '#3b82f6' : '#ef4444';
        ctx.beginPath();
        ctx.arc(barX + barW / 2, badgeY, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 13px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isAnode ? '−' : '+', barX + barW / 2, badgeY + 0.5);
      }
      ctx.restore();

      // Animated ion detachment / plating near electrode
      if (m.electronDirection !== 0 && (isAnode || isCathode)) {
        for (let k = 0; k < 3; k++) {
          const prog = (state.phase * 0.45 + k / 3) % 1;
          const dist = isAnode ? 16 + prog * 36 : 52 - prog * 36;
          const ix = barX + barW / 2 + (side === 'left' ? dist : -dist);
          const iy = solY + 26 + k * 34 + Math.sin(state.phase * 4 + k) * 4;
          drawIonBadge(ctx, ix, iy, `${metal.symbol}${metal.n > 1 ? metal.n : ''}⁺`, isAnode ? '#bae6fd' : '#fed7aa', '#0f172a', 11);
        }
      }

      // Beaker glass walls
      ctx.save();
      ctx.strokeStyle = isLight ? 'rgba(51,65,85,0.65)' : 'rgba(203,213,225,0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx, beakerY);
      ctx.lineTo(bx, beakerY + beakerH - 12);
      ctx.quadraticCurveTo(bx, beakerY + beakerH, bx + 12, beakerY + beakerH);
      ctx.lineTo(bx + beakerW - 12, beakerY + beakerH);
      ctx.quadraticCurveTo(bx + beakerW, beakerY + beakerH, bx + beakerW, beakerY + beakerH - 12);
      ctx.lineTo(bx + beakerW, beakerY);
      ctx.stroke();
      ctx.restore();

      // Labels below beaker
      ctx.save();
      ctx.fillStyle = textMain;
      ctx.font = '700 12.5px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.textAlign = 'center';
      const roleStr = isAnode ? 'Anode (Cực âm)' : isCathode ? 'Cathode (Cực dương)' : 'Điện cực';
      ctx.fillText(`${metal.symbol} · ${roleStr}`, bx + beakerW / 2, beakerY + beakerH + 22);
      ctx.fillStyle = textMuted;
      ctx.font = '600 11px "Be Vietnam Pro", system-ui, sans-serif';
      const conc = side === 'left' ? m.concLeft : m.concRight;
      ctx.fillText(`dd ${metal.saltFormula.replace(/_/g, '')} ${conc.toFixed(2)} M (E° = ${metal.e0 >= 0 ? '+' : ''}${metal.e0.toFixed(2)} V)`, bx + beakerW / 2, beakerY + beakerH + 39);
      ctx.restore();

      return { topX: barX + barW / 2, topY: barTop };
    };

    const leftTop = drawBeaker(leftX, m.leftMetal, 'left');
    const rightTop = drawBeaker(rightX, m.rightMetal, 'right');

    // Salt bridge (U-tube connecting both beakers)
    const sbLeftX = leftX + beakerW * 0.78;
    const sbRightX = rightX + beakerW * 0.22;
    const sbTopY = m.saltBridge ? beakerY - 12 : beakerY - 62;
    const sbLegBot = m.saltBridge ? beakerY + beakerH * 0.56 : beakerY - 18;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = m.saltBridge
      ? (isLight ? 'rgba(148,163,184,0.65)' : 'rgba(226,232,240,0.34)')
      : 'rgba(239,68,68,0.45)';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(sbLeftX, sbLegBot);
    ctx.lineTo(sbLeftX, sbTopY + 14);
    ctx.quadraticCurveTo(sbLeftX, sbTopY, sbLeftX + 16, sbTopY);
    ctx.lineTo(sbRightX - 16, sbTopY);
    ctx.quadraticCurveTo(sbRightX, sbTopY, sbRightX, sbTopY + 14);
    ctx.lineTo(sbRightX, sbLegBot);
    ctx.stroke();

    ctx.strokeStyle = isLight ? 'rgba(51,65,85,0.45)' : 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = textMain;
    ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.saltBridge ? 'Cầu muối KCl' : 'Cầu muối đã rút!', w / 2, sbTopY - 16);

    // K+ toward cathode, Cl- toward anode inside salt bridge
    if (m.saltBridge && m.electronDirection !== 0) {
      const midX = w / 2;
      const kDir = m.cathodeSide === 'right' ? 1 : -1;
      const clDir = -kDir;
      const shift = ((state.phase * 0.6) % 1) * 44;
      drawIonBadge(ctx, midX + kDir * (14 + shift), sbTopY, 'K⁺', '#fde68a', '#0f172a', 9.5);
      drawIonBadge(ctx, midX + clDir * (14 + shift), sbTopY, 'Cl⁻', '#a7f3d0', '#0f172a', 9.5);
    }
    ctx.restore();

    // External circuit wire + voltmeter + switch
    const wireTopY = Math.max(72, beakerY - 110);
    const wirePts = [
      [leftTop.topX, leftTop.topY],
      [leftTop.topX, wireTopY],
      [rightTop.topX, wireTopY],
      [rightTop.topX, rightTop.topY]
    ];

    ctx.save();
    ctx.strokeStyle = wireColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wirePts[0][0], wirePts[0][1]);
    ctx.lineTo(wirePts[1][0], wirePts[1][1]);
    if (m.switchClosed) {
      ctx.lineTo(wirePts[2][0], wirePts[2][1]);
    } else {
      const swX = w * 0.63;
      ctx.lineTo(swX - 18, wireTopY);
      ctx.moveTo(swX - 18, wireTopY);
      ctx.lineTo(swX + 12, wireTopY - 16);
      ctx.moveTo(swX + 16, wireTopY);
      ctx.lineTo(wirePts[2][0], wirePts[2][1]);
    }
    ctx.lineTo(wirePts[3][0], wirePts[3][1]);
    ctx.stroke();
    ctx.restore();

    // Animated electrons on external wire
    if (m.electronDirection !== 0) {
      const count = 8;
      for (let i = 0; i < count; i++) {
        const rawT = (i / count) + state.phase * 0.24 * m.electronDirection;
        const [ex, ey] = samplePolyline(wirePts, rawT);
        // Avoid drawing right over voltmeter box
        if (Math.abs(ex - w / 2) < 58 && Math.abs(ey - wireTopY) < 32) continue;
        drawElectronDot(ctx, ex, ey, 6);
      }
      // Direction indicator arrow
      const arrY = wireTopY - 38;
      if (m.electronDirection > 0) {
        drawArrow(ctx, w * 0.34, arrY, w * 0.44, arrY, '#facc15', 7);
      } else {
        drawArrow(ctx, w * 0.66, arrY, w * 0.56, arrY, '#facc15', 7);
      }
      ctx.fillStyle = isLight ? '#b45309' : '#fde047';
      ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Chiều dòng electron (e⁻)', m.electronDirection > 0 ? w * 0.39 : w * 0.61, arrY - 8);
    }

    drawVoltmeter(ctx, w / 2, wireTopY, m.cellVoltage, 'VÔN KẾ (E)', isLight, m.cellVoltage > 0 ? '#10b981' : '#94a3b8');
  }

  function drawLemonScene(w, h, isLight) {
    const m = model;
    const textMain = isLight ? '#0f172a' : '#f1f5f9';
    const textMuted = isLight ? '#475569' : '#94a3b8';
    const n = m.lemonCount;
    const spacing = Math.min(138, (w - 80) / Math.max(n, 1));
    const startX = w / 2 - ((n - 1) * spacing) / 2;
    const lemonY = h * 0.65;
    const rx = Math.min(52, spacing * 0.4);
    const ry = rx * 0.72;

    const poles = [];
    for (let i = 0; i < n; i++) {
      const cx = startX + i * spacing;

      // Stylized bright yellow citrus lemon
      ctx.save();
      const lg = ctx.createRadialGradient(cx - rx * 0.25, lemonY - ry * 0.25, rx * 0.1, cx, lemonY, rx * 1.1);
      lg.addColorStop(0, '#fef08a');
      lg.addColorStop(0.65, '#facc15');
      lg.addColorStop(1, '#ca8a04');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(cx, lemonY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Citric acid label inside lemon
      ctx.fillStyle = '#713f12';
      ctx.font = '700 10px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Citric acid', cx, lemonY + ry * 0.45);

      // Left rod: Anode (−) e.g. Zn
      const ax = cx - rx * 0.42;
      const kx = cx + rx * 0.42;
      const rodTop = lemonY - ry - 26;
      const rodBot = lemonY + ry * 0.12;

      drawRoundedRect(ctx, ax - 5, rodTop, 10, rodBot - rodTop, 3);
      ctx.fillStyle = m.anode.color;
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Right rod: Cathode (+) e.g. Cu
      drawRoundedRect(ctx, kx - 5, rodTop, 10, rodBot - rodTop, 3);
      ctx.fillStyle = m.cathode.color;
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // H2 micro-bubbles around cathode in acid
      if (m.switchClosed) {
        for (let b = 0; b < 3; b++) {
          const rise = ((state.phase * 0.8 + b * 0.33 + i * 0.2) % 1) * 20;
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath();
          ctx.arc(kx + (b - 1) * 5, lemonY - 4 - rise, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Electrode tags
      ctx.fillStyle = textMain;
      ctx.font = '700 10px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText(`${m.anode.symbol}(−)`, ax, rodTop - 7);
      ctx.fillText(`${m.cathode.symbol}(+)`, kx, rodTop - 7);

      ctx.fillStyle = textMuted;
      ctx.font = '600 11px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText(`Chanh #${i + 1}`, cx, lemonY + ry + 20);
      ctx.restore();

      poles.push({ ax, kx, topY: rodTop });
    }

    // Series jumpers connecting Cathode (+) of lemon i to Anode (−) of lemon i+1
    ctx.save();
    ctx.strokeStyle = isLight ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < n - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(poles[i].kx, poles[i].topY);
      ctx.quadraticCurveTo((poles[i].kx + poles[i + 1].ax) / 2, poles[i].topY - 22, poles[i + 1].ax, poles[i + 1].topY);
      ctx.stroke();
    }
    ctx.restore();

    // Outer loop up to LED & Voltmeter
    const firstAx = poles[0].ax;
    const lastKx = poles[n - 1].kx;
    const topY = Math.max(76, lemonY - ry - 118);
    const loopPts = [
      [firstAx, poles[0].topY],
      [firstAx, topY],
      [lastKx, topY],
      [lastKx, poles[n - 1].topY]
    ];

    ctx.save();
    ctx.strokeStyle = isLight ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(loopPts[0][0], loopPts[0][1]);
    ctx.lineTo(loopPts[1][0], loopPts[1][1]);
    ctx.lineTo(loopPts[2][0], loopPts[2][1]);
    ctx.lineTo(loopPts[3][0], loopPts[3][1]);
    ctx.stroke();
    ctx.restore();

    if (m.electronDirection > 0) {
      for (let k = 0; k < 7; k++) {
        const [ex, ey] = samplePolyline(loopPts, k / 7 + state.phase * 0.22);
        if (Math.abs(ex - w * 0.36) < 38 && Math.abs(ey - topY) < 36) continue;
        if (Math.abs(ex - w * 0.64) < 58 && Math.abs(ey - topY) < 34) continue;
        drawElectronDot(ctx, ex, ey, 5.5);
      }
    }

    // LED Bulb at w*0.36, topY
    const ledX = w * 0.36;
    ctx.save();
    if (m.ledLit) {
      const glow = ctx.createRadialGradient(ledX, topY - 8, 4, ledX, topY - 8, 42 * m.ledBrightness + 12);
      glow.addColorStop(0, `rgba(239,68,68,${(0.75 * m.ledBrightness).toFixed(2)})`);
      glow.addColorStop(0.5, `rgba(251,146,60,${(0.35 * m.ledBrightness).toFixed(2)})`);
      glow.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ledX, topY - 8, 52, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = m.ledLit ? '#ef4444' : (isLight ? '#cbd5e1' : '#334155');
    ctx.beginPath();
    ctx.arc(ledX, topY - 12, 16, Math.PI, 0);
    ctx.lineTo(ledX + 16, topY + 6);
    ctx.lineTo(ledX - 16, topY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isLight ? '#475569' : '#e2e8f0';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = textMain;
    ctx.font = '700 11px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.ledLit ? 'LED ĐỎ SÁNG' : 'LED TẮT (<1,75 V)', ledX, topY + 24);
    ctx.restore();

    drawVoltmeter(ctx, w * 0.64, topY, m.cellVoltage, 'VÔN KẾ NỐI TIẾP', isLight, m.ledLit ? '#10b981' : '#f59e0b');
  }

  function drawLeadAcidScene(w, h, isLight) {
    const m = model;
    const textMain = isLight ? '#0f172a' : '#f1f5f9';
    const textMuted = isLight ? '#475569' : '#94a3b8';

    const tankW = Math.min(370, w * 0.68);
    const tankH = Math.min(205, h * 0.47);
    const tankX = w / 2 - tankW / 2;
    const tankY = h * 0.44;

    // Electrolyte H2SO4 fill (subtle tint reflecting concentration)
    const acidAlpha = 0.20 + (m.soc / 100) * 0.25;
    ctx.save();
    drawRoundedRect(ctx, tankX + 4, tankY + 28, tankW - 8, tankH - 32, 12);
    ctx.fillStyle = `rgba(56,189,248,${acidAlpha.toFixed(2)})`;
    ctx.fill();

    // Tank casing
    drawRoundedRect(ctx, tankX, tankY, tankW, tankH, 14);
    ctx.strokeStyle = isLight ? '#334155' : '#94a3b8';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Left Plate: Porous Pb (−)
    const plateW = 34;
    const plateH = tankH * 0.72;
    const leftPX = tankX + tankW * 0.26 - plateW / 2;
    const rightPX = tankX + tankW * 0.74 - plateW / 2;
    const plateTop = tankY - 22;

    drawRoundedRect(ctx, leftPX, plateTop, plateW, plateH + 22, 6);
    ctx.fillStyle = '#64748b';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Right Plate: PbO2 (+)
    drawRoundedRect(ctx, rightPX, plateTop, plateW, plateH + 22, 6);
    ctx.fillStyle = '#78350f';
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Dynamic white PbSO4 crust growing on BOTH plates as battery discharges!
    if (m.pbso4Layer > 0.04) {
      const crust = 2 + m.pbso4Layer * 7;
      ctx.fillStyle = `rgba(241,245,249,${(0.35 + m.pbso4Layer * 0.55).toFixed(2)})`;
      ctx.fillRect(leftPX - crust, tankY + 34, crust, plateH - 38);
      ctx.fillRect(leftPX + plateW, tankY + 34, crust, plateH - 38);
      ctx.fillRect(rightPX - crust, tankY + 34, crust, plateH - 38);
      ctx.fillRect(rightPX + plateW, tankY + 34, crust, plateH - 38);
    }

    // Porous separator dashed line in center
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = isLight ? 'rgba(100,116,139,0.55)' : 'rgba(203,213,225,0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(w / 2, tankY + 26);
    ctx.lineTo(w / 2, tankY + tankH - 8);
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated SO4^2- and H+ ions inside H2SO4
    for (let k = 0; k < 3; k++) {
      const p = (state.phase * 0.45 + k / 3) % 1;
      const dir = m.mode === 'discharge' ? 1 : m.mode === 'charge' ? -1 : 0;
      const offset = dir !== 0 ? (p - 0.5) * 70 * dir : 0;
      drawIonBadge(ctx, w / 2 - 44 - offset * 0.4, tankY + 68 + k * 36, 'SO₄²⁻', '#fde68a', '#0f172a', 12);
      drawIonBadge(ctx, w / 2 + 44 + offset * 0.5, tankY + 84 + k * 34, 'H⁺', '#bae6fd', '#0f172a', 9.5);
    }

    // Plate & solution labels
    ctx.fillStyle = textMain;
    ctx.font = '700 12px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Cực âm (−): Pb', leftPX + plateW / 2, tankY + tankH + 22);
    ctx.fillText('Cực dương (+): PbO₂', rightPX + plateW / 2, tankY + tankH + 22);
    ctx.fillStyle = textMuted;
    ctx.font = '600 11px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(`Dung dịch H₂SO₄ loãng (d = ${m.acidDensity.toFixed(2)} g/cm³) · Lớp PbSO₄: ${Math.round(m.pbso4Layer * 100)}%`, w / 2, tankY + tankH + 40);
    ctx.restore();

    // External circuit: Load (Discharge) or DC Charger (Charge)
    const topY = Math.max(78, tankY - 96);
    const lCx = leftPX + plateW / 2;
    const rCx = rightPX + plateW / 2;
    const loopPts = [[lCx, plateTop], [lCx, topY], [rCx, topY], [rCx, plateTop]];

    ctx.save();
    ctx.strokeStyle = isLight ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(loopPts[0][0], loopPts[0][1]);
    ctx.lineTo(loopPts[1][0], loopPts[1][1]);
    ctx.lineTo(loopPts[2][0], loopPts[2][1]);
    ctx.lineTo(loopPts[3][0], loopPts[3][1]);
    ctx.stroke();
    ctx.restore();

    if (m.electronDirection !== 0) {
      for (let i = 0; i < 8; i++) {
        const [ex, ey] = samplePolyline(loopPts, i / 8 + state.phase * 0.25 * m.electronDirection);
        if (Math.abs(ex - w / 2) < 60 && Math.abs(ey - topY) < 32) continue;
        drawElectronDot(ctx, ex, ey, 6);
      }
    }

    const boxLabel = m.mode === 'charge' ? 'NGUỒN SẠC DC' : m.mode === 'discharge' ? 'TẢI TIÊU THỤ' : 'VÔN KẾ';
    const boxColor = m.mode === 'charge' ? '#3b82f6' : m.mode === 'discharge' ? '#10b981' : '#94a3b8';
    drawVoltmeter(ctx, w / 2, topY, m.cellVoltage, boxLabel, isLight, boxColor);
  }

  function drawLithiumIonScene(w, h, isLight) {
    const m = model;
    const textMain = isLight ? '#0f172a' : '#f1f5f9';
    const textMuted = isLight ? '#475569' : '#94a3b8';

    const cellW = Math.min(410, w * 0.76);
    const cellH = Math.min(205, h * 0.47);
    const cellX = w / 2 - cellW / 2;
    const cellY = h * 0.44;

    ctx.save();
    // Electrolyte chamber background (organic solvent + LiPF6)
    drawRoundedRect(ctx, cellX, cellY, cellW, cellH, 14);
    ctx.fillStyle = isLight ? 'rgba(224,242,254,0.45)' : 'rgba(14,116,144,0.18)';
    ctx.fill();
    ctx.strokeStyle = isLight ? '#334155' : '#94a3b8';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Left: Graphite (C6) layered sheets
    const layerW = cellW * 0.34;
    const leftX = cellX + 14;
    const rightX = cellX + cellW - 14 - layerW;
    const rows = 5;
    const rowGap = (cellH - 36) / rows;

    // Current collectors (Cu foil left, Al foil right)
    ctx.fillStyle = '#d97706';
    ctx.fillRect(cellX + 4, cellY + 12, 8, cellH - 24);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cellX + cellW - 12, cellY + 12, 8, cellH - 24);

    for (let r = 0; r < rows; r++) {
      const ly = cellY + 24 + r * rowGap;
      // Graphite sheet
      drawRoundedRect(ctx, leftX, ly, layerW, 9, 4);
      ctx.fillStyle = '#334155';
      ctx.fill();

      // Metal oxide sheet (LiCoO2 or LiFePO4)
      drawRoundedRect(ctx, rightX, ly, layerW, 9, 4);
      ctx.fillStyle = m.cathode.id === 'LFP' ? '#0f766e' : '#6d28d9';
      ctx.fill();
    }

    // Center polymer separator
    const sepW = 16;
    drawRoundedRect(ctx, w / 2 - sepW / 2, cellY + 10, sepW, cellH - 20, 4);
    ctx.fillStyle = isLight ? 'rgba(251,191,36,0.35)' : 'rgba(251,191,36,0.22)';
    ctx.fill();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);

    // Intercalated Li+ ions distributed according to SOC!
    const totalIons = 8;
    const ionsInGraphite = Math.round((m.soc / 100) * totalIons);
    for (let k = 0; k < totalIons; k++) {
      const rowIdx = k % (rows - 1);
      const slot = Math.floor(k / (rows - 1));
      const yPos = cellY + 24 + rowIdx * rowGap + rowGap * 0.58;
      if (k < ionsInGraphite) {
        drawIonBadge(ctx, leftX + 26 + slot * (layerW * 0.45), yPos, 'Li⁺', '#38bdf8', '#0f172a', 9);
      } else {
        drawIonBadge(ctx, rightX + 26 + slot * (layerW * 0.45), yPos, 'Li⁺', '#38bdf8', '#0f172a', 9);
      }
    }

    // Moving Li+ ions crossing separator when discharging/charging
    if (m.liIonDirection !== 0) {
      for (let k = 0; k < 3; k++) {
        const t = (state.phase * 0.55 + k / 3) % 1;
        const startIx = m.liIonDirection > 0 ? leftX + layerW - 6 : rightX + 6;
        const endIx = m.liIonDirection > 0 ? rightX + 6 : leftX + layerW - 6;
        const ix = startIx + (endIx - startIx) * t;
        const iy = cellY + 52 + k * 48;
        drawIonBadge(ctx, ix, iy, 'Li⁺', '#22d3ee', '#0f172a', 10.5);
      }
    }

    // Labels
    ctx.fillStyle = textMain;
    ctx.font = '700 12px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Cực âm (−): Graphite (LiC₆)', leftX + layerW / 2, cellY + cellH + 22);
    ctx.fillText(`Cực dương (+): ${m.cathode.id === 'LFP' ? 'LiFePO₄' : 'LiCoO₂'}`, rightX + layerW / 2, cellY + cellH + 22);
    ctx.fillStyle = textMuted;
    ctx.font = '600 11px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText('Màng ngăn polymer xốp (chỉ cho ion Li⁺ xuyên qua, chặn e⁻)', w / 2, cellY + cellH + 40);
    ctx.restore();

    // External wire + Load / Charger
    const topY = Math.max(78, cellY - 96);
    const lCx = cellX + 8;
    const rCx = cellX + cellW - 8;
    const loopPts = [[lCx, cellY + 12], [lCx, topY], [rCx, topY], [rCx, cellY + 12]];

    ctx.save();
    ctx.strokeStyle = isLight ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(loopPts[0][0], loopPts[0][1]);
    ctx.lineTo(loopPts[1][0], loopPts[1][1]);
    ctx.lineTo(loopPts[2][0], loopPts[2][1]);
    ctx.lineTo(loopPts[3][0], loopPts[3][1]);
    ctx.stroke();
    ctx.restore();

    if (m.electronDirection !== 0) {
      for (let i = 0; i < 8; i++) {
        const [ex, ey] = samplePolyline(loopPts, i / 8 + state.phase * 0.28 * m.electronDirection);
        if (Math.abs(ex - w / 2) < 60 && Math.abs(ey - topY) < 32) continue;
        drawElectronDot(ctx, ex, ey, 6);
      }
    }

    const boxLabel = m.mode === 'charge' ? 'BỘ SẠC LI-ION' : m.mode === 'discharge' ? 'THIẾT BỊ / XE ĐIỆN' : 'ĐIỆN ÁP PIN';
    drawVoltmeter(ctx, w / 2, topY, m.cellVoltage, boxLabel, isLight, m.mode === 'charge' ? '#3b82f6' : '#10b981');
  }

  function drawFuelCellScene(w, h, isLight) {
    const m = model;
    const textMain = isLight ? '#0f172a' : '#f1f5f9';
    const textMuted = isLight ? '#475569' : '#94a3b8';

    const coreW = Math.min(260, w * 0.44);
    const coreH = Math.min(200, h * 0.46);
    const coreX = w / 2 - coreW / 2;
    const coreY = h * 0.44;
    const elecW = 28;
    const memW = 44;

    ctx.save();
    // Left gas chamber (H2)
    drawRoundedRect(ctx, coreX - 58, coreY + 12, 58, coreH - 24, 10);
    ctx.fillStyle = 'rgba(56,189,248,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Right gas chamber (O2)
    drawRoundedRect(ctx, coreX + coreW, coreY + 12, 58, coreH - 24, 10);
    ctx.fillStyle = 'rgba(248,113,113,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Porous Pt-catalyzed Anode (left) & Cathode (right)
    const anodeX = coreX + 16;
    const cathodeX = coreX + coreW - 16 - elecW;
    drawRoundedRect(ctx, anodeX, coreY, elecW, coreH, 6);
    ctx.fillStyle = '#475569';
    ctx.fill();
    drawRoundedRect(ctx, cathodeX, coreY, elecW, coreH, 6);
    ctx.fillStyle = '#475569';
    ctx.fill();

    // Central Membrane (PEM acid or KOH alkaline)
    drawRoundedRect(ctx, w / 2 - memW / 2, coreY + 6, memW, coreH - 12, 8);
    ctx.fillStyle = m.medium === 'acid' ? 'rgba(16,185,129,0.28)' : 'rgba(168,85,247,0.28)';
    ctx.fill();
    ctx.strokeStyle = m.medium === 'acid' ? '#10b981' : '#a855f7';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Animated H2 inlet bubbles (left) & O2 inlet bubbles (right)
    if (m.fuelFlow > 0) {
      const spd = 0.25 + (m.fuelFlow / 100) * 0.55;
      for (let k = 0; k < 3; k++) {
        const p = (state.phase * spd + k / 3) % 1;
        drawIonBadge(ctx, coreX - 46 + p * 34, coreY + 46 + k * 48, 'H₂', '#7dd3fc', '#0f172a', 10);
        drawIonBadge(ctx, coreX + coreW + 46 - p * 34, coreY + 46 + k * 48, 'O₂', '#fca5a5', '#0f172a', 10);
      }
    }

    // Animated H+ or OH- ion transport across membrane
    if (m.ionDirection !== 0) {
      const spd = 0.35 + (m.fuelFlow / 100) * 0.6;
      for (let k = 0; k < 3; k++) {
        const p = (state.phase * spd + k / 3) % 1;
        const startX = m.ionDirection > 0 ? anodeX + elecW : cathodeX;
        const endX = m.ionDirection > 0 ? cathodeX : anodeX + elecW;
        const ix = startX + (endX - startX) * p;
        drawIonBadge(
          ctx,
          ix,
          coreY + 48 + k * 50,
          m.ionCarrier,
          m.medium === 'acid' ? '#6ee7b7' : '#d8b4fe',
          '#0f172a',
          10.5
        );
      }

      // Pure H2O droplets exiting
      const waterSideX = m.medium === 'acid' ? coreX + coreW + 30 : coreX - 30;
      for (let k = 0; k < 2; k++) {
        const drop = ((state.phase * 0.6 + k * 0.5) % 1) * 32;
        drawIonBadge(ctx, waterSideX, coreY + coreH - 22 + drop, 'H₂O', '#38bdf8', '#ffffff', 10.5);
      }
    }

    // Labels
    ctx.fillStyle = textMain;
    ctx.font = '700 11.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Khí H₂ vào', coreX - 30, coreY - 2);
    ctx.fillText('Khí O₂ vào', coreX + coreW + 30, coreY - 2);
    ctx.fillText('Anode (−)', anodeX + elecW / 2, coreY + coreH + 22);
    ctx.fillText('Cathode (+)', cathodeX + elecW / 2, coreY + coreH + 22);
    ctx.fillStyle = textMuted;
    ctx.font = '600 11px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(
      m.medium === 'acid'
        ? 'Màng PEM dẫn proton H⁺ · Thải ra nước tinh khiết H₂O'
        : 'Chất điện li KOH dẫn ion OH⁻ · Thải ra nước tinh khiết H₂O',
      w / 2,
      coreY + coreH + 40
    );
    ctx.restore();

    // External circuit
    const topY = Math.max(76, coreY - 94);
    const lCx = anodeX + elecW / 2;
    const rCx = cathodeX + elecW / 2;
    const loopPts = [[lCx, coreY], [lCx, topY], [rCx, topY], [rCx, coreY]];

    ctx.save();
    ctx.strokeStyle = isLight ? '#334155' : '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(loopPts[0][0], loopPts[0][1]);
    ctx.lineTo(loopPts[1][0], loopPts[1][1]);
    ctx.lineTo(loopPts[2][0], loopPts[2][1]);
    ctx.lineTo(loopPts[3][0], loopPts[3][1]);
    ctx.stroke();
    ctx.restore();

    if (m.electronDirection > 0) {
      const eSpeed = 0.14 + (m.fuelFlow / 100) * 0.24;
      for (let i = 0; i < 8; i++) {
        const [ex, ey] = samplePolyline(loopPts, i / 8 + state.phase * eSpeed);
        if (Math.abs(ex - w / 2) < 60 && Math.abs(ey - topY) < 32) continue;
        drawElectronDot(ctx, ex, ey, 6);
      }
    }

    drawVoltmeter(ctx, w / 2, topY, m.cellVoltage, m.electronDirection ? `TẢI · ${m.powerW} W` : 'VÔN KẾ (E°)', isLight, m.electronDirection ? '#10b981' : '#94a3b8');
  }

  function renderFrame() {
    const activeTheme = document.documentElement.getAttribute('data-theme');
    const isLight = activeTheme === 'light' || activeTheme === 'clay';
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.fillStyle = isLight ? '#f8fafc' : '#09111f';
    ctx.fillRect(0, 0, cssW, cssH);

    if (cellKind === 'galvani') drawGalvaniScene(cssW, cssH, isLight);
    else if (cellKind === 'lemon') drawLemonScene(cssW, cssH, isLight);
    else if (cellKind === 'lead-acid') drawLeadAcidScene(cssW, cssH, isLight);
    else if (cellKind === 'li-ion') drawLithiumIonScene(cssW, cssH, isLight);
    else drawFuelCellScene(cssW, cssH, isLight);
  }

  let alive = true;
  let rafId = 0;
  let lastMs = performance.now();
  let lastSocSyncMs = 0;

  function loop(nowMs) {
    if (!alive) return;
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
    lastMs = nowMs;

    if (state.playing) {
      state.phase = (state.phase + dt) % 1000;
      if (cellKind === 'galvani' && model?.electronDirection !== 0) {
        state.wearProgress = Math.min(1, state.wearProgress + dt * 0.06);
      }
      if ((cellKind === 'lead-acid' || cellKind === 'li-ion') && state.mode !== 'idle') {
        const rate = state.mode === 'discharge' ? -3.2 : 3.6;
        const nextSoc = Math.max(0, Math.min(100, state.soc + rate * dt));
        if (Math.abs(nextSoc - state.soc) > 0.001) {
          state.soc = nextSoc;
          if (nowMs - lastSocSyncMs >= 260) {
            lastSocSyncMs = nowMs;
            controlsSyncers.forEach((fn) => fn());
            recomputeAndPaintPanel();
          }
        }
      }
    }

    renderFrame();
    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  function applyStepPreset(patch = {}) {
    Object.assign(state, patch);
    if (patch.resetWear) state.wearProgress = 0;
    state.playing = true;
    btnPlay.textContent = 'Tạm dừng';
    controlsSyncers.forEach((fn) => fn());
    recomputeAndPaintPanel();
    stageShell.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function cleanup() {
    alive = false;
    cancelAnimationFrame(rafId);
    ro.disconnect();
  }

  return { cleanup, applyStepPreset };
}

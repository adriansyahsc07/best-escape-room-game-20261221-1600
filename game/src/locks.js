// locks.js — the three locks: brass padlock, 4-digit keypad, rotating dial ring.

import { rr, PALETTE } from './room-scene.js';

export const KEYPAD_CODE = '0417';
export const DIAL_SYMBOLS = ['wave', 'gull', 'anchor', 'star'];
export const DIAL_ORDER = ['wave', 'gull', 'anchor'];

export function drawPadlock(ctx, cx, cy, scale = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.strokeStyle = '#8fa6ad'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, -12, 17, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = PALETTE.brass; rr(ctx, -24, -12, 48, 40, 7); ctx.fill();
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#3d2c08'; ctx.beginPath(); ctx.arc(0, 6, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-3, 6, 6, 12);
  ctx.restore();
}

export function drawSymbol(ctx, symbol, cx, cy, size, color) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const s = size / 2;
  if (symbol === 'wave') {
    ctx.beginPath();
    ctx.moveTo(-s, 2);
    ctx.bezierCurveTo(-s / 2, -s, -s / 4, s * 0.6, 0, 0);
    ctx.bezierCurveTo(s / 4, -s * 0.6, s / 2, s * 0.8, s, -2);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s, s * 0.55); ctx.bezierCurveTo(-s / 3, s * 0.1, s / 3, s, s, s * 0.4); ctx.stroke();
  } else if (symbol === 'gull') {
    ctx.beginPath();
    ctx.moveTo(-s, 0); ctx.quadraticCurveTo(-s / 2, -s * 0.9, 0, -s * 0.1);
    ctx.quadraticCurveTo(s / 2, -s * 0.9, s, 0);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.55, -s * 0.25, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (symbol === 'anchor') {
    ctx.beginPath(); ctx.arc(0, -s * 0.62, s * 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.32); ctx.lineTo(0, s * 0.72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.55, -s * 0.05); ctx.lineTo(s * 0.55, -s * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.72, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.72, s * 0.3); ctx.lineTo(-s * 0.5, s * 0.55); ctx.lineTo(-s * 0.9, s * 0.55); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s * 0.72, s * 0.3); ctx.lineTo(s * 0.5, s * 0.55); ctx.lineTo(s * 0.9, s * 0.55); ctx.closePath(); ctx.fill();
  } else { // star
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? s : s * 0.45;
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// --- keypad logic ---
export function pressKeypadDigit(state, digit) {
  if (state.doorUnlocked) return 'already';
  if (state.keypadEntry.length >= 4) state.keypadEntry = '';
  state.keypadEntry += digit;
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) { state.doorUnlocked = true; return 'unlocked'; }
    return 'wrong';
  }
  return 'typing';
}

export function keypadPanelRect() { return { x: 640, y: 108, w: 360, h: 448 }; }

export function keypadButtons() {
  const p = keypadPanelRect(); const btns = [];
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  for (let i = 0; i < 12; i++) {
    const col = i % 3, row = Math.floor(i / 3);
    btns.push({ label: digits[i], x: p.x + 38 + col * 100, y: p.y + 168 + row * 66, w: 86, h: 54 });
  }
  return btns;
}

export function drawKeypadPanel(ctx, state, shakeX = 0) {
  const p = keypadPanelRect();
  ctx.save(); ctx.translate(shakeX, 0);
  ctx.fillStyle = '#10262d'; rr(ctx, p.x, p.y, p.w, p.h, 16); ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText('IRON DOOR KEYPAD', p.x + p.w / 2, p.y + 36);
  ctx.fillStyle = '#bfe6e2'; ctx.font = 'bold 19px Arial, sans-serif';
  ctx.fillText('4 digits — the tide chart knows', p.x + p.w / 2, p.y + 68);
  ctx.fillStyle = '#07161a'; rr(ctx, p.x + 38, p.y + 88, p.w - 76, 62, 10); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = state.doorUnlocked ? '#7dffb0' : '#ffffff'; ctx.font = 'bold 48px monospace';
  const shown = state.doorUnlocked ? 'OPEN' : (state.keypadEntry + '····').slice(0, 4).split('').join(' ');
  ctx.fillText(shown, p.x + p.w / 2, p.y + 120);
  for (const b of keypadButtons()) {
    ctx.fillStyle = b.label === 'C' || b.label === '⌫' ? '#5a2e1e' : '#1d404a';
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
  ctx.fillStyle = '#8fd0cc'; ctx.font = 'bold 17px Arial, sans-serif';
  ctx.fillText('click digits or type 0–9 · Esc closes', p.x + p.w / 2, p.y + p.h - 16);
  ctx.restore();
}

// --- dial ring logic ---
export function rotateDialRing(state, ringIndex) {
  const cur = DIAL_SYMBOLS.indexOf(state.dial[ringIndex]);
  state.dial[ringIndex] = DIAL_SYMBOLS[(cur + 1) % DIAL_SYMBOLS.length];
  return isDialSolved(state);
}

export function isDialSolved(state) {
  return state.dial[0] === DIAL_ORDER[0] && state.dial[1] === DIAL_ORDER[1] && state.dial[2] === DIAL_ORDER[2];
}

export function dialPanelRect() { return { x: 250, y: 96, w: 780, h: 460 }; }

export function dialRingCenters() {
  const p = dialPanelRect();
  return [0, 1, 2].map((i) => ({ cx: p.x + 150 + i * 240, cy: p.y + 230, r: 88 }));
}

export function drawDialPanel(ctx, state) {
  const p = dialPanelRect();
  ctx.fillStyle = '#10262d'; rr(ctx, p.x, p.y, p.w, p.h, 16); ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 32px Arial, sans-serif';
  ctx.fillText('VAULT HATCH — DIAL RING', p.x + p.w / 2, p.y + 38);
  ctx.fillStyle = '#bfe6e2'; ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillText('Click a ring to turn it. The logbook holds the order.', p.x + p.w / 2, p.y + 72);
  const centers = dialRingCenters();
  centers.forEach((c, i) => {
    const correct = state.dial[i] === DIAL_ORDER[i];
    ctx.strokeStyle = correct ? '#7dffb0' : PALETTE.brass; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(c.cx, c.cy, c.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#07161a'; ctx.beginPath(); ctx.arc(c.cx, c.cy, c.r - 10, 0, Math.PI * 2); ctx.fill();
    drawSymbol(ctx, state.dial[i], c.cx, c.cy - 8, 84, '#ffe9a8');
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText(state.dial[i].toUpperCase(), c.cx, c.cy + 58);
    ctx.fillStyle = '#8fd0cc'; ctx.font = 'bold 17px Arial, sans-serif';
    ctx.fillText(`RING ${i + 1} — click to turn`, c.cx, c.cy + c.r + 24);
  });
  ctx.fillStyle = isDialSolved(state) ? '#7dffb0' : '#ffb84d'; ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText(isDialSolved(state) ? '✓ WAVE — GULL — ANCHOR: the hatch opens!' : 'Align all three rings to open the hatch', p.x + p.w / 2, p.y + p.h - 24);
}

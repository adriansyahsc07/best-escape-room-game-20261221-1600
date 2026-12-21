// room-scene.js — draws the one-room lighthouse vault: stone walls, porthole tide,
// lamp glow, sea chest, iron door, sluice wheel, vault hatch, floorboard, shelf.

export const VIEW = { w: 1280, h: 720 };

export const LAYOUT = {
  banner: { x: 0, y: 0, w: 1280, h: 58 },
  tideChart: { x: 24, y: 72, w: 236, h: 168 },
  wallNote: { x: 24, y: 288, w: 236, h: 78 },
  porthole: { cx: 372, cy: 196, r: 92 },
  shelf: { x: 492, y: 252, w: 150, h: 84 },
  lamp: { cx: 664, cy: 128 },
  hatch: { x: 736, y: 96, w: 300, h: 246 },
  door: { x: 1064, y: 84, w: 196, h: 402 },
  sluice: { x: 486, y: 360, w: 150, h: 150 },
  chest: { x: 668, y: 384, w: 300, h: 128 },
  floorboard: { x: 40, y: 462, w: 330, h: 96 },
  messageBar: { x: 0, y: 566, w: 1280, h: 44 },
  inventory: { x: 0, y: 610, w: 1280, h: 110 },
};

export const PALETTE = {
  deepTeal: '#0b2e35', stone: '#42565a', stoneDark: '#2c3d40', stoneLine: '#1c2b2e',
  brass: '#d9a92c', brassBright: '#f2c94c', amber: '#ffb84d', paper: '#eadfc2',
  ink: '#18282b', water: 'rgba(46,160,168,0.5)', dawn: '#ffd98a', iron: '#31424a',
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function labelPill(ctx, x, y, text, opts = {}) {
  ctx.font = `bold ${opts.size || 19}px Arial, sans-serif`;
  const w = ctx.measureText(text).width + 22;
  const h = (opts.size || 19) + 14;
  ctx.fillStyle = opts.bg || 'rgba(6,25,29,0.88)';
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = opts.border || PALETTE.brass; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = opts.fg || '#ffe9a8';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 11, y + h / 2 + 1);
  return { w, h };
}

export function drawBanner(ctx, state) {
  const b = LAYOUT.banner;
  ctx.fillStyle = '#07222a'; ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, b.h); ctx.lineTo(b.w, b.h); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('THE TIDE VAULT', 22, 30);
  ctx.fillStyle = '#bfe6e2'; ctx.font = 'bold 21px Arial, sans-serif';
  ctx.fillText('3 locks · 1 room · 6 clues · tide rising', 330, 31);
  // timer + tide gauge (unease)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText(state.timerText, 1050, 30);
  ctx.fillStyle = '#8fd0cc'; ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('TIME', 1050, 12);
  const gx = 1072, gy = 14, gw = 186, gh = 30;
  ctx.fillStyle = '#0e3540'; rr(ctx, gx, gy, gw, gh, 6); ctx.fill();
  ctx.fillStyle = state.tidePct > 75 ? '#ff7a5c' : '#35b6b2';
  rr(ctx, gx + 3, gy + 3, (gw - 6) * Math.min(1, state.tidePct / 100), gh - 6, 4); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`TIDE ${Math.round(state.tidePct)}%`, gx + gw / 2, gy + gh / 2 + 1);
}

function drawStoneWall(ctx) {
  ctx.fillStyle = PALETTE.stone; ctx.fillRect(0, 58, 1280, 508);
  ctx.strokeStyle = PALETTE.stoneLine; ctx.lineWidth = 2;
  for (let y = 58; y < 566; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  for (let row = 0; row < 12; row++) {
    const off = row % 2 ? 60 : 0;
    for (let x = off; x < 1280; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, 58 + row * 46); ctx.lineTo(x, 58 + row * 46 + 46); ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(10,40,46,0.35)'; ctx.fillRect(0, 500, 1280, 66);
}

export function drawPorthole(ctx, state, t) {
  const { cx, cy, r } = LAYOUT.porthole;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, state.escaped ? '#ffe3a1' : '#7fb8bd'); sky.addColorStop(1, '#1d5a66');
  ctx.fillStyle = sky; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const seaY = cy + r - (r * 2) * (0.25 + state.tidePct / 100 * 0.55);
  ctx.fillStyle = 'rgba(18,90,104,0.92)';
  ctx.beginPath(); ctx.moveTo(cx - r, cy + r);
  for (let x = -r; x <= r; x += 8) ctx.lineTo(cx + x, seaY + Math.sin(x / 22 + t * 2.2) * 7);
  ctx.lineTo(cx + r, cy + r); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = -r; x <= r; x += 8) { const y = seaY + Math.sin(x / 22 + t * 2.2) * 7; x === -r ? ctx.moveTo(cx + x, y) : ctx.lineTo(cx + x, y); }
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), 5, 0, Math.PI * 2); ctx.fill();
  }
  labelPill(ctx, cx - 92, cy + r + 18, 'PORTHOLE — rising tide', { size: 16 });
}

export function drawLampGlow(ctx, t) {
  const { cx, cy } = LAYOUT.lamp;
  const flick = 0.92 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 13.7) * 0.03;
  const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 340 * flick);
  g.addColorStop(0, 'rgba(255,184,77,0.5)'); g.addColorStop(0.35, 'rgba(255,184,77,0.18)'); g.addColorStop(1, 'rgba(255,184,77,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - 360, 0, 720, 520);
  ctx.strokeStyle = '#5a4310'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, 58); ctx.lineTo(cx, cy - 26); ctx.stroke();
  ctx.fillStyle = '#2c3d40'; rr(ctx, cx - 26, cy - 28, 52, 14, 4); ctx.fill();
  ctx.fillStyle = PALETTE.amber; ctx.beginPath(); ctx.arc(cx, cy + 4, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(cx, cy + 2, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; rr(ctx, cx - 22, cy - 16, 44, 44, 8); ctx.stroke();
}

export function drawTideChartPaper(ctx) {
  const c = LAYOUT.tideChart;
  ctx.fillStyle = PALETTE.paper; rr(ctx, c.x, c.y, c.w, c.h, 6); ctx.fill();
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(c.x + c.w / 2, c.y + 10, 7, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink; ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('TIDE CHART', c.x + c.w / 2, c.y + 32);
  ctx.font = 'bold 19px Arial, sans-serif'; ctx.fillStyle = '#7a3b12';
  ctx.fillText('HIGH TIDE', c.x + c.w / 2, c.y + 62);
  ctx.font = 'bold 56px Arial, sans-serif'; ctx.fillStyle = '#b02a1e';
  ctx.fillText('04:17', c.x + c.w / 2, c.y + 104);
  ctx.font = 'bold 17px Arial, sans-serif'; ctx.fillStyle = '#4a5a5e';
  ctx.fillText('low 10:02 · high 16:44', c.x + c.w / 2, c.y + 144);
  labelPill(ctx, c.x, c.y + c.h + 6, 'CLUE IN PLAIN SIGHT', { size: 16 });
}

export function drawWallNote(ctx) {
  const n = LAYOUT.wallNote;
  ctx.fillStyle = '#d9cba6'; rr(ctx, n.x, n.y, n.w, n.h, 6); ctx.fill();
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3d2c10'; ctx.font = 'italic bold 24px Georgia, serif';
  ctx.fillText('“the floor', n.x + n.w / 2, n.y + 26);
  ctx.fillText('remembers” ↙', n.x + n.w / 2, n.y + 56);
}

export function drawShelfOilCan(ctx, state) {
  const s = LAYOUT.shelf;
  ctx.fillStyle = '#5a4310'; ctx.fillRect(s.x - 8, s.y + 58, s.w + 16, 12);
  ctx.fillRect(s.x + 8, s.y + 70, 10, 16); ctx.fillRect(s.x + s.w - 18, s.y + 70, 10, 16);
  if (!state.inventory.includes('oil')) {
    const ox = s.x + 46, oy = s.y + 8;
    ctx.fillStyle = '#b02a1e'; rr(ctx, ox, oy + 14, 44, 36, 6); ctx.fill();
    ctx.fillStyle = '#7d1d14'; ctx.fillRect(ox + 16, oy, 12, 16);
    ctx.strokeStyle = '#7d1d14'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(ox + 28, oy + 6); ctx.lineTo(ox + 52, oy - 4); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('OIL', ox + 22, oy + 32);
  }
  labelPill(ctx, s.x - 4, s.y + 88, state.inventory.includes('oil') ? 'SHELF — oil taken' : 'OIL CAN — take it', { size: 17 });
}

export function drawSluiceWheel(ctx, state, t) {
  const s = LAYOUT.sluice; const cx = s.x + s.w / 2, cy = s.y + s.h / 2;
  ctx.fillStyle = PALETTE.iron; rr(ctx, s.x + 18, s.y + 18, s.w - 36, s.h - 20, 10); ctx.fill();
  ctx.strokeStyle = PALETTE.stoneLine; ctx.lineWidth = 3; ctx.stroke();
  const spin = state.sluiceDrained ? 0.9 : 0;
  ctx.strokeStyle = state.sluiceDrained ? PALETTE.brassBright : '#7d929a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 8;
  for (let i = 0; i < 4; i++) {
    const a = spin + (i * Math.PI) / 2 + 0.4;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 46, cy + Math.sin(a) * 46); ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
  if (state.inventory.includes('crank') || state.sluiceDrained) {
    ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(cx + 10, cy - 6); ctx.lineTo(cx + 42, cy - 34); ctx.stroke();
    ctx.fillStyle = '#8a5a1e'; ctx.beginPath(); ctx.arc(cx + 46, cy - 38, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = state.sluiceDrained ? '#7dffb0' : '#ffb84d'; ctx.font = 'bold 16px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.sluiceDrained ? 'drained ✓' : 'needs a crank', cx, s.y + s.h - 6);
  labelPill(ctx, s.x - 16, s.y + s.h + 6, 'SLUICE WHEEL', { size: 17 });
}

export function drawVaultHatch(ctx, state, t, drawSymbol) {
  const h = LAYOUT.hatch;
  ctx.fillStyle = '#22333a'; rr(ctx, h.x, h.y, h.w, h.h, 14); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText('VAULT HATCH', h.x + h.w / 2, h.y + 26);
  if (state.escaped || state.dialSolved) {
    const g = ctx.createLinearGradient(0, h.y + 44, 0, h.y + h.h);
    g.addColorStop(0, '#fff0b8'); g.addColorStop(1, '#ffb84d');
    ctx.fillStyle = g; rr(ctx, h.x + 26, h.y + 48, h.w - 52, h.h - 74, 10); ctx.fill();
    // aligned dial chips stay visible as proof the ring was solved
    ['wave', 'gull', 'anchor'].forEach((sym, i) => {
      const sx = h.x + 64 + i * 52, sy = h.y + 70;
      ctx.fillStyle = '#fff6da'; ctx.beginPath(); ctx.arc(sx, sy, 21, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3d7a1e'; ctx.lineWidth = 3; ctx.stroke();
      drawSymbol(ctx, sym, sx, sy, 26, '#7a3b12');
    });
    ctx.fillStyle = '#3d7a1e'; ctx.font = 'bold 16px Arial, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('aligned ✓', h.x + 196, h.y + 70);
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(h.x + 110, h.y + 100); ctx.lineTo(h.x + 110, h.y + h.h - 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(h.x + 190, h.y + 100); ctx.lineTo(h.x + 190, h.y + h.h - 34); ctx.stroke();
    ctx.lineWidth = 6;
    for (let y = h.y + 124; y < h.y + h.h - 40; y += 30) { ctx.beginPath(); ctx.moveTo(h.x + 110, y); ctx.lineTo(h.x + 190, y); ctx.stroke(); }
    ctx.fillStyle = '#5a3a08'; ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText('DAWN — LADDER UP', h.x + h.w / 2, h.y + h.h - 16);
  } else {
    const cx = h.x + h.w / 2, cy = h.y + 140;
    ctx.strokeStyle = '#8fa6ad'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2); ctx.stroke();
    const names = ['wave', 'gull', 'anchor'];
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
      const sx = cx + Math.cos(a) * 52, sy = cy + Math.sin(a) * 52;
      ctx.fillStyle = '#16262b'; ctx.beginPath(); ctx.arc(sx, sy, 25, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3; ctx.stroke();
      drawSymbol(ctx, state.dial[i], sx, sy, 30, '#ffe9a8');
    }
    ctx.fillStyle = '#bfe6e2'; ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText(state.sluiceDrained ? (state.dialOiled ? 'dial ring — click to turn' : 'dial ring — rusted stiff') : 'dial ring — under water', cx, h.y + h.h - 18);
    if (!state.sluiceDrained) {
      ctx.fillStyle = 'rgba(46,160,168,0.55)'; rr(ctx, h.x + 10, h.y + 46, h.w - 20, h.h - 56, 10); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (let i = 0; i < 7; i++) {
        const bx = h.x + 40 + i * 38, by = h.y + 80 + ((Math.sin(t * 1.7 + i * 2.1) + 1) / 2) * 120;
        ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px Arial, sans-serif';
      ctx.fillText('SUBMERGED', cx, cy + 4);
    }
  }
  labelPill(ctx, h.x + 8, h.y + h.h + 8, 'VAULT HATCH — dial ring', { size: 17 });
}

export function drawSeaChest(ctx, state, drawPadlock) {
  const c = LAYOUT.chest;
  ctx.fillStyle = '#6b4a1e'; rr(ctx, c.x, c.y + 40, c.w, c.h - 40, 10); ctx.fill();
  ctx.strokeStyle = '#3d2a0c'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
  for (let x = c.x + 50; x < c.x + c.w; x += 50) { ctx.beginPath(); ctx.moveTo(x, c.y + 44); ctx.lineTo(x, c.y + c.h - 4); ctx.stroke(); }
  if (state.chestOpen) {
    ctx.fillStyle = '#7d5a24'; rr(ctx, c.x - 6, c.y - 6, c.w + 12, 44, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2c1e08'; rr(ctx, c.x + 16, c.y + 34, c.w - 32, 40, 8); ctx.fill();
    ctx.fillStyle = PALETTE.paper; rr(ctx, c.x + 70, c.y + 40, 64, 30, 4); ctx.fill();
    ctx.fillStyle = PALETTE.brassBright; ctx.beginPath(); ctx.arc(c.x + 190, c.y + 54, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 18px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('OPEN — logbook + crank taken', c.x + c.w / 2, c.y + 102);
  } else {
    ctx.fillStyle = '#7d5a24'; rr(ctx, c.x - 6, c.y + 22, c.w + 12, 40, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.brass; ctx.fillRect(c.x + c.w / 2 - 10, c.y + 30, 20, 62);
    drawPadlock(ctx, c.x + c.w / 2, c.y + 104, 1);
  }
  labelPill(ctx, c.x + 6, c.y + c.h + 8, state.chestOpen ? 'SEA CHEST — open ✓' : 'SEA CHEST — padlocked 🔒', { size: 18 });
}

export function drawIronDoor(ctx, state) {
  const d = LAYOUT.door;
  ctx.fillStyle = state.doorUnlocked ? '#1a2e33' : PALETTE.iron;
  rr(ctx, d.x, d.y, d.w, d.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (state.doorUnlocked) {
    const g = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
    g.addColorStop(0, '#fff0b8'); g.addColorStop(1, '#e8a04c');
    ctx.fillStyle = g; rr(ctx, d.x + 16, d.y + 16, d.w - 32, d.h - 32, 10); ctx.fill();
    ctx.fillStyle = '#5a3a08'; ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('DOOR', d.x + d.w / 2, d.y + 150);
    ctx.fillText('OPEN', d.x + d.w / 2, d.y + 186);
    ctx.font = 'bold 19px Arial, sans-serif';
    ctx.fillText('dawn light →', d.x + d.w / 2, d.y + 230);
  } else {
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText('IRON DOOR', d.x + d.w / 2, d.y + 34);
    ctx.fillStyle = '#16262b'; rr(ctx, d.x + 34, d.y + 62, d.w - 68, 54, 8); ctx.fill();
    ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#7dffb0'; ctx.font = 'bold 30px monospace';
    const shown = (state.keypadEntry + '••••').slice(0, 4);
    ctx.fillText(shown.split('').join(' '), d.x + d.w / 2, d.y + 90);
    ctx.fillStyle = '#0e2a30';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      rr(ctx, d.x + 44 + c * 38, d.y + 134 + r * 42, 30, 32, 6); ctx.fill();
      ctx.strokeStyle = '#5b7a82'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px Arial, sans-serif';
    ctx.fillText('KEYPAD', d.x + d.w / 2, d.y + 316);
    ctx.fillStyle = '#ffb84d'; ctx.beginPath(); ctx.arc(d.x + d.w - 30, d.y + 250, 9, 0, Math.PI * 2); ctx.fill();
  }
  labelPill(ctx, d.x - 8, d.y + d.h + 8, state.doorUnlocked ? 'IRON DOOR — open ✓' : 'IRON DOOR — keypad', { size: 17 });
}

export function drawFloorboard(ctx, state) {
  const f = LAYOUT.floorboard;
  ctx.fillStyle = '#4a3a1c'; ctx.fillRect(f.x - 6, f.y - 4, f.w + 12, f.h + 10);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#6b5226' : '#7d6230';
    ctx.fillRect(f.x + i * 82, f.y, 78, f.h - 10);
    ctx.strokeStyle = '#33270e'; ctx.lineWidth = 3; ctx.strokeRect(f.x + i * 82, f.y, 78, f.h - 10);
  }
  if (state.floorboardOpen) {
    ctx.fillStyle = '#120c04'; ctx.fillRect(f.x + 86, f.y + 12, 70, f.h - 34);
    ctx.fillStyle = '#5a4310'; ctx.fillRect(f.x + 70, f.y - 16, 78, 20);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 16px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.inventory.includes('key') ? 'key taken ✓' : 'a brass key!', f.x + 121, f.y + 48);
  } else {
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(f.x + 30, f.y + 24); ctx.lineTo(f.x + 96, f.y + 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(f.x + 96, f.y + 52); ctx.lineTo(f.x + 76, f.y + 52); ctx.moveTo(f.x + 96, f.y + 52); ctx.lineTo(f.x + 96, f.y + 34); ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 16px Arial, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('scratched arrow', f.x + 108, f.y + 30);
  }
  labelPill(ctx, f.x, f.y - 38, state.floorboardOpen ? 'FLOORBOARD — opened ✓' : 'LOOSE FLOORBOARD — lift it', { size: 18 });
}

export function drawFloorWater(ctx, state, t) {
  const targetY = state.sluiceDrained ? 556 : 516;
  const y = state.waterY !== undefined ? state.waterY : targetY;
  ctx.fillStyle = PALETTE.water; ctx.fillRect(0, y, 1280, 566 - y);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 16) { const wy = y + Math.sin(x / 30 + t * 2.6) * 3; x === 0 ? ctx.moveTo(x, wy) : ctx.lineTo(x, wy); }
  ctx.stroke();
}

export function drawMessageBar(ctx, state) {
  const m = LAYOUT.messageBar;
  ctx.fillStyle = '#07222a'; ctx.fillRect(m.x, m.y, m.w, m.h);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, m.y); ctx.lineTo(m.w, m.y); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px Arial, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 22, m.y + m.h / 2 + 1);
}

export function drawRoom(ctx, state, t, helpers) {
  drawStoneWall(ctx);
  drawLampGlow(ctx, t);
  drawTideChartPaper(ctx);
  drawWallNote(ctx);
  drawPorthole(ctx, state, t);
  drawShelfOilCan(ctx, state);
  drawVaultHatch(ctx, state, t, helpers.drawSymbol);
  drawIronDoor(ctx, state);
  drawFloorWater(ctx, state, t);
  drawSluiceWheel(ctx, state, t);
  drawSeaChest(ctx, state, helpers.drawPadlock);
  drawFloorboard(ctx, state);
  if (state.escaped) drawEscapeBanner(ctx, state);
}

export function drawEscapeBanner(ctx, state) {
  ctx.fillStyle = 'rgba(7,34,42,0.92)'; rr(ctx, 290, 236, 700, 150, 18); ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('ESCAPED!', 640, 288);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText(`Out of the Tide Vault in ${state.timerText} — 3 locks beaten`, 640, 344);
}

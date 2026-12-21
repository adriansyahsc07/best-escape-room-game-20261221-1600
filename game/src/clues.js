// clues.js — the clues hidden in plain sight: tide chart, keeper's logbook, wall note.

import { rr, PALETTE } from './room-scene.js';
import { drawSymbol } from './locks.js';

export const TIDE_CHART = {
  highTide: '04:17',
  rows: [
    ['HIGH TIDE', '04:17', true],
    ['LOW TIDE', '10:02', false],
    ['HIGH TIDE', '16:44', false],
    ['LOW TIDE', '22:31', false],
  ],
  keeperLine: '“The vault door keeps the first high tide.”',
};

export const LOGBOOK = {
  title: "KEEPER'S LOGBOOK",
  lines: [
    'Day 41. The sea took the lower stair again.',
    'The hatch dial sings in this order —',
    'first the WAVE that lifts us,',
    'then the GULL that watches,',
    'last the ANCHOR that holds.',
    'Oil the ring or it will not turn.',
  ],
  order: ['wave', 'gull', 'anchor'],
};

export const WALL_NOTE = '“the floor remembers” — a scratched arrow points down-left, at the floorboards.';

export function chartPanelRect() { return { x: 56, y: 108, w: 520, h: 448 }; }

export function drawChartPanel(ctx) {
  const p = chartPanelRect();
  ctx.fillStyle = PALETTE.paper; rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 5; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink; ctx.font = 'bold 36px Arial, sans-serif';
  ctx.fillText('TIDE CHART', p.x + p.w / 2, p.y + 42);
  ctx.font = 'bold 19px Arial, sans-serif'; ctx.fillStyle = '#7a5a14';
  ctx.fillText('— pinned in plain sight —', p.x + p.w / 2, p.y + 78);
  let y = p.y + 130;
  for (const [label, time, hot] of TIDE_CHART.rows) {
    if (hot) { ctx.fillStyle = '#f7e3a1'; rr(ctx, p.x + 40, y - 34, p.w - 80, 74, 10); ctx.fill(); ctx.strokeStyle = '#b02a1e'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.textAlign = 'left'; ctx.fillStyle = hot ? '#b02a1e' : '#4a5a5e';
    ctx.font = `bold ${hot ? 30 : 24}px Arial, sans-serif`;
    ctx.fillText(label, p.x + 62, y);
    ctx.textAlign = 'right'; ctx.font = `bold ${hot ? 54 : 32}px Arial, sans-serif`;
    ctx.fillText(time, p.x + p.w - 62, y);
    y += hot ? 88 : 62;
  }
  ctx.textAlign = 'center'; ctx.fillStyle = '#3d2c10'; ctx.font = 'italic bold 22px Georgia, serif';
  ctx.fillText(TIDE_CHART.keeperLine, p.x + p.w / 2, p.y + p.h - 44);
  ctx.font = 'bold 16px Arial, sans-serif'; ctx.fillStyle = '#7a5a14';
  ctx.fillText('Esc closes', p.x + p.w / 2, p.y + p.h - 16);
}

export function logbookPanelRect() { return { x: 110, y: 92, w: 620, h: 350 }; }

export function drawLogbookPanel(ctx) {
  const p = logbookPanelRect();
  ctx.fillStyle = '#3d2a12'; rr(ctx, p.x - 8, p.y - 8, p.w + 16, p.h + 16, 16); ctx.fill();
  ctx.fillStyle = PALETTE.paper; rr(ctx, p.x, p.y, p.w, p.h, 12); ctx.fill();
  ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(90,67,16,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(p.x + p.w / 2, p.y + 10); ctx.lineTo(p.x + p.w / 2, p.y + p.h - 10); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.ink; ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText(LOGBOOK.title, p.x + p.w / 2, p.y + 34);
  ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = '#3d2c10';
  ctx.fillText('“The hatch dial sings in this order —”', p.x + p.w / 2, p.y + 66);
  LOGBOOK.order.forEach((sym, i) => {
    const cx = p.x + 130 + i * 180, cy = p.y + 158;
    ctx.fillStyle = '#fff6da'; ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6d1f'; ctx.lineWidth = 4; ctx.stroke();
    drawSymbol(ctx, sym, cx, cy - 6, 62, '#7a3b12');
    ctx.fillStyle = PALETTE.ink; ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText(sym.toUpperCase(), cx, cy + 34);
    ctx.font = 'bold 18px Arial, sans-serif'; ctx.fillStyle = '#7a5a14';
    ctx.fillText(`${i + 1}`, cx, cy - 68);
    if (i < 2) { ctx.fillStyle = '#b02a1e'; ctx.font = 'bold 40px Arial, sans-serif'; ctx.fillText('→', cx + 90, cy); }
  });
  ctx.fillStyle = '#3d2c10'; ctx.font = 'italic bold 20px Georgia, serif';
  ctx.fillText('first the WAVE · then the GULL · last the ANCHOR', p.x + p.w / 2, p.y + 262);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('“Oil the ring or it will not turn.”', p.x + p.w / 2, p.y + 294);
  ctx.font = 'bold 15px Arial, sans-serif'; ctx.fillStyle = '#7a5a14';
  ctx.fillText('Esc closes', p.x + p.w / 2, p.y + p.h - 16);
}

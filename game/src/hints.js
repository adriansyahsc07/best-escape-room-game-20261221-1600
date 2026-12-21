// hints.js — stall detection and the hint ladder. A hint appears ONLY after
// 90 seconds without progress, so the room is never spoiled early.

import { rr } from './room-scene.js';

export const STALL_MS = 90000;

export function computeStage(state) {
  if (state.escaped) return 7;
  if (state.dialSolved && state.doorUnlocked) return 6;
  if (state.dialSolved) return 5;
  if (state.dialOiled) return 4;
  if (state.sluiceDrained) return 3;
  if (state.chestOpen) return 2;
  if (state.inventory.includes('key')) return 1;
  return 0;
}

export const HINT_LADDER = [
  'Hint: the wall note says “the floor remembers”. Lift the loose floorboard, bottom-left.',
  'Hint: that brass key fits the padlock on the sea chest. Click the chest.',
  'Hint: the crank fits the sluice wheel. Drain the water to reveal the dial ring.',
  'Hint: the dial is rusted. The oil can on the shelf will free it — then read the logbook.',
  'Hint: turn the dial rings to the logbook order: WAVE, then GULL, then ANCHOR.',
  'Hint: the door code hides in plain sight — the tide chart’s first HIGH TIDE, 04:17 → 0417.',
  'Hint: both locks are open. Click the open door or the ladder to escape!',
  'You escaped the Tide Vault. The tide keeps its secrets a little longer.',
];

export function isStalled(state, nowMs) {
  return !state.escaped && nowMs - state.lastProgressAt >= STALL_MS;
}

export function currentHint(state) {
  return HINT_LADDER[computeStage(state)];
}

export function hintButtonRect() { return { x: 1058, y: 516, w: 200, h: 42 }; }

export function drawHintButton(ctx, state, nowMs) {
  if (!isStalled(state, nowMs)) return;
  const b = hintButtonRect();
  ctx.fillStyle = '#3d5a14'; rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.strokeStyle = '#aef29a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('💡 HINT (H)', b.x + b.w / 2, b.y + b.h / 2 + 1);
}

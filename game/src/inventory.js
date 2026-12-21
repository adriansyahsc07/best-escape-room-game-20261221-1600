// inventory.js — the always-visible inventory strip: pickup, select, use items.

import { rr, PALETTE, LAYOUT } from './room-scene.js';

export const ITEMS = {
  key: { label: 'BRASS KEY', hint: 'fits a small padlock' },
  logbook: { label: 'LOGBOOK', hint: 'click to read the dial order' },
  crank: { label: 'BRASS CRANK', hint: 'fits the sluice wheel' },
  oil: { label: 'OIL CAN', hint: 'frees rusted metal' },
};
export const ITEM_ORDER = ['key', 'logbook', 'crank', 'oil'];

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
    state.popItem = itemId; state.popAt = state.nowMs;
  }
}

export function hasItem(state, itemId) { return state.inventory.includes(itemId); }

export function selectItem(state, itemId) {
  state.selectedItem = state.selectedItem === itemId ? null : itemId;
  return state.selectedItem;
}

export function inventorySlotRects() {
  const inv = LAYOUT.inventory; const rects = [];
  const slotW = 268, gap = 14, startX = 150;
  ITEM_ORDER.forEach((id, i) => {
    rects.push({ id, x: startX + i * (slotW + gap), y: inv.y + 14, w: slotW, h: 82 });
  });
  return rects;
}

export function drawItemIcon(ctx, itemId, cx, cy, scale = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-14, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(26, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 10); ctx.moveTo(26, 0); ctx.lineTo(26, 13); ctx.stroke();
  } else if (itemId === 'logbook') {
    ctx.fillStyle = '#7a3b12'; rr(ctx, -20, -16, 40, 34, 4); ctx.fill();
    ctx.fillStyle = PALETTE.paper; rr(ctx, -15, -11, 30, 24, 3); ctx.fill();
    ctx.strokeStyle = '#7a5a14'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10, -4 + i * 7); ctx.lineTo(10, -4 + i * 7); ctx.stroke(); }
  } else if (itemId === 'crank') {
    ctx.strokeStyle = PALETTE.brassBright; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-8, 8, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -14); ctx.stroke();
    ctx.fillStyle = '#8a5a1e'; ctx.beginPath(); ctx.arc(20, -17, 8, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#c0392b'; rr(ctx, -16, -6, 32, 26, 5); ctx.fill();
    ctx.fillStyle = '#7d1d14'; ctx.fillRect(-5, -16, 10, 11);
    ctx.strokeStyle = '#7d1d14'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(5, -12); ctx.lineTo(20, -19); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('OIL', 0, 7);
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, state) {
  const inv = LAYOUT.inventory;
  ctx.fillStyle = '#07222a'; ctx.fillRect(inv.x, inv.y, inv.w, inv.h);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, inv.y); ctx.lineTo(inv.w, inv.y); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 21px Arial, sans-serif';
  ctx.fillText('INVENTORY', 20, inv.y + 34);
  ctx.fillStyle = '#8fd0cc'; ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('found items', 20, inv.y + 60);
  ctx.fillText('click item,', 20, inv.y + 82);
  ctx.fillText('then its target', 20, inv.y + 98);
  for (const slot of inventorySlotRects()) {
    const owned = hasItem(state, slot.id);
    const selected = state.selectedItem === slot.id;
    const pop = state.popItem === slot.id ? Math.max(0, 1 - (state.nowMs - state.popAt) / 450) : 0;
    ctx.fillStyle = owned ? (selected ? '#3d5a14' : '#14333c') : '#0a1f26';
    rr(ctx, slot.x, slot.y - pop * 6, slot.w, slot.h + pop * 6, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#aef29a' : (owned ? PALETTE.brassBright : '#2c4a52');
    ctx.lineWidth = selected ? 4 : 2; ctx.stroke();
    ctx.textAlign = 'center';
    if (owned) {
      drawItemIcon(ctx, slot.id, slot.x + 52, slot.y + 34, 1.15 + pop * 0.25);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px Arial, sans-serif';
      ctx.fillText(ITEMS[slot.id].label, slot.x + slot.w / 2 + 22, slot.y + 26);
      ctx.fillStyle = '#bfe6e2'; ctx.font = 'bold 15px Arial, sans-serif';
      ctx.fillText(selected ? '▶ selected — click its target' : ITEMS[slot.id].hint, slot.x + slot.w / 2 + 22, slot.y + 56);
    } else {
      ctx.fillStyle = '#4a6a72'; ctx.font = 'bold 20px Arial, sans-serif';
      ctx.fillText('— not found yet —', slot.x + slot.w / 2, slot.y + 40);
    }
  }
}

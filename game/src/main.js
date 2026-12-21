// main.js — THE TIDE VAULT game state, input routing and render loop.
// Chain: floorboard key → chest → logbook + crank → sluice drains → oil the dial →
// WAVE-GULL-ANCHOR from the logbook → keypad 0417 from the tide chart → escape.

import { LAYOUT, drawBanner, drawRoom, drawMessageBar } from './room-scene.js';
import { drawPadlock, drawSymbol, pressKeypadDigit, keypadButtons, drawKeypadPanel, rotateDialRing, isDialSolved, dialRingCenters, drawDialPanel } from './locks.js';
import { drawChartPanel, drawLogbookPanel, WALL_NOTE } from './clues.js';
import { addItem, hasItem, selectItem, inventorySlotRects, drawInventoryStrip, ITEMS } from './inventory.js';
import { isStalled, currentHint, hintButtonRect, drawHintButton } from './hints.js';
import { initAudio, playClick, playPickup, playClunk, playDialClick, playDrip, playError, playSuccess, playDrain } from './audio.js';
import { shotFromUrl, applyShotState, SHOT_TIME } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

export function createGameState() {
  return {
    floorboardOpen: false, chestOpen: false, sluiceDrained: false,
    dialOiled: false, dial: ['star', 'anchor', 'wave'], dialSolved: false,
    keypadEntry: '', doorUnlocked: false, escaped: false,
    inventory: [], selectedItem: null, panel: null,
    message: 'Locked in the lighthouse vault. The tide is rising — find a way out.',
    timerText: '00:00', tidePct: 30, waterY: 516,
    nowMs: 0, startAt: performance.now(), lastProgressAt: performance.now(),
    popItem: null, popAt: 0, shakeUntil: 0, shotMode: null, dripAt: 0,
  };
}

const state = createGameState();
const shot = shotFromUrl();
if (shot) applyShotState(state, shot);

function say(text) {
  state.message = text;
  if (statusEl) statusEl.textContent = text;
}

function markProgress() { state.lastProgressAt = performance.now(); }

function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function inside(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
function insideCircle(x, y, cx, cy, r) { return (x - cx) ** 2 + (y - cy) ** 2 <= r * r; }

// ---------- interactions ----------
function useFloorboard() {
  if (!state.floorboardOpen) {
    state.floorboardOpen = true; playClunk();
    if (!hasItem(state, 'key')) {
      addItem(state, 'key'); playPickup();
      say('Under the loose floorboard: a small BRASS KEY! The floor remembered.');
    } else say('The floorboard slot is empty now.');
    markProgress();
  } else say('The floorboard slot is empty. The key is already yours.');
}

function useOilShelf() {
  if (!hasItem(state, 'oil')) {
    addItem(state, 'oil'); playPickup();
    say('Picked up the OIL CAN. Rusted metal fears this.');
    markProgress();
  } else say('The shelf is empty — the oil can is in your inventory.');
}

function useChest() {
  if (state.chestOpen) { say('The sea chest stands open. The logbook and crank are yours.'); return; }
  if (hasItem(state, 'key')) {
    state.chestOpen = true; playClunk(); playSuccess();
    addItem(state, 'logbook'); addItem(state, 'crank');
    state.selectedItem = null;
    say('The brass key turns! Inside: the keeper’s LOGBOOK and a BRASS CRANK.');
    markProgress();
  } else {
    playError();
    say('Padlocked shut. A small brass key would fit — where would a keeper hide one?');
  }
}

function useSluice() {
  if (state.sluiceDrained) { say('The sluice is drained. The dial ring stands clear of the water.'); return; }
  if (hasItem(state, 'crank')) {
    state.sluiceDrained = true; playDrain(); playClunk();
    state.selectedItem = null;
    say('The crank bites! Water rushes out — the vault hatch dial ring is revealed.');
    markProgress();
  } else {
    playError();
    say('The sluice wheel shaft is empty. It needs a crank handle.');
  }
}

function useHatch() {
  if (state.dialSolved) { tryEscape('hatch'); return; }
  if (!state.sluiceDrained) {
    playDrip();
    say('The dial ring is under water in the hatch chamber. Drain the sluice first.');
    return;
  }
  if (!state.dialOiled) {
    if (hasItem(state, 'oil')) {
      state.dialOiled = true; playClunk();
      state.selectedItem = null;
      say('Oil bites the rust — the dial ring turns freely now. Click it to align the symbols.');
      markProgress();
    } else {
      playError();
      say('The dial ring is rusted stiff. It needs oil — the logbook even warns of it.');
    }
    return;
  }
  state.panel = 'dial'; playClick();
}

function useDoor() {
  if (state.doorUnlocked) { tryEscape('door'); return; }
  state.panel = 'keypad'; playClick();
  say('A 4-digit keypad. Somewhere in this room, the code is hiding in plain sight.');
}

function tryEscape(via) {
  if (state.dialSolved && state.doorUnlocked) {
    state.escaped = true; state.panel = null; playSuccess();
    say(`ESCAPED in ${state.timerText}! Dawn light, wet stone, and the tide behind you.`);
    markProgress();
  } else if (state.doorUnlocked) {
    say('The iron door is open, but the vault hatch still bars the ladder. Align the dial ring.');
  } else if (state.dialSolved) {
    say('The hatch is open to the ladder shaft, but the iron door still bars it. The keypad wants 4 digits.');
  } else {
    say('Both the hatch dial and the door keypad still bar the way out.');
  }
}

function pressDigit(digit) {
  if (digit === 'C') { state.keypadEntry = ''; playClick(); return; }
  if (digit === '⌫') { state.keypadEntry = state.keypadEntry.slice(0, -1); playClick(); return; }
  const result = pressKeypadDigit(state, digit);
  if (result === 'unlocked') {
    playSuccess(); markProgress();
    say('0417 — the first high tide! The iron door swings open on dawn light.');
    if (state.dialSolved) tryEscape('door');
  } else if (result === 'wrong') {
    playError(); state.shakeUntil = performance.now() + 420;
    say('Wrong code — the keypad buzzes. The tide chart holds the answer.');
    setTimeout(() => { state.keypadEntry = ''; }, 450);
  } else if (result === 'typing') playClick();
}

function turnDialRing(i) {
  playDialClick();
  const solved = rotateDialRing(state, i);
  if (solved) {
    state.dialSolved = true; playSuccess(); markProgress();
    say('WAVE — GULL — ANCHOR! The hatch seal breaks open to the ladder shaft.');
    if (state.doorUnlocked) tryEscape('hatch');
  } else {
    say(`Ring ${i + 1} now shows ${state.dial[i].toUpperCase()}. The logbook order: WAVE → GULL → ANCHOR.`);
  }
}

function showHint() {
  if (isStalled(state, performance.now()) || state.shotMode) {
    say(currentHint(state)); playClick();
    state.lastProgressAt = performance.now() - 60000; // hint stays reachable, not spammed
  }
}

// ---------- click routing ----------
function handlePanelClick(x, y) {
  if (state.panel === 'keypad' || state.panel === 'keypadchart') {
    for (const b of keypadButtons()) if (inside(x, y, b)) { pressDigit(b.label); return true; }
    return true; // clicks inside a panel never fall through to the room
  }
  if (state.panel === 'dial') {
    dialRingCenters().forEach((c, i) => { if (insideCircle(x, y, c.cx, c.cy, c.r + 6)) turnDialRing(i); });
    return true;
  }
  return true; // chart / logbook panels: any click keeps reading (Esc or room click outside closes)
}

function handleRoomClick(x, y) {
  if (isStalled(state, performance.now()) && inside(x, y, hintButtonRect())) { showHint(); return; }
  for (const slot of inventorySlotRects()) {
    if (inside(x, y, slot) && hasItem(state, slot.id)) {
      if (slot.id === 'logbook') { state.panel = 'logbook'; playClick(); say('The keeper’s logbook — the dial order is written inside.'); return; }
      const sel = selectItem(state, slot.id); playClick();
      say(sel ? `${ITEMS[slot.id].label} selected — now click what it fits.` : `${ITEMS[slot.id].label} put away.`);
      return;
    }
  }
  if (inside(x, y, LAYOUT.tideChart)) { state.panel = 'chart'; playClick(); say('The tide chart, pinned in plain sight. One time is circled by the keeper’s hand.'); return; }
  if (inside(x, y, LAYOUT.wallNote)) { playClick(); say(WALL_NOTE); return; }
  if (inside(x, y, LAYOUT.floorboard)) { useFloorboard(); return; }
  if (inside(x, y, LAYOUT.shelf)) { useOilShelf(); return; }
  if (inside(x, y, LAYOUT.chest)) { useChest(); return; }
  if (inside(x, y, LAYOUT.sluice)) { useSluice(); return; }
  if (inside(x, y, LAYOUT.hatch)) { useHatch(); return; }
  if (inside(x, y, LAYOUT.door)) { useDoor(); return; }
  if (insideCircle(x, y, LAYOUT.porthole.cx, LAYOUT.porthole.cy, LAYOUT.porthole.r)) {
    playDrip(); say('Through the porthole: grey sea, climbing. The tide gauge does not lie.'); return;
  }
  playClick();
  say('Wet stone, brass, and rising water. Everything that matters is labelled — click it.');
}

canvas.addEventListener('pointerdown', (ev) => {
  initAudio();
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
  if (state.escaped) { say(`You escaped in ${state.timerText}. Reload the page to brave the vault again.`); return; }
  if (state.panel) {
    const panels = { keypad: true, keypadchart: true, dial: true, chart: true, logbook: true };
    if (panels[state.panel]) {
      // clicking far outside a reading panel closes it; keypad/dial consume clicks
      if ((state.panel === 'chart' || state.panel === 'logbook') && y > 560) { state.panel = null; return; }
      handlePanelClick(x, y); return;
    }
  }
  handleRoomClick(x, y);
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { state.panel = null; return; }
  if ((state.panel === 'keypad' || state.panel === 'keypadchart') && /^[0-9]$/.test(ev.key)) { initAudio(); pressDigit(ev.key); return; }
  if (ev.key === 'Backspace' && state.panel) { pressDigit('⌫'); return; }
  if (ev.key.toLowerCase() === 'h') showHint();
});

// ---------- render ----------
function render(now) {
  const t = state.shotMode ? SHOT_TIME : now / 1000;
  state.nowMs = state.shotMode ? 0 : now;
  if (!state.shotMode) {
    state.timerText = formatTime(now - state.startAt);
    state.tidePct = Math.min(98, 30 + (now - state.startAt) / 1000 / 9);
    const targetY = state.sluiceDrained ? 556 : 516;
    state.waterY += (targetY - state.waterY) * 0.03;
    if (now > state.dripAt) { state.dripAt = now + 4000 + Math.random() * 5000; }
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawRoom(ctx, state, t, { drawSymbol, drawPadlock });
  drawBanner(ctx, state);
  drawMessageBar(ctx, state);
  drawInventoryStrip(ctx, state);
  drawHintButton(ctx, state, state.shotMode ? 0 : now);
  const shakeX = now < state.shakeUntil ? Math.sin(now / 18) * 9 : 0;
  if (state.panel === 'chart') drawChartPanel(ctx);
  else if (state.panel === 'keypad') drawKeypadPanel(ctx, state, shakeX);
  else if (state.panel === 'keypadchart') { drawChartPanel(ctx); drawKeypadPanel(ctx, state, shakeX); }
  else if (state.panel === 'logbook') drawLogbookPanel(ctx);
  else if (state.panel === 'dial') drawDialPanel(ctx, state);
  requestAnimationFrame(render);
}
requestAnimationFrame(render);

// exposed for headless playtests
window.__tideVault = { state, pressDigit, turnDialRing, useFloorboard, useChest, useSluice, useHatch, useDoor, useOilShelf, isDialSolved };

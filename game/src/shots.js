// shots.js — deterministic screenshot staging via ?shot=cover|keypad|mid|end.
// Each shot freezes animation time and timer so renders are stable.

export const SHOT_NAMES = ['cover', 'keypad', 'mid', 'end'];
export const SHOT_TIME = 2.5;

export function shotFromUrl() {
  const q = new URLSearchParams(location.search).get('shot');
  return SHOT_NAMES.includes(q) ? q : null;
}

export function applyShotState(state, shot) {
  state.shotMode = shot;
  state.nowMs = 0;
  state.lastProgressAt = 0; // no stall hint in screenshots
  if (shot === 'cover') {
    state.floorboardOpen = true;
    state.inventory = ['key', 'oil'];
    state.message = 'The tide is rising. Three locks bar the way out — the brass key fits the chest.';
    state.timerText = '00:47'; state.tidePct = 38; state.waterY = 516;
    state.panel = null;
  } else if (shot === 'keypad') {
    state.floorboardOpen = true; state.chestOpen = true;
    state.inventory = ['key', 'logbook', 'oil'];
    state.keypadEntry = '04';
    state.message = 'The chart reads HIGH TIDE 04:17 — the door keeps the first high tide.';
    state.timerText = '01:23'; state.tidePct = 46; state.waterY = 516;
    state.panel = 'keypadchart';
  } else if (shot === 'mid') {
    state.floorboardOpen = true; state.chestOpen = true;
    state.inventory = ['key', 'logbook', 'crank', 'oil'];
    state.sluiceDrained = true; state.waterY = 556;
    state.message = 'Sluice drained — the dial ring is revealed. The logbook holds its order.';
    state.timerText = '02:31'; state.tidePct = 57;
    state.panel = 'logbook';
  } else if (shot === 'end') {
    state.floorboardOpen = true; state.chestOpen = true;
    state.inventory = ['key', 'logbook', 'crank', 'oil'];
    state.sluiceDrained = true; state.waterY = 556;
    state.dialOiled = true; state.dial = ['wave', 'gull', 'anchor'];
    state.dialSolved = true; state.doorUnlocked = true; state.escaped = true;
    state.keypadEntry = '0417';
    state.message = 'WAVE — GULL — ANCHOR. Code 0417. The Tide Vault lets you go.';
    state.timerText = '03:42'; state.tidePct = 63;
    state.panel = null;
  }
}

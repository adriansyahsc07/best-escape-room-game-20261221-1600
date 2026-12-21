// audio.js — WebAudio sounds drawn from oscillators: drips, clunks, dial clicks.
// No audio files, no network. Audio starts on the first user click (browser rule).

let audioCtx = null;

export function initAudio() {
  if (audioCtx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  } catch { audioCtx = null; }
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!audioCtx) return;
  try {
    const t0 = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch { /* sound is decoration; never break the game */ }
}

export function playClick() { tone(660, 0.06, 'square', 0.05); }
export function playPickup() { tone(523, 0.09, 'sine', 0.12); tone(784, 0.12, 'sine', 0.12, null, 0.07); }
export function playClunk() { tone(120, 0.22, 'sine', 0.25, 55); tone(90, 0.3, 'triangle', 0.18, 45, 0.02); }
export function playDialClick() { tone(980, 0.05, 'square', 0.07); tone(740, 0.05, 'square', 0.05, null, 0.05); }
export function playDrip() { tone(1400, 0.16, 'sine', 0.06, 500); }
export function playError() { tone(180, 0.22, 'sawtooth', 0.1, 120); }
export function playSuccess() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'sine', 0.13, null, i * 0.1)); }
export function playDrain() { tone(300, 0.7, 'sine', 0.1, 90); tone(900, 0.5, 'sine', 0.04, 300, 0.1); }

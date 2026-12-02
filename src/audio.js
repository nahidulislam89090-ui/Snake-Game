let ctx = null;
let enabled = true;

function getContext() {
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  ctx = new AudioCtx();
  return ctx;
}

export function setAudioEnabled(value) {
  enabled = !!value;
}

export async function unlockAudio() {
  const context = getContext();
  if (!context) return;
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      // ignore; browser may block until gesture
    }
  }
}

function beep({ freq = 440, duration = 0.08, type = "sine", gain = 0.03, sweep = 0 }) {
  if (!enabled) return;
  const context = getContext();
  if (!context) return;
  if (context.state === "suspended") return;
  try {
    const osc = context.createOscillator();
    const g = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, context.currentTime);
    if (sweep) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + sweep), context.currentTime + duration);
    }
    g.gain.setValueAtTime(0.0001, context.currentTime);
    g.gain.exponentialRampToValueAtTime(gain, context.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
    osc.connect(g);
    g.connect(context.destination);
    osc.start(context.currentTime);
    osc.stop(context.currentTime + duration);
  } catch {
    // ignore audio errors
  }
}

export function playEat() {
  beep({ freq: 560, duration: 0.07, type: "square", gain: 0.02, sweep: 180 });
}

export function playGameOver() {
  beep({ freq: 220, duration: 0.22, type: "sawtooth", gain: 0.025, sweep: -120 });
}

export function playMenu() {
  beep({ freq: 440, duration: 0.05, type: "triangle", gain: 0.015, sweep: 40 });
}

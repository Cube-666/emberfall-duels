// Emberfall Duels — tiny procedural WebAudio: no files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  pick:   () => tone(620, 0.07, "triangle", 0.05),
  play:   () => { tone(240, 0.14, "triangle", 0.1, 420); tone(880, 0.1, "sine", 0.05, null, 0.05); },
  lunge:  () => tone(520, 0.12, "sawtooth", 0.035, 180),
  hit:    () => tone(140, 0.16, "square", 0.07, 70),
  shield: () => tone(980, 0.18, "sine", 0.07, 1400),
  death:  () => tone(330, 0.3, "triangle", 0.08, 60),
  heal:   () => { tone(523, 0.12, "sine", 0.05); tone(784, 0.16, "sine", 0.05, null, 0.09); },
  hero:   () => tone(90, 0.28, "square", 0.1, 45),
  turn:   () => tone(440, 0.09, "triangle", 0.05),
  win:    () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, "triangle", 0.09, null, i * 0.13)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "triangle", 0.08, null, i * 0.16)),
};

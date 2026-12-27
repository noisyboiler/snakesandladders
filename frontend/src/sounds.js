let ctx = null;
let muted = false;

if (typeof window !== "undefined") {
  try {
    muted = localStorage.getItem("serpentia-muted") === "1";
  } catch (e) {}
}

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setMuted(m) {
  muted = m;
  try { localStorage.setItem("serpentia-muted", m ? "1" : "0"); } catch (e) {}
}
export function isMuted() { return muted; }

function tone(freq, dur, type = "sine", vol = 0.18, when = 0, slideTo = null) {
  const c = ac();
  if (!c || muted) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(dur, vol = 0.12, when = 0) {
  const c = ac();
  if (!c || muted) return;
  const t = c.currentTime + when;
  const buffer = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 1800;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(660, 0.08, "triangle", 0.12); },
  shakeTick() { noise(0.05, 0.1); tone(300 + Math.random() * 300, 0.05, "square", 0.05); },
  roll() { noise(0.3, 0.15); tone(220, 0.25, "sawtooth", 0.08, 0, 440); },
  step() { tone(520 + Math.random() * 80, 0.09, "triangle", 0.12); },
  ladder() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", 0.14, i * 0.09)); },
  snake() { tone(700, 0.7, "sawtooth", 0.12, 0, 160); },
  mystery() { [880, 1109, 1319, 1760].forEach((f, i) => tone(f, 0.15, "sine", 0.14, i * 0.08)); },
  freeze() { tone(1200, 0.4, "sine", 0.12, 0, 500); },
  win() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.25, "triangle", 0.16, i * 0.11)); },
  go() { tone(440, 0.1, "square", 0.1); tone(660, 0.14, "square", 0.12, 0.12); },
  turnChime() { tone(784, 0.16, "triangle", 0.16); tone(988, 0.22, "triangle", 0.16, 0.12); },
};

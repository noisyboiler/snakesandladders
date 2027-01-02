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

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// randomized variations for surprise (Round 51)
const SAD_SOUNDS = [
  () => tone(700, 0.7, "sawtooth", 0.12, 0, 160), // classic slide-down
  () => { tone(520, 0.3, "sawtooth", 0.11, 0, 320); tone(320, 0.45, "sawtooth", 0.11, 0.28, 150); }, // wah-wah
  () => { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.22, "triangle", 0.13, i * 0.16)); }, // sad descending steps
  () => { tone(440, 0.5, "square", 0.07, 0, 220); noise(0.3, 0.08, 0.1); }, // deflated slide + tumble
  () => { tone(196, 0.55, "triangle", 0.14, 0, 98); tone(147, 0.5, "triangle", 0.1, 0.3, 110); }, // low trombone
];
const HAPPY_SOUNDS = [
  () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", 0.14, i * 0.09)), // classic climb
  () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.14, "sine", 0.13, i * 0.07)), // sparkly arpeggio
  () => { tone(784, 0.1, "square", 0.1); tone(988, 0.1, "square", 0.1, 0.09); tone(1175, 0.2, "square", 0.11, 0.18); }, // chirpy beeps
  () => [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.13, "triangle", 0.12, i * 0.06)), // quick flourish
  () => { [1047, 1319, 1568].forEach((f, i) => tone(f, 0.12, "sine", 0.12, i * 0.08)); noise(0.15, 0.05, 0.24); }, // ding-ding-sparkle
];
const ROLL_SOUNDS = [
  () => { noise(0.3, 0.15); tone(220, 0.25, "sawtooth", 0.08, 0, 440); },
  () => { [0, 0.06, 0.12, 0.18, 0.24].forEach((t) => noise(0.05, 0.12, t)); tone(330, 0.2, "square", 0.06, 0.2); }, // rattling dice cup
  () => { noise(0.2, 0.14); noise(0.15, 0.1, 0.18); tone(262, 0.18, "triangle", 0.09, 0.15, 392); },
];
const MYSTERY_SOUNDS = [
  () => [880, 1109, 1319, 1760].forEach((f, i) => tone(f, 0.15, "sine", 0.14, i * 0.08)),
  () => [1319, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.13, "triangle", 0.12, i * 0.09)), // playful bounce
  () => { tone(660, 0.1, "square", 0.09); tone(880, 0.1, "square", 0.09, 0.08); tone(1109, 0.16, "square", 0.09, 0.16); }, // arcade blips
  () => [1568, 1319, 1760, 2093].forEach((f, i) => tone(f, 0.11, "sine", 0.11, i * 0.07)), // twinkle run
];
const WIN_SOUNDS = [
  () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.25, "triangle", 0.16, i * 0.11)),
  () => { [523, 659, 784].forEach((f, i) => tone(f, 0.3, "triangle", 0.14, i * 0.05)); [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.2, "sine", 0.13, 0.25 + i * 0.1)); }, // fanfare chords
  () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.18, "square", 0.08, i * 0.09)); noise(0.4, 0.06, 0.55); }, // arcade victory
];

export const sfx = {
  // test hook: records every sound so automated checks can verify "plays once, then silence"
  _log(name) { if (typeof window !== "undefined" && window.__sfxLog) window.__sfxLog.push([name, Math.round(performance.now())]); },
  click() { sfx._log("click"); tone(660, 0.08, "triangle", 0.12); },
  shakeTick() { sfx._log("tick"); noise(0.05, 0.1); tone(300 + Math.random() * 300, 0.05, "square", 0.05); },
  // Round 101: a little dice-rattle while the phone is being shaken. Starts on the
  // shake, stops the moment the roll happens (or the shake settles) — never loops.
  rattleStart() {
    if (sfx._rattleTimer) return; // already rattling
    sfx._log("rattle");
    const burst = () => { noise(0.04, 0.12); tone(400 + Math.random() * 500, 0.04, "square", 0.06); };
    burst();
    sfx._rattleTimer = setInterval(burst, 110);
  },
  rattleStop() {
    if (sfx._rattleTimer) { clearInterval(sfx._rattleTimer); sfx._rattleTimer = null; }
  },
  roll() { sfx._log("roll"); pick(ROLL_SOUNDS)(); },
  step() { sfx._log("step"); tone(520 + Math.random() * 80, 0.09, "triangle", 0.12); },
  ladder() { sfx._log("ladder"); pick(HAPPY_SOUNDS)(); },
  snake() { sfx._log("snake"); pick(SAD_SOUNDS)(); },
  mystery() { sfx._log("mystery"); pick(MYSTERY_SOUNDS)(); },
  freeze() { sfx._log("freeze"); tone(1200, 0.4, "sine", 0.12, 0, 500); },
  win() { sfx._log("win"); pick(WIN_SOUNDS)(); },
  disco() {
    sfx._log("disco");
    // funky disco riff: four-on-the-floor kick + offbeat hats + rising groove
    [0, 0.25, 0.5, 0.75].forEach((t) => tone(150, 0.14, "sine", 0.3, t, 55));
    [0.125, 0.375, 0.625, 0.875].forEach((t) => noise(0.05, 0.08, t));
    [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0.16, "sawtooth", 0.07, 0.1 + i * 0.12));
    [1568, 1976].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, 0.7 + i * 0.1));
  },
  go() { sfx._log("go"); tone(440, 0.1, "square", 0.1); tone(660, 0.14, "square", 0.12, 0.12); },
  turnChime() { tone(784, 0.16, "triangle", 0.16); tone(988, 0.22, "triangle", 0.16, 0.12); },
};

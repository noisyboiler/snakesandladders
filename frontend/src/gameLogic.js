export const SNAKES = { 98: 78, 95: 56, 88: 24, 62: 18, 48: 26, 36: 6 };
export const LADDERS = { 4: 14, 9: 31, 20: 38, 28: 84, 51: 67, 71: 91, 80: 100 };
export const MYSTERY = { 15: "lucky", 25: "double", 44: "freeze", 60: "teleport", 65: "swap", 83: "shield", 56: "reset" };

export const SNAKE_MSG = "Slippery snake! Sliding down...";
export const LADDER_MSG = "Yay! Climbing a magic ladder!";

export const THEME_RULES = {
  default: {
    snakes: { 98: 78, 95: 56, 88: 24, 62: 18, 48: 26, 36: 6 },
    ladders: { 4: 14, 9: 31, 20: 38, 28: 84, 51: 67, 71: 91, 80: 100 },
  },
  arctic: {
    snakes: { 99: 63, 92: 53, 87: 32, 64: 21, 47: 25, 34: 8 },
    ladders: { 3: 22, 11: 33, 19: 41, 27: 76, 52: 68, 70: 90, 78: 97 },
  },
  space: {
    snakes: { 97: 61, 93: 57, 86: 35, 66: 16, 49: 29, 31: 5 },
    ladders: { 2: 24, 10: 32, 22: 44, 26: 74, 55: 69, 72: 92, 82: 100 },
  },
  safari: {
    snakes: { 96: 65, 94: 58, 89: 37, 61: 17, 46: 28, 38: 12 },
    ladders: { 5: 15, 13: 34, 23: 45, 30: 82, 54: 73, 68: 88, 79: 98 },
  },
  underwater: {
    snakes: { 99: 77, 91: 52, 85: 31, 63: 19, 45: 27, 33: 7 },
    ladders: { 6: 25, 12: 35, 21: 42, 29: 74, 50: 66, 69: 89, 77: 96 },
  },
  // Round 110: Umbrella Skies — Edwardian London rooftops, flying umbrellas and kites
  umbrella: {
    snakes: { 98: 64, 95: 56, 87: 33, 62: 18, 48: 26, 34: 8 },
    ladders: { 4: 23, 9: 31, 18: 43, 27: 75, 51: 67, 70: 91, 80: 99 },
  },
  // Round 174: Midnight Lake Splash — moonlit lake; water snakes + jetty/pool ladders
  midnight_lake: {
    snakes: { 97: 61, 94: 56, 88: 33, 63: 19, 47: 27, 34: 7 },
    ladders: { 5: 24, 11: 34, 21: 43, 29: 76, 52: 68, 70: 90, 79: 98 },
  },
};

// Real snake species per board — hover a snake to learn its name!
// body/pattern/belly drive the markings; pattern: "bands" | "diamonds" | "spots" | "stripes" | "plain"
export const SNAKE_SPECIES = {
  egypt: [
    // Round 58: true colours so cobra (dark, hooded) and viper (sandy, spotted) never blur together
    { name: "Egyptian Cobra", fact: "The cobra on the pharaohs' crown!", body: "#4A3418", pattern: "plain", belly: "#D8C48F", hood: true },
    { name: "Horned Viper", fact: "Hides under the desert sand.", body: "#E3C489", pattern: "spots", belly: "#F8EDD0", horns: true },
  ],
  japan: [
    { name: "Japanese Rat Snake", fact: "A gentle climber, often near temples.", body: "#5B8C3E", pattern: "plain", belly: "#DCE8C4" },
    { name: "Tiger Keelback", fact: "Pretty flowers, but keep your distance!", body: "#C97B2D", pattern: "bands", belly: "#F2D7A8", bandColor: "#3B2A18" },
  ],
  brazil: [
    { name: "Green Anaconda", fact: "The heaviest snake in the world!", body: "#2F5E33", pattern: "spots", belly: "#A8C89A", spotColor: "#14291A", thick: true },
    { name: "Rainbow Boa", fact: "Its scales shimmer like a rainbow.", body: "#8E4BA0", pattern: "diamonds", belly: "#E8C9F0", shimmer: true },
  ],
  arctic: [
    { name: "Common European Adder", fact: "The only snake tough enough for the far north!", body: "#5A5F66", pattern: "diamonds", belly: "#C8CDD4" },
    { name: "Grass Snake", fact: "A swimmer that loves cool ponds.", body: "#5E7A3A", pattern: "plain", belly: "#E4EDD0", collar: "#F5D90A" },
  ],
  space: [
    { name: "California Kingsnake", fact: "Wears space-suit stripes and eats other snakes!", body: "#1A1A1E", pattern: "bands", belly: "#F5F5F0", bandColor: "#F5F5F0" },
    { name: "Corn Snake", fact: "Rocket-orange and very friendly.", body: "#E8792E", pattern: "diamonds", belly: "#FBD9AE", diamondColor: "#B3401A" },
  ],
  safari: [
    { name: "African Rock Python", fact: "Africa's biggest snake — over 6 metres!", body: "#7A5A30", pattern: "diamonds", belly: "#E2CFA0", diamondColor: "#3D2A12", thick: true },
    { name: "Black Mamba", fact: "The fastest snake on Earth.", body: "#3A3F45", pattern: "plain", belly: "#9AA0A8" },
    { name: "Boomslang", fact: "A bright green tree snake.", body: "#4CAF50", pattern: "plain", belly: "#D5E8B8", bigEyes: true },
  ],
  underwater: [
    { name: "Yellow-bellied Sea Snake", fact: "Lives its whole life in the ocean!", body: "#1F2937", pattern: "plain", belly: "#F5E050", halfBody: true },
    { name: "Banded Sea Krait", fact: "Striped like a lighthouse and a great diver.", body: "#3B4A6B", pattern: "bands", belly: "#E4E9F2", bandColor: "#151F33" },
  ],
  classic: [
    { name: "Common Garter Snake", fact: "The friendly garden snake from the original game!", body: "#4A4A40", pattern: "stripes", belly: "#D8D4A8", stripeColor: "#E8D44D" },
    { name: "Common European Viper", fact: "Wears a zigzag down its back.", body: "#6B6B58", pattern: "diamonds", belly: "#D4D4BC", diamondColor: "#2E2E22" },
  ],
  party: [
    { name: "Green Tree Python", fact: "Coils into neat party loops on branches!", body: "#34C759", pattern: "plain", belly: "#D8F0C0" },
    { name: "Rattlesnake", fact: "Shakes its tail like a maraca at the party!", body: "#A08A5A", pattern: "diamonds", belly: "#EBDCB0", diamondColor: "#4A3A1A", rattle: true },
  ],
  umbrella: [
    { name: "Common European Adder", fact: "Slips between the London chimneys on foggy days!", body: "#5A5F66", pattern: "diamonds", belly: "#C8CDD4" },
    { name: "Smooth Snake", fact: "Britain's rarest snake — gentle and shy.", body: "#8A7A6A", pattern: "plain", belly: "#E4DCC8" },
  ],
};

// deterministic species pick for a snake at a given start square
export function snakeSpecies(theme, from) {
  const list = SNAKE_SPECIES[theme] || SNAKE_SPECIES.classic;
  return list[Math.abs(Number(from)) % list.length];
}

// two extra facts per species for the Fact Cards (first fact lives on the species)
export const SNAKE_FACTS_EXTRA = {
  "Egyptian Cobra": ["Can stand up tall and spread a hood when alarmed.", "Loved by ancient Egyptians — goddess Wadjet wore its shape."],
  "Horned Viper": ["Has little horn-like scales above its eyes.", "Sidewinds across hot sand leaving J-shaped tracks."],
  "Japanese Rat Snake": ["Climbs trees and even walls to hunt rats.", "The blue-white ones on Kunashir Island are famous."],
  "Tiger Keelback": ["Wears tiger stripes — and can also ooze a stinky defence.", "One of very few snakes that is both venomous AND poisonous."],
  "Green Anaconda": ["Can be as long as a school bus!", "Eyes and nostrils sit on top of its head to peek above water."],
  "Rainbow Boa": ["Tiny ridges on its scales split light into rainbows.", "Lives high in rainforest trees at night."],
  "Common European Adder": ["Hibernates through winter in big cosy groups.", "Its zigzag stripe warns animals to stay away."],
  "Grass Snake": ["Plays dead with its tongue out when scared!", "Has a bright yellow collar behind its head."],
  "California Kingsnake": ["Immune to rattlesnake venom.", "Gets 'king' in its name for eating other snakes."],
  "Corn Snake": ["Named for the corn-kernel pattern on its belly.", "A champion climber of barns and trees."],
  "African Rock Python": ["Can swallow a whole antelope!", "Mothers coil around their eggs to keep them warm."],
  "Black Mamba": ["Actually brown-grey — the 'black' is inside its mouth.", "Can slither faster than a person can jog."],
  "Boomslang": ["Its name means 'tree snake' in Afrikaans.", "Has huge eyes — amazing eyesight for a snake."],
  "Yellow-bellied Sea Snake": ["Can drink rain water floating on the sea.", "Its tail is a flat paddle for swimming."],
  "Banded Sea Krait": ["Comes ashore to rest and lay eggs.", "Can stay underwater for over an hour."],
  "Common Garter Snake": ["Often the very first snake kids meet in a garden.", "Wiggles into groups of hundreds to stay warm in winter."],
  "Common European Viper": ["Adder is another name for the same snake.", "Newborn vipers look after themselves from day one."],
  "Green Tree Python": ["Sleeps all day curled in a spiral, wakes to hunt at night.", "Babies are bright yellow or red — they turn green as they grow!"],
  "Rattlesnake": ["Its rattle is made of keratin rings — a new one grows each time it sheds.", "It only rattles to say 'please keep away' — it would rather not meet you!"],
};

// Field Guide progress: which species a kid has met (localStorage)
const GUIDE_KEY = "slw-met-snakes";
export function readMetSnakes() {
  try { return JSON.parse(localStorage.getItem(GUIDE_KEY) || "[]"); } catch (e) { return []; }
}
export function markSnakeMet(theme, from) {
  const sp = snakeSpecies(theme, from);
  const met = readMetSnakes();
  if (!met.includes(sp.name)) {
    met.push(sp.name);
    try { localStorage.setItem(GUIDE_KEY, JSON.stringify(met)); } catch (e) {}
    return { species: sp, isNew: true };
  }
  return { species: sp, isNew: false };
}
export const ALL_SPECIES_COUNT = Object.keys(SNAKE_FACTS_EXTRA).length;

export const BOARD_SIZES = [30, 40, 50, 60, 70, 80, 90, 100];
export const DEFAULT_BOARD_SIZE = 100;

// Scale a 100-square map onto a board of `size` squares (multiples of 10).
// Entries that would collapse onto the same square or fall off the board are dropped.
function scaleMap(map, size) {
  if (size === 100) return map;
  const f = size / 100;
  const out = {};
  const used = new Set();
  // Round 66: keep roughly 100-square density so short boards stay easy to read.
  // 100 uses ~7 of each; scale the count down with board size (min 2).
  const target = Math.max(2, Math.round(Object.keys(map).length * f));
  Object.entries(map)
    .map(([a, b]) => [Number(a), Number(b)])
    .sort((x, y) => x[0] - y[0])
    .forEach(([a, b]) => {
      if (Object.keys(out).length >= target) return;
      const from = Math.max(2, Math.round(a * f));
      const to = Math.max(1, Math.round(b * f));
      if (from >= size || to >= size || from === to || used.has(from) || used.has(to)) return;
      used.add(from);
      used.add(to);
      out[from] = to;
    });
  return out;
}

// Mystery squares only exist on boards big enough to hold them all
function scaledMystery(size) {
  if (size === 100) return MYSTERY;
  if (size < 90) return {};
  const f = size / 100;
  const out = {};
  const used = new Set();
  Object.entries(MYSTERY).forEach(([cell, kind]) => {
    const c = Math.round(Number(cell) * f);
    if (c >= size || used.has(c)) return;
    used.add(c);
    out[c] = kind;
  });
  return out;
}

// Traditional layout for the Classic board — based on the original 19th-century game
THEME_RULES.classic = {
  snakes: { 99: 80, 95: 75, 92: 88, 74: 53, 64: 60, 62: 19, 49: 11, 46: 25, 16: 6 },
  ladders: { 2: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100 },
};

THEME_RULES.party = {
  snakes: { 97: 62, 93: 54, 84: 30, 63: 18, 47: 26, 33: 9 },
  ladders: { 3: 21, 8: 30, 20: 41, 28: 76, 52: 68, 71: 92, 80: 98 },
};

export function themeRules(theme, size = DEFAULT_BOARD_SIZE) {
  const base = THEME_RULES[theme] || THEME_RULES.default;
  if (size === DEFAULT_BOARD_SIZE) return base;
  return { snakes: scaleMap(base.snakes, size), ladders: scaleMap(base.ladders, size) };
}

export function mysteryMap(theme, size = DEFAULT_BOARD_SIZE) {
  if (theme === "classic") return {};
  return scaledMystery(size);
}

// Round 64: which roll is best from the current square. Dice stay fair and random —
// this only advises. Returns { best, note } with best in 1..6.
export function idealRoll(pos, theme = "default", size = DEFAULT_BOARD_SIZE) {
  const { snakes, ladders } = themeRules(theme, size);
  const safe = (r) => {
    if (pos + r > size) return null; // overshoot bounces back — not ideal
    const cell = pos + r;
    if (snakes[cell]) return { r, score: snakes[cell] - cell, kind: "snake" };
    if (ladders[cell]) return { r, score: ladders[cell] - cell + 3, kind: "ladder" };
    return { r, score: 0, kind: "plain" };
  };
  const opts = [1, 2, 3, 4, 5, 6].map(safe);
  const playable = opts.filter(Boolean);
  // Round 70: near the finish, the exact roll to land on the last square wins — recommend it.
  const toFinish = size - pos;
  if (toFinish >= 1 && toFinish <= 6) {
    const f = safe(toFinish);
    if (f && f.kind !== "snake") return { best: toFinish, note: `A ${toFinish} takes you to the finish — you win! 🏆` };
  }
  const ladder = playable.find((o) => o.kind === "ladder");
  if (ladder) return { best: ladder.r, note: `A ${ladder.r} lands on a ladder to ${ladders[pos + ladder.r]}! 🪜` };
  const maxR = playable.length ? Math.max(...playable.map((o) => o.r)) : 0;
  if (maxR === 0) return { best: null, note: "Any roll bounces you back — the finish is very close! 🏁" };
  const plain = playable.filter((o) => o.kind !== "snake");
  if (!plain.length) {
    const least = [...playable].sort((a, b) => b.score - a.score)[0];
    return { best: least.r, note: `A ${least.r} is your safest escape from the snakes! 🐍` };
  }
  const bestPlain = Math.max(...plain.map((o) => o.r));
  const snakeNear = playable.some((o) => o.kind === "snake");
  return {
    best: bestPlain,
    note: snakeNear
      ? `A ${bestPlain} moves you furthest and dodges the snakes! 🏃`
      : `A ${bestPlain} moves you furthest ahead! 🏃`,
  };
}

// Round 63: a compact race standings row shared by the game page and the full-screen
// column. Shows rank movement and a big progress bar so position changes feel exciting.
export function rankChanges(prevPos, players) {
  // prevPos: array of previous positions by player idx
  const order = players.map((p, idx) => ({ p, idx })).sort((a, b) => b.p.pos - a.p.pos);
  const prevOrder = players.map((p, idx) => ({ p: { ...p, pos: prevPos?.[idx] ?? p.pos }, idx })).sort((a, b) => b.p.pos - a.p.pos);
  const cur = new Map(order.map((o, r) => [o.idx, r]));
  const prev = new Map(prevOrder.map((o, r) => [o.idx, r]));
  return players.map((_, idx) => (prev.get(idx) ?? idx) - (cur.get(idx) ?? idx)); // +ve = climbed
}

const DARK_THEME_OVERRIDES = {
  egypt: { surface: "#241A04", cellA: "#4A3810", cellB: "#5C4718", snake: "#F59E0B", ladder: "#FBBF24" },
  japan: { surface: "#2A0E16", cellA: "#521A28", cellB: "#64202F", snake: "#FB7185", ladder: "#FBBF24" },
  brazil: { surface: "#03231A", cellA: "#0B4030", cellB: "#10503C", snake: "#E879F9", ladder: "#FBBF24" },
  arctic: { surface: "#041E2E", cellA: "#0B3850", cellB: "#104764", snake: "#38BDF8", ladder: "#FBBF24" },
  space: { surface: "#0E0B2E", cellA: "#1E1A50", cellB: "#2A2464", snake: "#A5B4FC", ladder: "#FBBF24" },
  safari: { surface: "#2A1503", cellA: "#4E290B", cellB: "#5F3410", snake: "#FB923C", ladder: "#FBBF24" },
  underwater: { surface: "#02201C", cellA: "#093F38", cellB: "#0E5047", snake: "#2DD4BF", ladder: "#FBBF24" },
  classic: { surface: "#3F2D12", cellA: "#5C451C", cellB: "#6B5224", snake: "#4ADE80", ladder: "#FBBF24" },
  party: { surface: "#12021F", cellA: "#2A0A45", cellB: "#371058", snake: "#E879F9", ladder: "#FACC15" },
  umbrella: { surface: "#14102A", cellA: "#2B2450", cellB: "#382F63", snake: "#F472B6", ladder: "#FBBF24" },
  midnight_lake: { surface: "#060B22", cellA: "#101A44", cellB: "#16225A", snake: "#38BDF8", ladder: "#FBBF24" },
};

export function isDarkMode() {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
}

export function themePalette(theme, dark = isDarkMode()) {
  const base = THEMES[theme] || THEMES.egypt;
  if (dark && DARK_THEME_OVERRIDES[base.key]) {
    return { ...base, ...DARK_THEME_OVERRIDES[base.key] };
  }
  return base;
}

export const MYSTERY_META = {
  lucky: { icon: "🎁", title: "Lucky Wind!", body: "+3 steps forward!" },
  freeze: { icon: "🧊", title: "Freeze Breeze!", body: "Skip your next roll!" },
  swap: { icon: "🌀", title: "Cosmic Tornado!", body: "Swap spots with a rival!" },
  shield: { icon: "🛡️", title: "Snake Shield!", body: "Safe from the next snake!" },
  shield_block: { icon: "🛡️", title: "Shield Saved You!", body: "The snake bounced off your shield!" },
  double: { icon: "🎲", title: "Double Roll!", body: "Roll again right away!" },
  teleport: { icon: "🌟", title: "Star Portal!", body: "Teleport to a random square!" },
  reset: { icon: "⏪", title: "Time Twister!", body: "Send a rival back to square 1!" },
};

export const TOKENS = [
  { name: "Ruby Fox", color: "#FF4757", avatar: "🦊" },
  { name: "Panda Zen", color: "#2ED573", avatar: "🐼" },
  { name: "Aqua Otter", color: "#1E90FF", avatar: "🦦" },
  { name: "Sunny Lion", color: "#FFA502", avatar: "🦁" },
  { name: "Violet Owl", color: "#A855F7", avatar: "🦉" },
  { name: "Teal Gecko", color: "#14B8A6", avatar: "🦎" },
  { name: "Rosy Bunny", color: "#F472B6", avatar: "🐰" },
  { name: "Cobalt Crane", color: "#3B82F6", avatar: "🦢" },
  { name: "Amber Badger", color: "#B45309", avatar: "🦡" },
  { name: "Crimson Jaguar", color: "#DC2626", avatar: "🐆" },
];

export const EXTRA_BOT_NAMES = [
  { name: "Aurora Bot", country: "❄️" },
  { name: "Rocket Bot", country: "🚀" },
  { name: "Safari Bot", country: "🦒" },
  { name: "Reef Bot", country: "🌊" },
  { name: "Carnival Bot", country: "🎉" },
  { name: "Sakura Bot", country: "🌸" },
  { name: "Oasis Bot", country: "🏜️" },
  { name: "Glacier Bot", country: "🧊" },
  { name: "Comet Bot", country: "☄️" },
];

export const ALL_BOT_NAMES = [
  { name: "Pharaoh Bot", country: "🇪🇬" },
  { name: "Ninja Bot", country: "🇯🇵" },
  { name: "Samba Bot", country: "🇧🇷" },
  ...EXTRA_BOT_NAMES,
];

export const BOT_NAMES = ALL_BOT_NAMES;

export const THEMES = {
  egypt: {
    key: "egypt",
    name: "Sunken Pharaoh Dunes",
    place: "Egypt",
    flag: "🇪🇬",
    accent: "#F59E0B",
    secondary: "#D97706",
    surface: "#FFFBEB",
    cellA: "#FEF3C7",
    cellB: "#FDE68A",
    snake: "#B45309",
    ladder: "#92400E",
    badge: "Golden Scarab & Oasis Ladders",
    mascot: "🐫",
    image: "https://images.unsplash.com/photo-1678038592327-c5730737f867?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMjV8MHwxfHNlYXJjaHw0fHxlZ3lwdCUyMHB5cmFtaWRzJTIwZGVzZXJ0JTIwc3Vuc2V0fGVufDB8fHx8MTc5ODMxNTY3M3ww&ixlib=rb-4.1.0&q=85",
  },
  japan: {
    key: "japan",
    name: "Sakura Torii Summit",
    place: "Japan",
    flag: "🇯🇵",
    accent: "#F43F5E",
    secondary: "#BE123C",
    surface: "#FFF1F2",
    cellA: "#FFE4E6",
    cellB: "#FECDD3",
    snake: "#9F1239",
    ladder: "#92400E",
    badge: "Bonsai Ladders & Dragon Slides",
    mascot: "🐉",
    image: "https://images.unsplash.com/photo-1617599137346-98e7c279ebe6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1ODR8MHwxfHNlYXJjaHwyfHxqYXBhbiUyMGt5b3RvJTIwc2hyaW5lJTIwc2FrdXJhfGVufDB8fHx8MTc5ODMxNTY3M3ww&ixlib=rb-4.1.0&q=85",
  },
  brazil: {
    key: "brazil",
    name: "Amazonian Emerald Canopy",
    place: "Brazil",
    flag: "🇧🇷",
    accent: "#10B981",
    secondary: "#047857",
    surface: "#ECFDF5",
    cellA: "#D1FAE5",
    cellB: "#A7F3D0",
    snake: "#065F46",
    ladder: "#92400E",
    badge: "Vine Swings & Anaconda Slides",
    mascot: "🦜",
    image: "https://images.pexels.com/photos/9553184/pexels-photo-9553184.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
};

THEMES.arctic = {
  key: "arctic",
  name: "Frozen Aurora Peaks",
  place: "Arctic",
  flag: "❄️",
  accent: "#38BDF8",
  secondary: "#0284C7",
  surface: "#F0F9FF",
  cellA: "#E0F2FE",
  cellB: "#BAE6FD",
  snake: "#0369A1",
  ladder: "#92400E",
  badge: "Glacial Ladders & Polar Slide Run",
  mascot: "🐧",
  image: "https://images.unsplash.com/photo-1517928260182-5688aead3066?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1OTV8MHwxfHNlYXJjaHw0fHxhdXJvcmElMjBib3JlYWxpcyUyMHBvbGFyJTIwaWNlfGVufDB8fHx8MTc5ODMxOTkxMHww&ixlib=rb-4.1.0&q=85",
};
THEMES.space = {
  key: "space",
  name: "Cosmic Rocket Run",
  place: "Space",
  flag: "🚀",
  accent: "#4338CA",
  secondary: "#312E81",
  surface: "#EEF2FF",
  cellA: "#E0E7FF",
  cellB: "#C7D2FE",
  snake: "#1E1B4B",
  ladder: "#92400E",
  badge: "Rocket Launchers & Comet Slides",
  mascot: "👾",
  image: "https://images.unsplash.com/photo-1747422337031-d936b035401a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzh8MHwxfHNlYXJjaHwxfHxyb2NrZXQlMjBwbGFuZXRzJTIwc3BhY2UlMjBzdGFyc3xlbnwwfHx8fDE3OTgzMTk5MTB8MA&ixlib=rb-4.1.0&q=85",
};
THEMES.safari = {
  key: "safari",
  name: "Savanna Sunset Trek",
  place: "Safari",
  flag: "🌍",
  accent: "#FB923C",
  secondary: "#EA580C",
  surface: "#FFF7ED",
  cellA: "#FFEDD5",
  cellB: "#FED7AA",
  snake: "#C2410C",
  ladder: "#92400E",
  badge: "Giraffe Heights & Python Slides",
  mascot: "🦒",
  image: "https://images.unsplash.com/photo-1523805009345-7448845a9e53?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NjV8MHwxfHNlYXJjaHw0fHxzYWZhcmklMjBzYXZhbm5hJTIwc3Vuc2V0JTIwd2lsZGxpZmV8ZW58MHx8fHwxNzk4MzE5OTEwfDA&ixlib=rb-4.1.0&q=85",
};

THEMES.underwater = {
  key: "underwater",
  name: "Underwater Reef Kingdom",
  place: "Underwater",
  flag: "🌊",
  accent: "#14B8A6",
  secondary: "#0D9488",
  surface: "#F0FDFA",
  cellA: "#CCFBF1",
  cellB: "#99F6E4",
  snake: "#0F766E",
  ladder: "#92400E",
  badge: "Coral Ladders & Octopus Slides",
  mascot: "🐙",
  image: "https://images.pexels.com/photos/20443161/pexels-photo-20443161.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
};

THEMES.classic = {
  key: "classic",
  name: "Classic Family Board",
  place: "Classic",
  flag: "🎲",
  accent: "#DC2626",
  secondary: "#1D4ED8",
  surface: "#FEFCE8",
  cellA: "#FEF9C3",
  cellB: "#FDE68A",
  snake: "#16A34A",
  ladder: "#92400E",
  badge: "The Original — Green Snakes & Wooden Ladders",
  mascot: "🎲",
  image: "https://images.unsplash.com/photo-1642056447310-b2163a0218b8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzF8MHwxfHNlYXJjaHwxfHxzbmFrZXMlMjBsYWRkZXJzJTIwYm9hcmQlMjBnYW1lfGVufDB8fHx8MTc5ODQ3NDM2OHww&ixlib=rb-4.1.0&q=85",
};

THEMES.party = {
  key: "party",
  name: "Party Lights Disco Night",
  place: "Party",
  flag: "🎉",
  accent: "#D946EF",
  secondary: "#A21CAF",
  surface: "#FAF5FF",
  cellA: "#F3E8FF",
  cellB: "#E9D5FF",
  snake: "#A21CAF",
  ladder: "#CA8A04",
  badge: "Glow Ladders & Disco Slides",
  mascot: "🪩",
  darkSurface: true, // dark only in the app's own dark mode
  image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?crop=entropy&cs=srgb&fm=jpg&q=85&w=940",
};

// Round 174: Midnight Lake Splash — a moonlit lake at night: rope swings, inflatable
// rings, lily pads, frogs, fireflies and a wooden jetty. Water snakes + jetty/pool ladders.
THEMES.midnight_lake = {
  key: "midnight_lake",
  name: "Midnight Lake Splash",
  place: "Midnight Lake",
  flag: "🌙",
  accent: "#6366F1",
  secondary: "#0EA5E9",
  surface: "#0B1533",
  cellA: "#16224D",
  cellB: "#1D2E63",
  snake: "#38BDF8",
  ladder: "#FBBF24",
  badge: "Jetty Ladders & Water-Snake Slides",
  mascot: "🐸",
  darkSurface: true,
  image: "https://images.unsplash.com/photo-1439066615861-d1af74d74000?crop=entropy&cs=srgb&fm=jpg&q=85&w=940",
};

// Round 110: Umbrella Skies — an original world inspired by Edwardian London rooftops:
// flying umbrellas, kites, chimney sweeps' brushes, a carousel and sugar-spoon sparkles.
// Soft sky blues and pinks. Ladders feel like flying umbrellas and kite strings.
THEMES.umbrella = {
  key: "umbrella",
  name: "Umbrella Skies",
  place: "London Rooftops",
  flag: "☂️",
  accent: "#60A5FA",
  secondary: "#F472B6",
  surface: "#EFF6FF",
  cellA: "#DBEAFE",
  cellB: "#FCE7F3",
  snake: "#BE185D",
  ladder: "#2563EB",
  badge: "Flying Umbrellas & Kite-String Ladders",
  mascot: "☂️",
  image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?crop=entropy&cs=srgb&fm=jpg&q=85&w=940",
};

export const COUNTRIES = ["🌍", "🇪🇬", "🇯🇵", "🇧🇷", "🇺🇸", "🇬🇧", "🇮🇳", "🇦🇺", "🇨🇦", "🇫🇷", "🇩🇪", "🇪🇸", "🇲🇽", "🇰🇷", "🇿🇦", "🇳🇴"];
export const AVATARS = ["🦊", "🐼", "🦦", "🦁", "🐸", "🐯", "🐨", "🦄", "🐙", "🦖", "🐧", "🐵"];

// Coin shop: more coins = more avatar styles to customise with
export const AVATAR_SHOP = [
  { emoji: "🦊", price: 0 }, { emoji: "🐼", price: 0 }, { emoji: "🦦", price: 0 }, { emoji: "🦁", price: 0 },
  { emoji: "🐸", price: 0 }, { emoji: "🐯", price: 0 }, { emoji: "🐨", price: 0 }, { emoji: "🦄", price: 0 },
  { emoji: "🐙", price: 0 }, { emoji: "🦖", price: 0 }, { emoji: "🐧", price: 0 }, { emoji: "🐵", price: 0 },
  { emoji: "🐲", price: 20 }, { emoji: "🤖", price: 20 }, { emoji: "👽", price: 25 },
  { emoji: "🐳", price: 25 }, { emoji: "🦋", price: 30 }, { emoji: "🦩", price: 30 },
  { emoji: "🦔", price: 30 }, { emoji: "🦉", price: 40 }, { emoji: "🐢", price: 40 },
  { emoji: "🦀", price: 40 }, { emoji: "🐬", price: 50 }, { emoji: "🦕", price: 50 },
  { emoji: "🪩", price: 60 }, { emoji: "🎸", price: 60 }, { emoji: "🚀", price: 75 },
  { emoji: "👑", price: 100 }, { emoji: "🏆", price: 120 }, { emoji: "💎", price: 150 },
];

export function rollPath(start, roll, size = DEFAULT_BOARD_SIZE) {
  const target = start + roll;
  const path = [];
  for (let i = start + 1; i <= Math.min(target, size); i++) path.push(i);
  if (target > size) {
    const back = size - (target - size);
    for (let i = size - 1; i >= back; i--) path.push(i);
  }
  return path;
}

export function applyRoll(players, idx, roll, theme = "default", size = DEFAULT_BOARD_SIZE) {
  const { snakes, ladders } = themeRules(theme, size);
  const mystery = mysteryMap(theme, size);
  const events = [];
  const p = players[idx];
  p.rolls = (p.rolls || 0) + 1;
  const path = rollPath(p.pos, roll, size);
  let landing = path.length ? path[path.length - 1] : p.pos;
  if (p.pos + roll > size) events.push({ type: "bounce", message: "Too big! Bounced back!" });
  p.pos = landing;

  const checkCell = (cell) => {
    if (snakes[cell]) {
      if (p.shield) {
        p.shield = false;
        events.push({ type: "shield_block", message: "Snake Shield saved you!" });
        return cell;
      }
      events.push({ type: "snake", from: cell, to: snakes[cell], message: SNAKE_MSG });
      return snakes[cell];
    }
    if (ladders[cell]) {
      events.push({ type: "ladder", from: cell, to: ladders[cell], message: LADDER_MSG });
      return ladders[cell];
    }
    return cell;
  };

  landing = checkCell(landing);
  p.pos = landing;

  if (mystery[landing] && landing !== size) {
    const kind = mystery[landing];
    if (kind === "lucky") {
      events.push({ type: "lucky", message: "Lucky Wind! +3 steps forward!" });
      landing = Math.min(size, landing + 3);
      landing = checkCell(landing);
      p.pos = landing;
    } else if (kind === "freeze") {
      p.frozen = true;
      events.push({ type: "freeze", message: "Freeze Breeze! Skip your next roll!" });
    } else if (kind === "swap" && players.length > 1) {
      const others = players.map((_, i) => i).filter((i) => i !== idx);
      const j = others[Math.floor(Math.random() * others.length)];
      const tmp = players[j].pos;
      players[j].pos = p.pos;
      p.pos = tmp;
      events.push({ type: "swap", message: `Cosmic Tornado! Swapped spots with ${players[j].name}!` });
    } else if (kind === "reset" && players.length > 1) {
      events.push({ type: "reset_pending", message: `⏪ Time Twister! ${p.name} may send a rival back to square 1!` });
    } else if (kind === "shield") {
      p.shield = true;
      events.push({ type: "shield", message: "Snake Shield! Protected from the next snake!" });
    } else if (kind === "double") {
      events.push({ type: "double", message: "Double Roll! Roll again right away!" });
    } else if (kind === "teleport") {
      const dest = 1 + Math.floor(Math.random() * (size - 1));
      let final = dest;
      if (snakes[dest]) {
        if (p.shield) {
          p.shield = false;
          events.push({ type: "shield_block", message: "Snake Shield saved you from a snake at the portal exit!" });
        } else {
          events.push({ type: "snake", from: dest, to: snakes[dest], message: SNAKE_MSG });
          final = snakes[dest];
        }
      } else if (ladders[dest]) {
        events.push({ type: "ladder", from: dest, to: ladders[dest], message: LADDER_MSG });
        final = ladders[dest];
      }
      events.push({ type: "teleport", to: final, message: `Star Portal! Teleported to square ${final}!` });
      p.pos = final;
    }
  }

  const winner = p.pos === size;
  if (winner) events.push({ type: "win", message: `${p.name} reached the Golden Trophy!` });

  const doubleTurn = events.some((e) => e.type === "double");
  let next = idx;
  if (!winner && !doubleTurn) {
    next = (idx + 1) % players.length;
    for (let k = 0; k < players.length; k++) {
      if (players[next].frozen) {
        players[next].frozen = false;
        events.push({ type: "frozen_skip", message: `${players[next].name} is frozen and skips a turn!` });
        next = (next + 1) % players.length;
      } else break;
    }
  }

  const idxPath = rollPath(path.length ? path[path.length - 1] : p.pos, 0, size);
  const trace = [];
  for (const ev of events) {
    if (ev.type === "snake" || ev.type === "ladder") {
      trace.push({ kind: ev.type, from: ev.from, to: ev.to });
      idxPath.push(ev.to);
    } else if (ev.type === "reset" || ev.type === "reset_pending") {
      trace.push({ kind: "reset", to: 1 });
    } else if (ev.type === "teleport") {
      trace.push({ kind: "teleport", to: ev.to });
      idxPath.push(ev.to);
    } else if (ev.type === "lucky") {
      const dest = idxPath[idxPath.length - 1];
      trace.push({ kind: "walk", to: dest });
    }
  }
  return { events, path, next, winner, idxPath, trace };
}

export const delay = (ms) => new Promise((r) => setTimeout(r, ms));

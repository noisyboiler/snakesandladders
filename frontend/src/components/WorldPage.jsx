import { useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { THEMES, themeRules, MYSTERY, MYSTERY_META } from "../gameLogic";
import { Header, Marquee } from "./Chrome";
import { BoardSvg } from "./BoardSvg";
import { sfx, setMuted, isMuted } from "../sounds";
import { useDarkMode } from "../useDarkMode";
import { themePalette } from "../gameLogic";
import { useState } from "react";
import { Play, ArrowLeft } from "lucide-react";

const DOMAIN = "https://snakesandladders.world";

const WORLD_COPY = {
  egypt: {
    intro: "Play snakes and ladders in ancient Egypt! Race across the Sunken Pharaoh Dunes board past golden scarabs and oasis ladders. Climb the magic ladders toward the pharaoh's treasure, but watch out — desert serpents guard the final squares before the Golden Trophy.",
    tips: ["The longest ladder waits on square 28 — land there to leap to 84!", "Golden scarab mystery squares can freeze, swap or shield you.", "Two snakes guard squares 95 and 98: roll carefully near the top!"],
  },
  japan: {
    intro: "Play snakes and ladders under the cherry blossoms of Japan! The Sakura Torii Summit board winds past bonsai ladders and dragon slides. Climb through the pink petals to the shrine at square 100 and claim the Golden Trophy before the dragons send you tumbling.",
    tips: ["Square 71 hides a ladder straight to 91 — the ninja's shortcut!", "Dragon slides near the summit make the last rows extra exciting.", "Mystery squares can swap you with a rival right at the finish!"],
  },
  brazil: {
    intro: "Play snakes and ladders deep in the Amazon rainforest of Brazil! Swing on vine ladders through the Amazonian Emerald Canopy and dodge anaconda slides on your way to the Golden Trophy. The toucans are cheering for you!",
    tips: ["Vine ladders on squares 20 and 28 can catapult you into the canopy.", "Anacondas near the top rows love to slide you back down!", "A snake shield from a mystery square blocks one slippery slide."],
  },
  arctic: {
    intro: "Play snakes and ladders beneath the northern lights! The Frozen Aurora Peaks board is an icy adventure with glacial ladders and polar slide runs. Bundle up, roll the dice, and race a penguin friend to the Golden Trophy at the summit.",
    tips: ["The Arctic board has its own snake and ladder layout — square 78 climbs to 97!", "Polar slides start at square 99, the very edge of victory.", "Freeze Breeze mystery squares fit the frosty theme perfectly!"],
  },
  space: {
    intro: "Play snakes and ladders in outer space! Blast off on the Cosmic Rocket Run board where rocket launchers replace ladders and comet slides replace snakes. Race across the galaxy, square by square, to plant your flag on square 100.",
    tips: ["Square 82 is a rocket straight to square 100 — the ultimate launch!", "Comet slides lurk at squares 86, 93 and 97.", "Lucky Wind mystery squares give +3 steps of hyperdrive!"],
  },
  safari: {
    intro: "Play snakes and ladders on an African safari! The Savanna Sunset Trek board takes you past giraffe heights and python slides as the sun sets over the savanna. The lions are watching — can you reach the Golden Trophy first?",
    tips: ["Giraffe heights on square 30 stretch all the way to 82!", "Pythons near squares 89, 94 and 96 guard the finish line.", "Tornado swap mystery squares can trade your spot with the leader!"],
  },
  underwater: {
    intro: "Play snakes and ladders under the sea! Dive into the Underwater Reef Kingdom board where coral ladders carry you past clownfish and sea turtles, and slippery octopus tentacles slide you back into the deep. Swim square by square to the sunken Golden Trophy!",
    tips: ["The coral ladder on square 77 rises all the way to 96 — one roll from glory!", "Octopus tentacles guard squares 85, 91 and 99: the reef's trickiest stretch.", "Star Portal mystery squares can teleport you anywhere in the ocean!"],
  },
  classic: {
    intro: "Play snakes and ladders just like the original family board game! The Classic Family Board keeps it timeless — warm cream squares, bright green snakes and honest wooden ladders, exactly how generations have played around the kitchen table. No mystery squares, no tricks — just the pure traditional race to square 100 and the Golden Trophy.",
    tips: ["The famous square-28 ladder climbs all the way to 84 — the classic shortcut!", "Watch for the big green snakes on 99, 95 and 92 guarding the top rows.", "This board uses the traditional layout with no mystery squares — pure snakes and ladders."],
  },
  party: {
    intro: "Play snakes and ladders under the party lights! The Party Lights Disco Night board glows in neon purples and pinks — climb the glow-stick ladders toward the disco-ball trophy, but watch out for the disco slides that sweep you off the dance floor. The Green Tree Pythons have coiled into party loops, and a Rattlesnake is shaking its tail like a maraca!",
    tips: ["The glow ladder on square 28 stretches all the way to 76 — the DJ's shortcut!", "Square 80 climbs to 98: one roll from the Golden Trophy!", "Disco slides guard squares 93 and 97 — the last row is a real dance-off!"],
  },
};

function setMeta(name, content, attr = "name") {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function WorldPage() {
  const { key } = useParams();
  const theme = THEMES[key];
  const [muted, setMutedState] = useState(isMuted());
  const [dark, toggleDark] = useDarkMode();
  const copy = WORLD_COPY[key];
  const palette = themePalette(key);

  useEffect(() => {
    if (!theme) return;
    const title = `${theme.place} Snakes and Ladders — ${theme.name} | Snakes & Ladders World Game`;
    const desc = `Play the free online ${theme.place} snakes and ladders board! ${theme.badge}, mystery squares, interactive dice shaker. Child-friendly fun on the ${theme.name} board.`;
    document.title = title;
    setMeta("description", desc);
    setMeta("og:title", title, "property");
    setMeta("og:description", desc, "property");
    setMeta("og:url", `${DOMAIN}/world/${key}`, "property");
    let link = document.querySelector('link[rel="canonical"]');
    if (link) link.setAttribute("href", `${DOMAIN}/world/${key}`);
    return () => {
      document.title = "Snakes and Ladders World Game — Play the Classic Board Game Online";
      if (link) link.setAttribute("href", `${DOMAIN}/`);
    };
  }, [key, theme]);

  const previewPlayers = useMemo(() => ([
    { name: "Ruby Fox", avatar: "🦊", color: "#FF4757", pos: 37, country: "🌍" },
    { name: "Aqua Otter", avatar: "🦦", color: "#1E90FF", pos: 58, country: "🌍" },
  ]), []);

  if (!theme) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex items-center justify-center">
        <div className="text-center">
          <div className="font-display font-extrabold text-2xl mb-4">This world is still on the map maker's desk!</div>
          <Link to="/" className="toy-btn rounded-xl bg-amber-400 px-6 py-3 font-display font-bold inline-block">Back to the game</Link>
        </div>
      </div>
    );
  }

  const rules = themeRules(key);
  const snakeCount = Object.keys(rules.snakes).length;
  const ladderCount = Object.keys(rules.ladders).length;
  const mysteryCount = key === "classic" ? 0 : Object.keys(MYSTERY).length;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": `${theme.place} Snakes and Ladders — ${theme.name}`,
    "description": copy.intro,
    "url": `${DOMAIN}/world/${key}`,
    "isPartOf": { "@type": "WebSite", "name": "Snakes & Ladders World Game", "url": `${DOMAIN}/` },
  };

  return (
    <div className="min-h-screen bg-[#FFFDF7]">
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      <Header user={null} muted={muted} onToggleMute={() => { const m = !muted; setMutedState(m); setMuted(m); if (!m) sfx.click(); }} onLogout={() => {}} onProfile={() => { window.location.href = "/"; }} dark={dark} onToggleDark={toggleDark} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12" data-testid="world-page">
        <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-slate-600 hover:text-slate-900 mb-8" data-testid="world-back-link">
          <ArrowLeft size={18} /> All worlds
        </Link>
        <div className="grid lg:grid-cols-2 gap-10 items-start">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-block bg-slate-900 text-amber-300 font-display font-bold text-xs tracking-[0.25em] uppercase px-4 py-2 rounded-full mb-5">
              {theme.flag} World Board · Free Online Game
            </span>
            <h1 className="font-display font-extrabold tracking-tight leading-tight text-3xl sm:text-4xl lg:text-5xl mb-5">
              {theme.place} Snakes and Ladders
            </h1>
            <p className="text-base sm:text-lg text-slate-600 font-medium mb-6">{copy.intro}</p>
            <div className="flex flex-wrap gap-3 mb-8">
              <Link to="/" data-testid="world-play-button" className="toy-btn rounded-2xl bg-amber-400 px-6 py-3.5 font-display font-bold text-lg hover:bg-slate-900 hover:text-white flex items-center gap-2">
                <Play size={20} /> Play the {theme.place} Board
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { n: ladderCount, label: "Magic Ladders" },
                { n: snakeCount, label: theme.key === "space" ? "Comet Slides" : theme.key === "arctic" ? "Polar Slides" : theme.key === "underwater" ? "Octopus Slides" : theme.key === "safari" ? "Python Slides" : theme.key === "party" ? "Disco Slides" : "Snakes" },
                { n: mysteryCount, label: "Mystery Squares" },
              ].map((s) => (
                <div key={s.label} className="border-[3px] border-slate-900 rounded-2xl bg-white p-4 text-center" data-testid={`stat-card-${s.label.replace(/\s+/g, "-").toLowerCase()}`}>
                  <div className="font-display font-extrabold text-3xl" style={dark ? { color: "#FBBF24" } : { color: palette.snake }}>{s.n}</div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-slate-600">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="border-[3px] border-slate-900 rounded-2xl bg-white p-5 shadow-[0_6px_0_0_rgba(15,23,42,0.9)] mb-8">
              <h2 className="font-display font-bold text-lg mb-3">Explorer tips for {theme.name}</h2>
              <ul className="space-y-2">
                {copy.tips.map((tip, i) => (
                  <li key={i} className="flex gap-2 font-medium text-slate-700 text-sm sm:text-base"><span>{theme.mascot}</span>{tip}</li>
                ))}
              </ul>
            </div>
            <div className="border-[3px] border-slate-900 rounded-2xl bg-amber-50 p-5 shadow-[0_6px_0_0_rgba(15,23,42,0.9)]">
              <h2 className="font-display font-bold text-lg mb-2">How to play</h2>
              <p className="font-medium text-slate-700 text-sm sm:text-base">
                Tap and hold the big dice to charge your roll, then release when the GO banner lights up. Race to square 100 — climb {theme.badge.toLowerCase()} and dodge the slides{key === "classic" ? " — no mystery squares, just the pure traditional race" : `, and grab mystery surprises like ${Object.values(MYSTERY_META).slice(0, 2).map((m) => m.title).join(" and ")}`} on the way to the Golden Trophy. Play against friendly bots, pass-and-play with family, or match with a player worldwide!
              </p>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}>
            <div className="border-[4px] border-slate-900 rounded-3xl p-4 shadow-[0_10px_0_0_rgba(15,23,42,0.9)]" style={{ background: palette.surface }} data-testid="world-board-preview">
              <div className="flex items-center justify-between px-1 pb-2">
                <span className="font-display font-bold text-xs tracking-widest uppercase" style={{ color: "#0F172A" }}>{theme.name}</span>
                <span className="font-mono-micro text-[10px]" style={{ color: "#475569" }}>{theme.flag} {theme.place}</span>
              </div>
              <BoardSvg theme={key} players={previewPlayers} />
            </div>
          </motion.div>
        </div>
      </main>
      <Marquee items={["Roll The Dice", "Climb The Ladders", "Dodge The Snakes", `${theme.flag} ${theme.place} Board`, "Reach Square 100", "Win The Golden Trophy", "Free To Play", "Kids Playing Worldwide"]} />
      <footer className="border-t-[3px] border-slate-900 bg-slate-900 text-white py-8 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-sm text-slate-400 font-semibold">
          <Link to="/" className="text-amber-300 hover:text-amber-200 font-display font-bold">Snakes &amp; Ladders · Uniting The World</Link>
          <span className="mx-2">·</span> Nine worlds, one golden trophy
        </div>
      </footer>
    </div>
  );
}

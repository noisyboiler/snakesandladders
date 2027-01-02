import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Header, Marquee } from "./Chrome";
import { sfx, setMuted, isMuted } from "../sounds";
import { useDarkMode } from "../useDarkMode";
import { ArrowLeft, HeartHandshake } from "lucide-react";

const RULES = [
  {
    icon: "😊",
    title: "Be kind",
    body: "Everyone here is a kid having fun. Use friendly phrases, celebrate good rolls, and never make another player feel bad — even when the snakes get them!",
  },
  {
    icon: "🎲",
    title: "Play fair",
    body: "The dice decides! No trying to cheat, no bots pretending to be kids, and no asking others to lose on purpose. Fair games are the fun games.",
  },
  {
    icon: "🤝",
    title: "Respect other players",
    body: "Players come from all over the world. Every flag, name and avatar is welcome here. If someone declines your invite, smile and find another match.",
  },
  {
    icon: "🔒",
    title: "Keep your secrets safe",
    body: "Never share your real name, school, address or passwords with other players. Your explorer name and avatar are all anyone needs to know!",
  },
  {
    icon: "🏆",
    title: "Win with grace, lose with a smile",
    body: "Say \"Good game!\" at the end of every match. There's always a rematch, and next week the World Cup could be yours.",
  },
  {
    icon: "🚫",
    title: "What gets a player removed",
    body: "Being mean, trying to trick others, or breaking these rules can get a player removed from online games and the leaderboard. Parents can report concerns on the Contact page.",
  },
];

export function FairPlayPage() {
  const [muted, setMutedState] = useState(isMuted());
  const [dark, toggleDark] = useDarkMode();

  useEffect(() => {
    document.title = "Fair Play Rules | Snakes & Ladders World Game";
    return () => {
      document.title = "Snakes and Ladders World Game — Play the Classic Board Game Online";
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFDF7]">
      <Header user={null} muted={muted} onToggleMute={() => { const m = !muted; setMutedState(m); setMuted(m); if (!m) sfx.click(); }} onLogout={() => {}} onProfile={() => { window.location.href = "/"; }} dark={dark} onToggleDark={toggleDark} />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12" data-testid="fair-play-page">
        <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-slate-600 hover:text-slate-900 mb-8" data-testid="fairplay-back-link">
          <ArrowLeft size={18} /> Back to the game
        </Link>
        <span className="inline-flex items-center gap-2 bg-slate-900 text-amber-300 font-display font-bold text-xs tracking-[0.25em] uppercase px-4 py-2 rounded-full mb-5">
          <HeartHandshake size={14} /> Our Game Rules
        </span>
        <h1 className="font-display font-extrabold tracking-tight text-3xl sm:text-4xl mb-3">Fair Play Rules</h1>
        <p className="text-base sm:text-lg text-slate-600 font-medium mb-10">
          Six simple rules that keep the world board friendly for every explorer. By playing, you promise to follow them!
        </p>
        <div className="grid sm:grid-cols-2 gap-5">
          {RULES.map((r, i) => (
            <div key={i} className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_6px_0_0_rgba(15,23,42,0.9)]" data-testid={`rule-card-${i}`}>
              <div className="text-4xl mb-3">{r.icon}</div>
              <h2 className="font-display font-bold text-xl mb-2">{r.title}</h2>
              <p className="font-medium text-slate-700 text-sm sm:text-base leading-relaxed">{r.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex gap-3 flex-wrap">
          <Link to="/privacy" className="toy-btn rounded-xl bg-white px-5 py-2.5 font-display font-bold text-sm hover:bg-slate-900 hover:text-white" data-testid="fairplay-privacy-link">Privacy</Link>
          <Link to="/data-protection" className="toy-btn rounded-xl bg-white px-5 py-2.5 font-display font-bold text-sm hover:bg-slate-900 hover:text-white" data-testid="fairplay-data-link">Data Protection</Link>
          <Link to="/contact" className="toy-btn rounded-xl bg-white px-5 py-2.5 font-display font-bold text-sm hover:bg-slate-900 hover:text-white" data-testid="fairplay-contact-link">Contact Us</Link>
          <Link to="/" className="toy-btn rounded-xl bg-amber-400 px-5 py-2.5 font-display font-bold text-sm hover:bg-slate-900 hover:text-white" data-testid="fairplay-play-link">I Promise — Let's Play!</Link>
        </div>
      </main>
      <Marquee items={["Be Kind", "Play Fair", "Respect Everyone", "Good Game!", "Kids From Every Country", "One Golden Trophy"]} />
    </div>
  );
}

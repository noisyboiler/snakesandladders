import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Header } from "./Chrome";
import { sfx, setMuted, isMuted } from "../sounds";
import { useDarkMode } from "../useDarkMode";
import { ArrowLeft, Heart, Globe2, ShieldCheck, Trophy, Palette } from "lucide-react";

const VALUES = [
  {
    icon: Globe2,
    color: "bg-emerald-200",
    title: "Uniting the world",
    text: "This game's heart is bringing people together. Real human beings from every country play the same board, share the same fun, and become friends across the world.",
  },
  {
    icon: Heart,
    color: "bg-rose-200",
    title: "Real people, real friendship",
    text: "Behind every player is a real person in another place. Rolling dice together, sending cheers, and making friends from far away is what makes this special.",
  },
  {
    icon: ShieldCheck,
    color: "bg-sky-200",
    title: "Kept safe for kids",
    text: "Children can only send friendly preset messages — no free typing. A parent switch can turn messaging off, a grown-up check guards sign-in, and everyone plays as a fun cartoon avatar.",
  },
  {
    icon: Trophy,
    color: "bg-amber-200",
    title: "Fair play for everyone",
    text: "Only wins against robots and in World Matches count toward rankings and records, so friendly games on the same device stay just for fun. Everyone plays by the same fair rules.",
  },
  {
    icon: Palette,
    color: "bg-purple-200",
    title: "Supporting artists & creators",
    text: "We believe the people who make art, music and games deserve to be treated well. That's why we've chosen not to offer Facebook or Instagram sign-in — we disagree with how Meta's fees and taxes treat artists and creators.",
  },
];

export function ValuesPage() {
  const [muted, setMutedState] = useState(isMuted());
  const [dark, toggleDark] = useDarkMode();

  useEffect(() => {
    document.title = "Our Values | Snakes & Ladders World Game";
    return () => {
      document.title = "Snakes and Ladders World Game — Play the Classic Board Game Online";
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFDF7]">
      <Header user={null} muted={muted} onToggleMute={() => { const m = !muted; setMutedState(m); setMuted(m); if (!m) sfx.click(); }} onLogout={() => {}} onProfile={() => { window.location.href = "/"; }} dark={dark} onToggleDark={toggleDark} />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12" data-testid="values-page">
        <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-slate-600 hover:text-slate-900 mb-8" data-testid="values-back-link">
          <ArrowLeft size={18} /> Back to the game
        </Link>
        <span className="inline-flex items-center gap-2 bg-slate-900 text-amber-300 font-display font-bold text-xs tracking-[0.25em] uppercase px-4 py-2 rounded-full mb-5">
          💛 Our Values
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl mb-3" data-testid="values-title">What this game stands for</h1>
        <p className="font-semibold text-slate-600 mb-8">
          Snakes &amp; Ladders World Game is more than a board game. Here's what we believe in, in plain words.
        </p>
        <div className="space-y-4">
          {VALUES.map((v, i) => {
            const Icon = v.icon;
            return (
              <div key={i} className="border-[3px] border-slate-900 rounded-2xl bg-white p-5 flex items-start gap-4 shadow-[0_4px_0_0_rgba(15,23,42,0.9)]" data-testid={`value-card-${i}`}>
                <div className={`w-11 h-11 rounded-xl border-[3px] border-slate-900 ${v.color} flex items-center justify-center shrink-0`}>
                  <Icon size={22} className="text-slate-900" />
                </div>
                <div>
                  <div className="font-display font-bold text-lg mb-1">{v.title}</div>
                  <p className="font-medium text-slate-600 text-sm leading-relaxed">{v.text}</p>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-sm font-semibold text-slate-500 text-center">
          Thanks for playing and for being part of a friendlier world. 🌍🎲
        </p>
      </main>
    </div>
  );
}

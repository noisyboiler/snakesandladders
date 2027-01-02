import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Header, Marquee } from "./Chrome";
import { sfx, setMuted, isMuted } from "../sounds";
import { useDarkMode } from "../useDarkMode";
import { ArrowLeft, ShieldCheck, Lock } from "lucide-react";

const PRIVACY_SECTIONS = [
  {
    title: "Who we are",
    body: "Snakes & Ladders World Game is a free, child-friendly online board game. You can play instantly as a guest, or sign in with Google or an email magic link to save trophies and appear on the worldwide leaderboard.",
  },
  {
    title: "What we collect",
    list: [
      "Account basics when you sign in: your name and email address (from Google, or the email you type for a magic link), and a profile picture if Google provides one.",
      "Game activity: wins, best rolls, world badges, daily streak stars, and the avatar and country flag you choose for the leaderboard.",
      "Online play: your chosen display name, avatar and flag are shown to other players in the online list, live games and leaderboards.",
      "Device preferences stored only on your device: sound on/off, dark theme, and your badge choices.",
    ],
  },
  {
    title: "What we never do",
    list: [
      "We never ask kids for passwords, addresses, phone numbers or payment details.",
      "We never sell or share personal information with advertisers.",
      "There is no free-text chat. Online messages are preset friendly phrases only, and parents can turn them off completely in the Trophy Case.",
      "We do not show third-party advertisements.",
    ],
  },
  {
    title: "Analytics",
    body: "We use Google Tag Manager to understand how many people visit and play (for example, page visits). This helps us keep the game fun and working well. We do not use analytics to build advertising profiles.",
  },
  {
    title: "Cookies",
    body: "We use one sign-in cookie so you stay signed in for up to 7 days. It contains no personal details by itself and is removed when you sign out. Game preferences like theme and sound are kept in your browser's local storage on your own device.",
  },
  {
    title: "Voice rolling",
    body: "You can optionally turn on \"voice rolling\" to say \"roll\" or \"shake\" to roll the dice on your own turn. It is OFF by default. When you switch it on, your browser asks for microphone permission and only listens while it's your turn — it stops when the game ends or you turn it off. We never record or store your voice. Some browsers (for example Chrome) process spoken words on their own provider's servers to recognise them, so a short note explains this where you turn it on. Browsers without speech recognition simply don't offer the button.",
  },
  {
    title: "Challenge emails",
    body: "Signed-in players can send a \"Challenge Wimp!\" email to a friend's email address to invite them to play. We only ever share the sender's player name — never their email. Each challenge email has a clear \"don't send me challenges\" opt-out link, we limit how many can be sent, and we store the address only as needed to deliver the challenge and honour the opt-out. Challenge links work for 7 days.",
  },
  {
    title: "For parents and guardians",
    body: "This game is designed for children with safety first: preset-only phrases, no open chat, no ads, and a Parent Controls switch in the Trophy Case to disable friendly phrases entirely. If you would like your child's sign-in data or leaderboard entries removed, please contact the game operator through the hosting platform where this game is published, and we will delete it promptly.",
  },
  {
    title: "Changes to this policy",
    body: "If we change how we handle information, we will update this page. This policy was last updated on 27 December 2026.",
  },
];

const DATA_SECTIONS = [
  {
    title: "How we protect your data",
    list: [
      "Sign-in links work once and expire in 15 minutes — no passwords are ever created, stored or emailed.",
      "Your sign-in session uses a secure, http-only cookie that your browser sends only to this game.",
      "Game data (trophies, streaks, badges) is stored only to run the game and the leaderboards.",
      "Online matches pass only your display name, avatar, flag and game moves between players — never your email.",
    ],
  },
  {
    title: "What other players can see",
    list: [
      "The leaderboard, Hall of Fame and online list show your display name, chosen avatar and country flag — nothing else.",
      "Your email address and sign-in details are never shown publicly.",
      "Spectators can watch live games, but they only see the board, tokens and preset cheers.",
    ],
  },
  {
    title: "How long we keep data",
    body: "Sign-in sessions expire automatically after 7 days. Magic sign-in links expire after 15 minutes and are deleted after use. Leaderboard entries and trophies stay so your achievements are remembered — parents can ask for them to be removed at any time.",
  },
  {
    title: "Your choices",
    list: [
      "Play as a guest with no account at all — nothing is saved to our servers about you.",
      "Turn off friendly phrases for your child in Parent Controls.",
      "Sign out at any time to end your session immediately.",
      "Ask for your sign-in data and leaderboard entries to be deleted via the hosting platform.",
    ],
  },
  {
    title: "Children's data",
    body: "We collect the minimum needed to play. Children should ask a parent or guardian before signing in. We do not knowingly collect more information than described here, and we never use children's data for advertising.",
  },
];

export function LegalPage({ kind }) {
  const isPrivacy = kind === "privacy";
  const sections = isPrivacy ? PRIVACY_SECTIONS : DATA_SECTIONS;
  const [muted, setMutedState] = useState(isMuted());
  const [dark, toggleDark] = useDarkMode();

  useEffect(() => {
    document.title = isPrivacy
      ? "Privacy Policy | Snakes & Ladders World Game"
      : "Data Protection | Snakes & Ladders World Game";
    return () => {
      document.title = "Snakes and Ladders World Game — Play the Classic Board Game Online";
    };
  }, [isPrivacy]);

  const Icon = isPrivacy ? ShieldCheck : Lock;

  return (
    <div className="min-h-screen bg-[#FFFDF7]">
      <Header user={null} muted={muted} onToggleMute={() => { const m = !muted; setMutedState(m); setMuted(m); if (!m) sfx.click(); }} onLogout={() => {}} onProfile={() => { window.location.href = "/"; }} dark={dark} onToggleDark={toggleDark} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12" data-testid={`${kind}-page`}>
        <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-slate-600 hover:text-slate-900 mb-8" data-testid="legal-back-link">
          <ArrowLeft size={18} /> Back to the game
        </Link>
        <span className="inline-flex items-center gap-2 bg-slate-900 text-amber-300 font-display font-bold text-xs tracking-[0.25em] uppercase px-4 py-2 rounded-full mb-5">
          <Icon size={14} /> {isPrivacy ? "Privacy" : "Data Protection"}
        </span>
        <h1 className="font-display font-extrabold tracking-tight text-3xl sm:text-4xl mb-3">
          {isPrivacy ? "Privacy Policy" : "Data Protection"}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 font-medium mb-10">
          {isPrivacy
            ? "How Snakes & Ladders World Game handles information — written plainly, because players (and parents) deserve to know."
            : "The practical steps we take to keep every young explorer's information safe while they play."}
        </p>
        <div className="flex flex-col gap-5">
          {sections.map((s, i) => (
            <section key={i} className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 shadow-[0_6px_0_0_rgba(15,23,42,0.9)]" data-testid={`legal-section-${i}`}>
              <h2 className="font-display font-bold text-xl mb-3">{s.title}</h2>
              {s.body && <p className="font-medium text-slate-700 text-sm sm:text-base leading-relaxed">{s.body}</p>}
              {s.list && (
                <ul className="space-y-2.5">
                  {s.list.map((item, j) => (
                    <li key={j} className="flex gap-2.5 font-medium text-slate-700 text-sm sm:text-base leading-relaxed">
                      <span className="text-emerald-500 font-bold shrink-0">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
        <div className="mt-8 flex gap-3 flex-wrap">
          <Link to={isPrivacy ? "/data-protection" : "/privacy"} className="toy-btn rounded-xl bg-white px-5 py-2.5 font-display font-bold text-sm hover:bg-slate-900 hover:text-white" data-testid="legal-swap-link">
            {isPrivacy ? "Read Data Protection" : "Read Privacy Policy"}
          </Link>
          <Link to="/" className="toy-btn rounded-xl bg-amber-400 px-5 py-2.5 font-display font-bold text-sm hover:bg-slate-900 hover:text-white" data-testid="legal-play-link">
            Play the Game
          </Link>
        </div>
      </main>
      <Marquee items={["Safe For Kids", "No Ads", "No Free Chat", "Preset Phrases Only", "Parent Controls", "Play Free Worldwide"]} />
      <footer data-testid="app-footer" className="border-t-[3px] border-slate-900 bg-slate-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-400 font-semibold">
          <span>Snakes &amp; Ladders · Uniting The World</span>
          <div className="flex gap-5">
            <Link to="/privacy" className="hover:text-amber-300" data-testid="footer-privacy-link">Privacy</Link>
            <Link to="/data-protection" className="hover:text-amber-300" data-testid="footer-data-protection-link">Data Protection</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

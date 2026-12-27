import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Header, Marquee } from "./Chrome";
import { sfx, setMuted, isMuted } from "../sounds";
import { useDarkMode } from "../useDarkMode";
import { toast } from "sonner";
import { ArrowLeft, Mail } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const TOPICS = [
  { key: "question", label: "Question about the game" },
  { key: "safety", label: "Safety or behavior concern" },
  { key: "data", label: "Remove my child's data" },
  { key: "idea", label: "Idea or suggestion" },
];

export function ContactPage() {
  const [muted, setMutedState] = useState(isMuted());
  const [dark, toggleDark] = useDarkMode();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("question");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = "Contact the Game Team | Snakes & Ladders World Game";
    return () => {
      document.title = "Snakes and Ladders World Game — Play the Classic Board Game Online";
    };
  }, []);

  const submit = async () => {
    if (!name.trim() || !email.includes("@") || message.trim().length < 5) {
      toast.error("Please fill in your name, a valid email and a short message.");
      return;
    }
    setSending(true);
    sfx.click();
    const res = await fetch(`${API}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, topic, message }),
    }).catch(() => null);
    setSending(false);
    if (res && res.ok) {
      setSent(true);
      sfx.win();
    } else {
      const err = res ? await res.json().catch(() => ({})) : {};
      toast.error(err.detail || "Could not send your message. Try again!");
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF7]">
      <Header user={null} muted={muted} onToggleMute={() => { const m = !muted; setMutedState(m); setMuted(m); if (!m) sfx.click(); }} onLogout={() => {}} onProfile={() => { window.location.href = "/"; }} dark={dark} onToggleDark={toggleDark} />
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12" data-testid="contact-page">
        <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-slate-600 hover:text-slate-900 mb-8" data-testid="contact-back-link">
          <ArrowLeft size={18} /> Back to the game
        </Link>
        <span className="inline-flex items-center gap-2 bg-slate-900 text-amber-300 font-display font-bold text-xs tracking-[0.25em] uppercase px-4 py-2 rounded-full mb-5">
          <Mail size={14} /> For Parents &amp; Guardians
        </span>
        <h1 className="font-display font-extrabold tracking-tight text-3xl sm:text-4xl mb-3">Contact the Game Team</h1>
        <p className="text-base sm:text-lg text-slate-600 font-medium mb-8">
          Questions about safety, your child's data, or ideas to make the game better? Send us a message — every note is saved and read by the game team.
        </p>

        {sent ? (
          <div className="border-[3px] border-slate-900 rounded-3xl bg-emerald-100 p-8 text-center shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" data-testid="contact-sent">
            <div className="text-5xl mb-3">📬</div>
            <div className="font-display font-extrabold text-2xl mb-2 on-bright">Message received!</div>
            <p className="font-semibold on-bright-soft mb-6">Thank you — the game team will read it soon. We'll reply to {email} if an answer is needed.</p>
            <Link to="/" className="toy-btn rounded-xl bg-amber-400 px-6 py-3 font-display font-bold hover:bg-slate-900 hover:text-white inline-block" data-testid="contact-sent-home">
              Back to Playing
            </Link>
          </div>
        ) : (
          <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)]" data-testid="contact-form">
            <div className="mb-4">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 block mb-1.5">Your name</label>
              <input data-testid="contact-name-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Parent or guardian name" className="w-full border-[3px] border-slate-900 rounded-xl px-4 py-3 font-semibold bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-amber-300" />
            </div>
            <div className="mb-4">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 block mb-1.5">Your email</label>
              <input data-testid="contact-email-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className="w-full border-[3px] border-slate-900 rounded-xl px-4 py-3 font-semibold bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-amber-300" />
            </div>
            <div className="mb-4">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 block mb-1.5">What's it about?</label>
              <div className="flex flex-wrap gap-2" data-testid="contact-topic-picker">
                {TOPICS.map((t) => (
                  <button key={t.key} data-testid={`contact-topic-${t.key}`} onClick={() => { setTopic(t.key); sfx.click(); }} className={`toy-btn rounded-xl px-4 py-2 font-display font-bold text-sm ${topic === t.key ? "bg-slate-900 text-white" : "bg-white hover:bg-amber-300"}`}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-6">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 block mb-1.5">Your message</label>
              <textarea data-testid="contact-message-input" value={message} onChange={(e) => setMessage(e.target.value)} rows={5} placeholder="Tell us what's on your mind..." className="w-full border-[3px] border-slate-900 rounded-xl px-4 py-3 font-semibold bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-amber-300 resize-y" />
            </div>
            <button data-testid="contact-send-button" onClick={submit} disabled={sending} className="toy-btn rounded-xl bg-emerald-400 px-8 py-3.5 font-display font-bold text-lg hover:bg-slate-900 hover:text-white w-full">
              {sending ? "Sending..." : "Send Message"}
            </button>
            <p className="text-xs font-semibold text-slate-500 mt-3 text-center">Messages are saved securely for the game team. We never share your email.</p>
          </div>
        )}
      </main>
      <Marquee items={["Parents Welcome", "Safety First", "We Read Every Message", "No Ads", "No Free Chat", "Play Free Worldwide"]} />
    </div>
  );
}

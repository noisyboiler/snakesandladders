import { useState } from "react";
import { Share2, Link2, Check } from "lucide-react";
import { toast } from "sonner";
import { sfx } from "../sounds";

// Round 60: buttons that let visitors share the website itself.
// Round 61: signed-in sharers get a referral code so new players they bring earn them coins.
const BASE_URL = "https://snakesandladders.world";
const SHARE_TEXT = "Play free Snakes & Ladders online with the whole world — robots, friends and real players across 9 world boards! 🐍🎲🏆";

export function ShareButtons({ compact = false, user = null }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = user?.user_id ? `${BASE_URL}/?ref=${encodeURIComponent(user.user_id)}` : BASE_URL;
  const url = encodeURIComponent(shareUrl);
  const text = encodeURIComponent(SHARE_TEXT);

  const copyLink = async () => {
    sfx.click();
    const done = () => {
      setCopied(true);
      toast.success(user?.user_id ? "Your invite link is copied — earn coins when friends join!" : "Link copied! Paste it anywhere to invite friends.");
      setTimeout(() => setCopied(false), 2000);
    };
    try {
      await navigator.clipboard.writeText(shareUrl);
      done();
    } catch {
      // fallback for browsers that block the async clipboard API
      try {
        const ta = document.createElement("textarea");
        ta.value = shareUrl;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        done();
      } catch {
        toast.error("Could not copy — long-press the address bar instead.");
      }
    }
  };

  const open = (href) => { sfx.click(); window.open(href, "_blank", "noopener,noreferrer,width=620,height=540"); };

  const btn = "inline-flex items-center gap-1.5 sm:gap-2 rounded-xl border-2 border-slate-900 font-display font-bold text-xs sm:text-sm px-2.5 sm:px-3.5 py-2 transition-colors text-slate-900 shrink-0";
  const list = [
    { key: "whatsapp", label: "WhatsApp", color: "#25D366", onClick: () => open(`https://wa.me/?text=${text}%20${url}`) },
    { key: "facebook", label: "Facebook", color: "#1877F2", onClick: () => open(`https://www.facebook.com/sharer/sharer.php?u=${url}`) },
    { key: "x", label: "X", color: "#000000", onClick: () => open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`) },
    { key: "pinterest", label: "Pinterest", color: "#E60023", onClick: () => open(`https://pinterest.com/pin/create/button/?url=${url}&description=${text}`) },
    { key: "reddit", label: "Reddit", color: "#FF4500", onClick: () => open(`https://www.reddit.com/submit?url=${url}&title=${text}`) },
    { key: "telegram", label: "Telegram", color: "#229ED9", onClick: () => open(`https://t.me/share/url?url=${url}&text=${text}`) },
    { key: "email", label: "Email", color: "#F59E0B", onClick: () => { sfx.click(); window.location.href = `mailto:?subject=${encodeURIComponent("Come play Snakes & Ladders with me!")}&body=${text}%0A%0A${url}`; } },
  ];

  // Round 116: in the footer (non-compact), share buttons get the same footer treatment
  // as the links — a quick wiggle on hover, no lighting/highlight effects.
  return (
    <div className={compact ? "flex flex-wrap gap-2" : "footer-share flex flex-wrap items-center gap-2"} data-testid="share-buttons">
      {!compact && (
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-400 mr-1">
          <Share2 size={15} /> Share the fun:
        </span>
      )}
      {list.map((b) => (
        <button
          key={b.key}
          data-testid={`share-${b.key}-button`}
          onClick={b.onClick}
          className={`${btn} ${compact ? "bg-white hover:bg-slate-900 hover:text-white" : "footer-share-btn bg-white"}`}
          style={{ borderLeftWidth: 6, borderLeftColor: b.color }}
        >
          {b.label}
        </button>
      ))}
      <button
        data-testid="share-copy-button"
        onClick={copyLink}
        className={`${btn} ${copied ? "bg-emerald-400" : compact ? "bg-white hover:bg-slate-900 hover:text-white" : "footer-share-btn bg-white"}`}
        style={{ borderLeftWidth: 6, borderLeftColor: "#0F172A" }}
      >
        {copied ? <><Check size={15} /> Copied!</> : <><Link2 size={15} /> Copy Link</>}
      </button>
    </div>
  );
}

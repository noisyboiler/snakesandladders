import { Link } from "react-router-dom";
import { THEMES } from "../gameLogic";
import { Header } from "./Chrome";
import { Printer } from "lucide-react";

export default function PrintIndex() {
  return (
    <div className="min-h-screen bg-[#FFFDF7]" data-testid="print-index-page">
      <Header muted={true} onToggleMute={() => {}} dark={false} onToggleDark={() => {}} onProfile={() => {}} />
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl mb-2" data-testid="print-index-title">Printable Boards</h1>
        <p className="font-semibold text-slate-600 mb-8 max-w-xl">
          Take the game away from screens! Print any world board, grab a dice and some coins or buttons as playing pieces, and play together around the table.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.values(THEMES).map((t) => (
            <Link
              key={t.key}
              to={`/print/${t.key}`}
              data-testid={`print-theme-${t.key}`}
              className="toy-card rounded-2xl overflow-hidden bg-white"
            >
              <div className="h-24 overflow-hidden relative">
                <img src={t.image} alt={t.name} className="w-full h-full object-cover" loading="lazy" />
                <span className="absolute top-2 left-2 text-2xl">{t.flag}</span>
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div>
                  <div className="font-display font-bold leading-tight">{t.name}</div>
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">{t.badge}</div>
                </div>
                <span className="toy-btn rounded-xl bg-amber-400 p-2.5 shrink-0"><Printer size={16} /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

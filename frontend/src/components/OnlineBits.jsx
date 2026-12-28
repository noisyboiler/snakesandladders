import { useEffect, useRef, useState } from "react";

// Round 66: a number that pops briefly whenever it changes, so counts feel live.
export function TickingNumber({ value, testid, className = "" }) {
  const [bump, setBump] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setBump(true);
    const t = setTimeout(() => setBump(false), 500);
    return () => clearTimeout(t);
  }, [value]);
  return (
    <span data-testid={testid} className={`inline-block transition-transform duration-300 ${bump ? "scale-125" : "scale-100"} ${className}`}>
      {value}
    </span>
  );
}

// Round 73: hide the lone globe placeholder — only real country flags are shown.
export function flagOf(c) {
  const s = String(c || "").trim();
  return s && s !== "🌍" ? s : "";
}

// Round 66: a row of flags for the countries players are online from right now.
export function CountryFlags({ countries, testid }) {
  const flags = (countries || []).map(flagOf).filter(Boolean);
  if (!flags.length) return null;
  return (
    <div className="flex items-center gap-1 flex-wrap" data-testid={testid}>
      {flags.map((c, i) => (
        <span key={i} className="text-lg" title="Online from here">{c}</span>
      ))}
    </div>
  );
}

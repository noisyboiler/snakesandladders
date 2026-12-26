export function LogoMark({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="inline-block drop-shadow-md" data-testid="logo-mark">
      <rect x="24" y="24" width="52" height="52" rx="16" fill="#FBBF24" stroke="#1E293B" strokeWidth="6" />
      <circle cx="38" cy="38" r="5" fill="#1E293B" />
      <circle cx="62" cy="62" r="5" fill="#1E293B" />
      <circle cx="50" cy="50" r="5" fill="#1E293B" />
      <path d="M16 76 C12 60 18 42 32 30 C46 18 68 18 80 32 C92 46 88 68 76 80 C64 92 36 94 22 84" stroke="#10B981" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22" cy="84" r="6" fill="#FF4757" stroke="#1E293B" strokeWidth="2" />
      <line x1="64" y1="16" x2="86" y2="60" stroke="#FB923C" strokeWidth="5" strokeLinecap="round" />
      <line x1="72" y1="12" x2="94" y2="56" stroke="#FB923C" strokeWidth="5" strokeLinecap="round" />
      <line x1="67" y1="22" x2="75" y2="18" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
      <line x1="75" y1="38" x2="83" y2="34" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
      <line x1="83" y1="54" x2="91" y2="50" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

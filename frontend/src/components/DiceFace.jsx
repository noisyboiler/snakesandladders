const PIP_MAP = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[30, 30], [70, 30], [30, 70], [70, 70]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[30, 24], [70, 24], [30, 50], [70, 50], [30, 76], [70, 76]],
};

export function DiceFace({ value, size = 120, face = "#FFFDF7", pip = "#0F172A", className = "" }) {
  const pips = PIP_MAP[value] || PIP_MAP[1];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} data-testid={`dice-face-${value}`}>
      <rect x="4" y="4" width="92" height="92" rx="22" fill={face} stroke={pip} strokeWidth="6" />
      {pips.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="8.5" fill={pip} />
      ))}
    </svg>
  );
}

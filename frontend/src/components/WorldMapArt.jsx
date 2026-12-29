// Round 131 addition: a real, recognisable world map (child-friendly, simplified continent
// shapes) used as the World Match map backdrop. Countries sit in their true places; player
// icons are positioned by country flag on top. Light and dark mode via currentColor-friendly
// fills. Coordinates are in a 1000x500 viewBox (equirectangular-ish).
export function WorldMapArt({ className = "" }) {
  const land = "fill-emerald-200 dark:fill-emerald-800";
  const stroke = "stroke-emerald-600/40 dark:stroke-emerald-300/30";
  return (
    <svg viewBox="0 0 1000 500" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <rect x="0" y="0" width="1000" height="500" className="fill-sky-100 dark:fill-sky-900" />
      {/* North America */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M70 90 Q120 60 200 70 Q260 80 270 130 Q300 150 290 200 Q280 250 240 270 Q220 300 190 290 Q170 320 150 300 Q120 280 100 240 Q70 200 60 150 Q55 110 70 90 Z" />
      {/* Greenland */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M300 40 Q340 30 360 50 Q370 70 350 90 Q320 100 300 80 Q290 55 300 40 Z" />
      {/* South America */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M230 300 Q270 290 290 320 Q310 360 300 410 Q290 460 260 480 Q240 470 230 430 Q215 390 215 350 Q218 315 230 300 Z" />
      {/* Europe */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M460 90 Q500 70 540 80 Q570 90 575 120 Q565 150 540 160 Q540 190 510 200 Q480 205 465 180 Q450 150 455 120 Q455 100 460 90 Z" />
      {/* Africa */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M470 210 Q520 195 565 210 Q600 230 605 270 Q610 320 590 370 Q570 420 540 440 Q515 430 505 390 Q490 350 480 310 Q465 260 470 210 Z" />
      {/* Asia */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M590 80 Q680 50 780 70 Q870 85 900 130 Q920 170 890 200 Q870 230 830 240 Q820 280 780 290 Q760 320 720 310 Q690 300 670 270 Q640 250 620 220 Q590 180 585 140 Q582 105 590 80 Z" />
      {/* India (peninsula) */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M680 250 Q710 245 725 270 Q735 300 720 330 Q700 340 690 315 Q678 285 680 250 Z" />
      {/* Southeast Asia / Indonesia */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M760 320 Q800 315 830 330 Q850 345 840 365 Q810 375 780 365 Q755 350 760 320 Z" />
      {/* Australia */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M800 380 Q850 365 890 385 Q910 410 895 440 Q860 460 820 450 Q795 425 800 380 Z" />
      {/* Japan */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M880 150 Q895 145 900 165 Q902 190 888 200 Q875 190 875 170 Q876 155 880 150 Z" />
      {/* UK */}
      <path className={`${land} ${stroke}`} strokeWidth="2" d="M455 95 Q467 90 470 105 Q470 122 458 125 Q448 115 450 102 Q452 97 455 95 Z" />
    </svg>
  );
}

// Procedural creature art: each enemy kind is an inline SVG built from a
// body, eyes and one signature feature, tinted by its hue. No image files.

const FEATURES = {
  hound: (h) => `<path d="M28 34 L14 12 L40 22 Z" fill="hsl(${h} 45% 32%)"/><path d="M92 34 L106 12 L80 22 Z" fill="hsl(${h} 45% 32%)"/><path d="M46 78 q14 10 28 0 l-5 12 h-18 Z" fill="#fff8e7"/>`,
  swarm: (h) => `<circle cx="34" cy="38" r="15" fill="hsl(${h} 60% 45%)"/><circle cx="86" cy="34" r="13" fill="hsl(${h} 60% 52%)"/><circle cx="60" cy="26" r="12" fill="hsl(${h} 65% 58%)"/>`,
  wasp: (h) => `<ellipse cx="34" cy="30" rx="24" ry="10" fill="hsla(${h} 90% 85% / .75)" transform="rotate(-24 34 30)"/><ellipse cx="88" cy="30" rx="24" ry="10" fill="hsla(${h} 90% 85% / .75)" transform="rotate(24 88 30)"/><path d="M60 92 L52 112 L68 112 Z" fill="hsl(${h} 70% 30%)"/>`,
  golem: (h) => `<rect x="22" y="18" width="76" height="26" rx="8" fill="hsl(${h} 35% 34%)"/><rect x="14" y="58" width="20" height="38" rx="8" fill="hsl(${h} 40% 40%)"/><rect x="86" y="58" width="20" height="38" rx="8" fill="hsl(${h} 40% 40%)"/>`,
  moth: (h) => `<ellipse cx="26" cy="52" rx="26" ry="38" fill="hsl(${h} 55% 42%)" transform="rotate(18 26 52)"/><ellipse cx="94" cy="52" rx="26" ry="38" fill="hsl(${h} 55% 42%)" transform="rotate(-18 94 52)"/><circle cx="26" cy="44" r="7" fill="hsl(${h} 90% 78%)"/><circle cx="94" cy="44" r="7" fill="hsl(${h} 90% 78%)"/>`,
  boar: (h) => `<path d="M34 76 q-16 4 -12 18 q12 -2 16 -12 Z" fill="#fff3d6"/><path d="M86 76 q16 4 12 18 q-12 -2 -16 -12 Z" fill="#fff3d6"/><ellipse cx="60" cy="74" rx="16" ry="11" fill="hsl(${h} 45% 55%)"/>`,
  sprite: (h) => `<path d="M60 4 L70 30 L96 22 L76 42 L104 48 L76 58 L92 82 L66 66 L60 96 L54 66 L28 82 L44 58 L16 48 L44 42 L24 22 L50 30 Z" fill="hsl(${h} 85% 72%)"/>`,
  keeper: (h) => `<path d="M60 6 q6 22 -14 30 M60 6 q-4 24 16 32 M60 6 v26" stroke="hsl(${h} 50% 30%)" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="42" cy="30" r="8" fill="hsl(${h} 70% 55%)"/><circle cx="80" cy="32" r="7" fill="hsl(${h} 70% 60%)"/>`,
  widow: (h) => `<path d="M30 60 q-26 6 -28 30 M90 60 q26 6 28 30 M34 44 q-24 -8 -34 8 M86 44 q24 -8 34 8" stroke="hsl(${h} 45% 28%)" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  boss: (h) => `<path d="M22 40 L8 8 L38 26 L48 2 L60 24 L72 2 L82 26 L112 8 L98 40 Z" fill="hsl(${h} 80% 78%)"/><path d="M30 88 q30 16 60 0 l-8 16 h-44 Z" fill="#eaf7ff"/>`,
};

export function creatureSVG(e) {
  const h = e.hue;
  const feature = (FEATURES[e.kind] || FEATURES.hound)(h);
  const body = e.kind === 'sprite' ? '' :
    `<ellipse cx="60" cy="62" rx="38" ry="36" fill="hsl(${h} 48% 42%)"/>
     <ellipse cx="60" cy="74" rx="26" ry="22" fill="hsl(${h} 55% 55%)"/>`;
  return `<svg viewBox="0 0 120 118" class="creature" aria-hidden="true">
    ${feature}${body}
    <circle cx="46" cy="56" r="7" fill="#14181f"/><circle cx="74" cy="56" r="7" fill="#14181f"/>
    <circle cx="48.5" cy="53.5" r="2.4" fill="#fff"/><circle cx="76.5" cy="53.5" r="2.4" fill="#fff"/>
    <path d="M50 84 q10 6 20 0" stroke="#14181f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function gardenerSVG() {
  return `<svg viewBox="0 0 120 118" class="creature hero" aria-hidden="true">
    <path d="M18 44 Q60 8 102 44 L96 52 Q60 26 24 52 Z" fill="#e8b34b"/>
    <ellipse cx="60" cy="66" rx="34" ry="34" fill="#3f7d5a"/>
    <ellipse cx="60" cy="78" rx="23" ry="20" fill="#57a373"/>
    <circle cx="48" cy="60" r="6" fill="#14181f"/><circle cx="72" cy="60" r="6" fill="#14181f"/>
    <circle cx="50" cy="58" r="2" fill="#fff"/><circle cx="74" cy="58" r="2" fill="#fff"/>
    <path d="M52 82 q8 6 16 0" stroke="#14181f" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M88 84 q18 -4 20 -22" stroke="#8a5a2b" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="109" cy="58" r="7" fill="#ffd166"/>
  </svg>`;
}

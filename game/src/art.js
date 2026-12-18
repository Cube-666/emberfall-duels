// Emberfall Duels — original inline-SVG creature art, one silhouette per card.
// Drawn from primitives in the suit colour; no image files, no borrowed art.
const SHAPES = {
  imp:      '<circle cx="50" cy="42" r="20"/><path d="M34 30 L22 8 L44 22Z"/><path d="M66 30 L78 8 L56 22Z"/><circle cx="42" cy="42" r="4" fill="#1b1026"/><circle cx="58" cy="42" r="4" fill="#1b1026"/><path d="M38 58 Q50 68 62 58 L56 76 L44 76Z"/>',
  hound:    '<ellipse cx="48" cy="58" rx="30" ry="16"/><circle cx="78" cy="44" r="14"/><path d="M70 34 L62 14 L82 28Z"/><path d="M20 52 Q4 40 10 22 L24 44Z"/><rect x="30" y="68" width="7" height="20"/><rect x="60" y="68" width="7" height="20"/><circle cx="82" cy="42" r="3" fill="#1b1026"/>',
  knight:   '<path d="M50 6 L74 20 V48 Q74 74 50 90 Q26 74 26 48 V20Z"/><rect x="44" y="22" width="12" height="34" fill="#1b1026" opacity=".55"/><path d="M50 6 Q64 -2 78 6 Q64 12 54 18Z"/>',
  giant:    '<circle cx="50" cy="24" r="15"/><path d="M22 92 L30 44 Q50 32 70 44 L78 92 L60 92 L54 62 L46 62 L40 92Z"/><circle cx="44" cy="23" r="3" fill="#1b1026"/><circle cx="56" cy="23" r="3" fill="#1b1026"/>',
  sprite:   '<circle cx="50" cy="38" r="15"/><path d="M36 46 Q8 30 12 8 Q34 16 42 34Z" opacity=".75"/><path d="M64 46 Q92 30 88 8 Q66 16 58 34Z" opacity=".75"/><path d="M42 52 L58 52 L54 88 L46 88Z"/><circle cx="44" cy="37" r="3" fill="#1b1026"/><circle cx="56" cy="37" r="3" fill="#1b1026"/>',
  elk:      '<ellipse cx="50" cy="62" rx="26" ry="15"/><circle cx="76" cy="44" r="11"/><path d="M72 36 L58 8 M66 22 L48 16 M80 34 L84 6 M82 20 L96 12" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="34" y="72" width="6" height="20"/><rect x="60" y="72" width="6" height="20"/>',
  archer:   '<circle cx="42" cy="24" r="12"/><path d="M34 38 L52 38 L56 90 L30 90Z"/><path d="M66 8 Q92 46 66 86" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M66 8 L66 86" stroke-width="2" fill="none" opacity=".7"/>',
  oak:      '<path d="M44 92 L47 56 L30 38 L40 34 L48 46 L50 26 L54 46 L64 32 L72 38 L55 56 L58 92Z"/><circle cx="50" cy="30" r="24" opacity=".85"/><circle cx="30" cy="42" r="14" opacity=".7"/><circle cx="70" cy="42" r="14" opacity=".7"/><circle cx="44" cy="64" r="3" fill="#1b1026"/><circle cx="56" cy="64" r="3" fill="#1b1026"/>',
  serpent:  '<path d="M14 78 Q34 44 52 66 Q70 88 84 44" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="86" cy="38" r="12"/><path d="M94 34 L104 30 M94 40 L104 42" stroke-width="3" fill="none"/><circle cx="88" cy="35" r="3" fill="#1b1026"/>',
  oracle:   '<path d="M50 6 L78 34 L70 92 L30 92 L22 34Z"/><circle cx="50" cy="46" r="15" fill="#1b1026" opacity=".5"/><circle cx="50" cy="46" r="7" fill="#fff" opacity=".9"/><path d="M28 76 Q50 64 72 76" stroke-width="4" fill="none"/>',
  golem:    '<rect x="28" y="30" width="44" height="44" rx="8"/><rect x="38" y="10" width="24" height="20" rx="5"/><rect x="12" y="36" width="14" height="34" rx="6"/><rect x="74" y="36" width="14" height="34" rx="6"/><rect x="34" y="74" width="12" height="18"/><rect x="54" y="74" width="12" height="18"/><circle cx="44" cy="19" r="3" fill="#1b1026"/><circle cx="56" cy="19" r="3" fill="#1b1026"/>',
  leviathan:'<path d="M8 62 Q36 26 72 40 Q94 48 92 62 Q70 84 38 78 Q14 74 8 62Z"/><path d="M84 44 L100 22 L98 54Z"/><path d="M40 40 Q48 18 62 34Z"/><circle cx="30" cy="58" r="4" fill="#1b1026"/><path d="M16 70 Q44 82 76 66" stroke-width="3" fill="none" opacity=".6"/>',
  fox:      '<path d="M28 22 L40 44 L60 44 L72 22 L76 58 Q66 84 50 90 Q34 84 24 58Z"/><circle cx="41" cy="56" r="4" fill="#1b1026"/><circle cx="59" cy="56" r="4" fill="#1b1026"/><path d="M44 74 L56 74 L50 84Z" fill="#1b1026"/>',
  bard:     '<circle cx="38" cy="22" r="12"/><path d="M30 36 L48 36 L52 90 L26 90Z"/><ellipse cx="68" cy="62" rx="17" ry="21" transform="rotate(-24 68 62)"/><rect x="76" y="24" width="6" height="34" transform="rotate(-24 79 41)"/><circle cx="68" cy="62" r="6" fill="#1b1026" opacity=".55"/>',
  phoenix:  '<path d="M50 88 Q30 62 38 40 Q20 44 12 26 Q34 26 44 40 Q46 18 60 8 Q60 28 68 40 Q80 26 92 28 Q82 48 64 46 Q72 68 50 88Z"/><circle cx="52" cy="36" r="4" fill="#1b1026"/>',
  dragon:   '<path d="M20 84 Q16 48 44 38 L36 14 L56 30 Q84 30 90 52 L72 56 Q78 74 62 84 L48 68 L34 86Z"/><path d="M44 38 Q22 30 12 8 Q36 12 48 28Z" opacity=".8"/><circle cx="72" cy="44" r="4" fill="#1b1026"/>',
};

export function creatureSvg(art, color) {
  const body = SHAPES[art] || SHAPES.imp;
  return `<svg viewBox="0 0 100 100" class="creature" aria-hidden="true"><g fill="${color}" stroke="${color}">${body}</g></svg>`;
}

export function lanternSvg(lit, color) {
  const flame = lit
    ? `<path d="M50 18 Q66 40 50 58 Q34 40 50 18Z" fill="${color}"/><circle cx="50" cy="46" r="7" fill="#fff7d6"/>`
    : `<path d="M38 58 Q50 44 62 58" stroke="#8b93a7" stroke-width="4" fill="none"/>`;
  return `<svg viewBox="0 0 100 100" class="lantern" aria-hidden="true">
    <rect x="34" y="8" width="32" height="8" rx="3" fill="#2b2135"/>
    <rect x="28" y="16" width="44" height="56" rx="10" fill="rgba(20,14,34,.72)" stroke="#c9a86a" stroke-width="3"/>
    ${flame}
    <rect x="38" y="74" width="24" height="8" rx="3" fill="#2b2135"/></svg>`;
}

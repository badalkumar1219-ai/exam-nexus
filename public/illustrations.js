export function renderHeroDrinksSVG() {
  return `
    <svg width="164" height="84" viewBox="0 0 180 96" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Ice cubes -->
      <rect x="8" y="60" width="22" height="22" rx="5" transform="rotate(-12 8 60)" fill="rgba(255,255,255,0.28)" stroke="rgba(255,255,255,0.55)" stroke-width="1.5"/>
      <rect x="145" y="64" width="20" height="20" rx="5" transform="rotate(14 145 64)" fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.5)" stroke-width="1.5"/>
      <!-- Left Can (Lemon) -->
      <rect x="28" y="22" width="34" height="62" rx="8" fill="#16A34A" stroke="#FFFFFF" stroke-width="2"/>
      <rect x="30" y="18" width="30" height="6" rx="3" fill="#E5E7EB"/>
      <rect x="28" y="38" width="34" height="22" fill="#FFAB27"/>
      <circle cx="45" cy="49" r="6" fill="#FFFFFF" opacity="0.9"/>
      <!-- Center Tall Bottle (Purple Cola) -->
      <rect x="74" y="8" width="14" height="10" rx="3" fill="#FF9400"/>
      <path d="M75 18h12l7 16v48a6 6 0 0 1-6 6H74a6 6 0 0 1-6-6V34l7-16z" fill="#3B0D44" stroke="#FFFFFF" stroke-width="2"/>
      <rect x="69" y="42" width="24" height="22" fill="#F05B83"/>
      <circle cx="81" cy="53" r="6" fill="#FFFFFF"/>
      <circle cx="76" cy="29" r="2" fill="#FFFFFF" opacity="0.65"/>
      <circle cx="84" cy="73" r="2.2" fill="#FFFFFF" opacity="0.5"/>
      <!-- Right Can (Mango) -->
      <rect x="114" y="26" width="34" height="58" rx="8" fill="#F97316" stroke="#FFFFFF" stroke-width="2"/>
      <rect x="116" y="22" width="30" height="6" rx="3" fill="#E5E7EB"/>
      <rect x="114" y="43" width="34" height="18" fill="#813588"/>
      <circle cx="131" cy="52" r="5" fill="#FFAB27"/>
      <!-- Bubbles -->
      <circle cx="62" cy="14" r="3" fill="#FFD257"/>
      <circle cx="105" cy="18" r="2.5" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="152" cy="30" r="2" fill="#FFD257"/>
    </svg>
  `;
}

export function renderFeaturedArtSVG(kind) {
  if (kind === 'classics') {
    return `
      <svg width="110" height="110" viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="54" fill="#EFE0F2"/>
        <rect x="28" y="34" width="30" height="58" rx="7" fill="#813588" stroke="#501C58" stroke-width="2"/>
        <rect x="28" y="50" width="30" height="18" fill="#FF9400"/>
        <rect x="64" y="26" width="28" height="66" rx="7" fill="#16A34A" stroke="#14532D" stroke-width="2"/>
        <rect x="64" y="44" width="28" height="18" fill="#FEF08A"/>
        <circle cx="43" cy="59" r="5" fill="#FFF"/>
        <circle cx="78" cy="53" r="5" fill="#16A34A"/>
      </svg>
    `;
  }
  return `
    <svg width="110" height="110" viewBox="0 0 120 120" fill="none">
      <circle cx="60" cy="60" r="54" fill="#FFE8CC"/>
      <rect x="22" y="46" width="76" height="44" rx="10" fill="#813588" stroke="#501C58" stroke-width="2"/>
      <rect x="29" y="28" width="18" height="22" rx="4" fill="#F05B83"/>
      <rect x="51" y="24" width="18" height="26" rx="4" fill="#FF9400"/>
      <rect x="73" y="28" width="18" height="22" rx="4" fill="#1F7995"/>
      <rect x="34" y="58" width="52" height="18" rx="5" fill="#FFFFFF"/>
      <text x="60" y="71" text-anchor="middle" font-size="10" font-weight="900" fill="#813588">12 PACK</text>
    </svg>
  `;
}

export function renderProductSVG(product, size = 112) {
  const { themeColor, accentColor, bottleStyle } = product;

  if (bottleStyle && bottleStyle.startsWith('combo')) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 128 128" fill="none">
        <ellipse cx="64" cy="112" rx="42" ry="8" fill="rgba(80,28,88,0.12)"/>
        <rect x="26" y="34" width="22" height="44" rx="6" fill="${themeColor}"/>
        <rect x="53" y="26" width="22" height="52" rx="6" fill="${accentColor}"/>
        <rect x="80" y="34" width="22" height="44" rx="6" fill="#F05B83"/>
        <rect x="20" y="56" width="88" height="50" rx="10" fill="${themeColor}" stroke="#FFFFFF" stroke-width="2.5"/>
        <rect x="32" y="69" width="64" height="22" rx="6" fill="#FFFFFF"/>
        <text x="64" y="84" text-anchor="middle" font-size="11" font-weight="900" fill="${themeColor}">CHILL BOX</text>
        <circle cx="96" cy="22" r="4" fill="#FFAB27"/>
        <circle cx="28" cy="24" r="3" fill="${accentColor}"/>
      </svg>
    `;
  }

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
      <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(80,28,88,0.12)"/>
      <!-- Ice Cube -->
      <rect x="74" y="84" width="18" height="18" rx="4" transform="rotate(14 74 84)" fill="#FFFFFF" fill-opacity="0.7" stroke="#CBD5E1" stroke-width="1.5"/>
      <!-- Can / Bottle Silhouette -->
      <rect x="42" y="18" width="36" height="8" rx="3" fill="#E5E7EB" stroke="#CBD5E1" stroke-width="1"/>
      <rect x="38" y="24" width="44" height="80" rx="11" fill="${themeColor}" stroke="#FFFFFF" stroke-width="2.5"/>
      <!-- Bold Diagonal Label Band -->
      <path d="M38 46h44v26H38z" fill="${accentColor}"/>
      <circle cx="60" cy="59" r="10" fill="#FFFFFF"/>
      <circle cx="60" cy="59" r="5.5" fill="${themeColor}"/>
      <!-- Fizz Bubbles & Condensation -->
      <circle cx="48" cy="35" r="2.2" fill="#FFFFFF" opacity="0.75"/>
      <circle cx="71" cy="84" r="2.5" fill="#FFFFFF" opacity="0.65"/>
      <circle cx="52" cy="91" r="1.8" fill="#FFFFFF" opacity="0.6"/>
      <circle cx="88" cy="28" r="3.5" fill="${accentColor}" opacity="0.8"/>
      <circle cx="28" cy="40" r="2.5" fill="${themeColor}" opacity="0.5"/>
    </svg>
  `;
}

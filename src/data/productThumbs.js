// productThumbs.js - Flat, on-brand product illustrations (SVG data URIs).
// Used instead of stock photos so every thumbnail actually shows the product it names.

const NAVY = '#1F2244';
const TERRA = '#E06B4A';
const PEACH = '#F4A784';
const CREAM = '#F0E2CC';
const MUSTARD = '#F1B84B';
const WOOD = '#D8B48C';
const LEAF = '#6E8F5C';

const frame = (bg, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="28" fill="${bg}"/><ellipse cx="100" cy="172" rx="62" ry="9" fill="${NAVY}" opacity="0.08"/>${body}</svg>`;

const fridge = (body, trim = NAVY) =>
  `<rect x="62" y="38" width="76" height="132" rx="12" fill="${body}" stroke="${trim}" stroke-opacity="0.25" stroke-width="3"/><line x1="64" y1="82" x2="136" y2="82" stroke="${trim}" stroke-opacity="0.3" stroke-width="3"/><rect x="122" y="50" width="6" height="22" rx="3" fill="${trim}" opacity="0.6"/><rect x="122" y="94" width="6" height="34" rx="3" fill="${trim}" opacity="0.6"/>`;

const bed = blanket =>
  `<rect x="32" y="112" width="136" height="16" rx="6" fill="${WOOD}"/><rect x="36" y="128" width="8" height="34" rx="3" fill="${WOOD}"/><rect x="156" y="128" width="8" height="34" rx="3" fill="${WOOD}"/><rect x="30" y="70" width="14" height="50" rx="5" fill="${WOOD}"/><rect x="40" y="94" width="124" height="22" rx="10" fill="#FFFFFF"/><rect x="48" y="84" width="38" height="18" rx="8" fill="#FFFFFF" stroke="${NAVY}" stroke-opacity="0.12" stroke-width="2"/><rect x="82" y="88" width="86" height="30" rx="12" fill="${blanket}"/>`;

const rug = (base, accent) =>
  `<g transform="translate(100 112) skewX(-18)"><rect x="-66" y="-40" width="132" height="80" rx="8" fill="${base}"/><rect x="-54" y="-28" width="108" height="56" rx="5" fill="none" stroke="${accent}" stroke-width="5"/><rect x="-30" y="-10" width="60" height="20" rx="4" fill="${accent}" opacity="0.6"/></g>`;

const ILLUSTRATIONS = {
  'app-fridge-black': frame('#EDE3D3', fridge('#2B2D42', CREAM)),
  'app-fridge-white': frame('#EDE3D3', fridge('#FFFFFF')),
  'app-fridge-retro': frame('#FBE3D9', fridge('#F7F1E4') + `<circle cx="100" cy="60" r="7" fill="${TERRA}"/>`),
  'app-microwave-700w': frame(
    '#EDE3D3',
    `<rect x="40" y="70" width="120" height="78" rx="12" fill="${NAVY}"/><rect x="52" y="82" width="70" height="54" rx="6" fill="#3E4163"/><circle cx="140" cy="94" r="7" fill="${CREAM}"/><rect x="132" y="112" width="16" height="5" rx="2" fill="${CREAM}"/><rect x="132" y="122" width="16" height="5" rx="2" fill="${CREAM}"/>`
  ),
  'app-keurig-mini': frame(
    '#E3EEE6',
    `<rect x="72" y="48" width="54" height="112" rx="12" fill="#5E8F7A"/><rect x="80" y="58" width="38" height="14" rx="4" fill="${NAVY}" opacity="0.5"/><rect x="72" y="150" width="54" height="10" rx="4" fill="${NAVY}"/><rect x="88" y="112" width="24" height="28" rx="5" fill="#FFFFFF"/><path d="M112 118 q12 0 12 9 q0 9 -12 9" fill="none" stroke="#FFFFFF" stroke-width="5"/>`
  ),
  'bed-topper-lucid': frame('#E4E9F0', bed('#BFD7EA')),
  'bed-sheet-slate': frame('#E7E5EC', bed('#7A7F96')),
  'bed-duvet-sage': frame('#E6EDE3', bed('#8FA58A')),
  'bed-throw-rust': frame(
    '#FBE3D9',
    `<rect x="44" y="64" width="112" height="92" rx="18" fill="${TERRA}"/><path d="M58 64 v92 M78 64 v92 M98 64 v92 M118 64 v92 M138 64 v92" stroke="#C9573A" stroke-width="6"/><rect x="44" y="140" width="112" height="16" rx="8" fill="#C9573A"/>`
  ),
  'rug-boho-sage': frame('#F3EADC', rug(TERRA, '#9EC1D9')),
  'rug-tech-dark': frame('#E7E5EC', rug('#3E4163', MUSTARD)),
  'rug-jute-stripe': frame('#F3EADC', rug('#D5C4A1', '#FFFFFF')),
  'org-cart-cream': frame(
    '#FBEDE5',
    `<g fill="${PEACH}"><rect x="58" y="52" width="84" height="18" rx="6"/><rect x="58" y="94" width="84" height="18" rx="6"/><rect x="58" y="136" width="84" height="18" rx="6"/><rect x="62" y="50" width="6" height="108" rx="3"/><rect x="132" y="50" width="6" height="108" rx="3"/></g><circle cx="66" cy="164" r="6" fill="${NAVY}"/><circle cx="134" cy="164" r="6" fill="${NAVY}"/>`
  ),
  'org-underbed-bins': frame(
    '#E4E9F0',
    `<rect x="30" y="112" width="68" height="40" rx="6" fill="#C9D6E3"/><rect x="26" y="104" width="76" height="12" rx="5" fill="#E8EEF5" stroke="${NAVY}" stroke-opacity="0.15" stroke-width="2"/><rect x="104" y="112" width="68" height="40" rx="6" fill="#C9D6E3"/><rect x="100" y="104" width="76" height="12" rx="5" fill="#E8EEF5" stroke="${NAVY}" stroke-opacity="0.15" stroke-width="2"/>`
  ),
  'org-bedside-shelf': frame(
    '#F3EADC',
    `<rect x="40" y="118" width="120" height="14" rx="5" fill="#B9855A"/><rect x="140" y="96" width="14" height="60" rx="4" fill="#B9855A"/><rect x="56" y="88" width="30" height="30" rx="5" fill="${NAVY}"/><rect x="94" y="100" width="18" height="18" rx="4" fill="${MUSTARD}"/>`
  ),
  'lamp-sunset': frame(
    NAVY,
    `<circle cx="100" cy="78" r="44" fill="${TERRA}" opacity="0.35"/><circle cx="100" cy="78" r="28" fill="${MUSTARD}"/><rect x="94" y="104" width="12" height="48" rx="4" fill="${CREAM}"/><rect x="74" y="150" width="52" height="10" rx="5" fill="${CREAM}"/>`
  ),
  'lamp-bar-screen': frame(
    '#E7E5EC',
    `<rect x="44" y="58" width="112" height="70" rx="8" fill="${NAVY}"/><rect x="52" y="66" width="96" height="54" rx="4" fill="#3E4163"/><rect x="60" y="48" width="80" height="10" rx="5" fill="#2B2D42"/><path d="M68 58 l-10 22 h84 l-10 -22 z" fill="${MUSTARD}" opacity="0.25"/><rect x="92" y="128" width="16" height="22" fill="${NAVY}"/><rect x="70" y="150" width="60" height="8" rx="4" fill="${NAVY}"/>`
  ),
  'light-fairy-curtain': frame(
    NAVY,
    [44, 72, 100, 128, 156]
      .map((x, i) =>
        `<line x1="${x}" y1="36" x2="${x}" y2="${150 - (i % 2) * 18}" stroke="${CREAM}" stroke-opacity="0.35" stroke-width="2"/>` +
        [52, 78, 104, 130].map(y => (y < 150 - (i % 2) * 18 ? `<circle cx="${x}" cy="${y + (i % 2) * 8}" r="5" fill="${MUSTARD}"/>` : '')).join('')
      )
      .join('') + `<line x1="34" y1="36" x2="166" y2="36" stroke="${CREAM}" stroke-opacity="0.5" stroke-width="3"/>`
  ),
  'mirror-arch-white': frame(
    '#F3EADC',
    `<path d="M70 166 V76 a30 30 0 0 1 60 0 V166 z" fill="#FFFFFF" stroke="${WOOD}" stroke-width="7"/><path d="M84 150 V84 a16 16 0 0 1 16 -16" fill="none" stroke="#C9D6E3" stroke-width="6" stroke-linecap="round"/>`
  ),
  'poster-art-print': frame(
    '#F3EADC',
    `<rect x="62" y="34" width="76" height="104" rx="4" fill="${WOOD}"/><rect x="69" y="41" width="62" height="90" fill="#FFFFFF"/><circle cx="88" cy="74" r="16" fill="${TERRA}"/><rect x="96" y="88" width="28" height="34" rx="14" fill="${NAVY}"/><rect x="76" y="104" width="24" height="18" fill="${MUSTARD}"/>`
  ),
  'poster-pennant': frame(
    '#E4E5F0',
    `<path d="M40 70 L168 98 L40 126 Z" fill="${NAVY}"/><rect x="34" y="62" width="10" height="72" rx="3" fill="${MUSTARD}"/><text x="92" y="104" font-family="Georgia,serif" font-size="17" font-weight="700" fill="${CREAM}" text-anchor="middle">FALCONS</text>`
  ),
  'poster-gallery-set': frame(
    '#E6EDE3',
    [[34, 40, 40, 50], [80, 40, 40, 50], [126, 40, 40, 50], [34, 98, 40, 50], [80, 98, 40, 50], [126, 98, 40, 50]]
      .map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${WOOD}"/><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" fill="#FFFFFF"/><ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="7" ry="12" fill="${[LEAF, '#8FA58A', LEAF, TERRA, LEAF, '#8FA58A'][i]}"/>`)
      .join('')
  ),
  'plant-monstera-fake': frame(
    '#E6EDE3',
    `<path d="M100 120 C80 96 62 92 50 66 C76 66 92 82 100 104 M100 120 C118 92 136 84 150 58 C124 62 108 80 100 104 M100 120 C98 92 104 66 100 38" stroke="${LEAF}" stroke-width="5" fill="none"/><ellipse cx="62" cy="76" rx="22" ry="13" fill="${LEAF}" transform="rotate(30 62 76)"/><ellipse cx="138" cy="68" rx="22" ry="13" fill="${LEAF}" transform="rotate(-30 138 68)"/><ellipse cx="100" cy="46" rx="13" ry="20" fill="#5B7A4B"/><path d="M70 118 h60 l-8 46 h-44 z" fill="${TERRA}"/>`
  )
};

const toDataUri = svg => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const productThumb = productId =>
  ILLUSTRATIONS[productId] ? toDataUri(ILLUSTRATIONS[productId]) : null;

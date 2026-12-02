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
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 200 200"><rect width="200" height="200" rx="28" fill="${bg}"/><ellipse cx="100" cy="172" rx="62" ry="9" fill="${NAVY}" opacity="0.08"/>${body}</svg>`;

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

// Themed fan-pack items (Harry Potter, Taylor Swift). No real listing, so these are illustrated.
const GOLD = '#C9A227';
const BURGUNDY = '#7A1F2B';
const LAVENDER = '#B9A3D6';
const PINK = '#F4B6C2';
const candle = (x, y) =>
  `<rect x="${x}" y="${y}" width="12" height="34" rx="3" fill="#FFF8E7"/><ellipse cx="${x + 6}" cy="${y - 7}" rx="5" ry="8" fill="${MUSTARD}"/><ellipse cx="${x + 6}" cy="${y - 5}" rx="2.5" ry="4" fill="#FFFFFF"/>`;

Object.assign(ILLUSTRATIONS, {
  'hp-comforter': frame('#F3E3E0', bed(BURGUNDY) + `<rect x="82" y="100" width="86" height="6" fill="${GOLD}"/>`),
  'hp-throw': frame(
    '#F3E3E0',
    `<rect x="44" y="64" width="112" height="92" rx="16" fill="${BURGUNDY}"/><rect x="44" y="86" width="112" height="10" fill="${GOLD}"/><rect x="44" y="124" width="112" height="10" fill="${GOLD}"/><rect x="44" y="142" width="112" height="14" rx="7" fill="#5E1520"/>`
  ),
  'hp-poster': frame(
    NAVY,
    `<rect x="42" y="38" width="116" height="124" rx="6" fill="#E8D5A8"/><path d="M58 60 h84 M58 84 h60 M58 108 h84 M58 132 h50" stroke="#B99B67" stroke-width="3"/><path d="M64 150 q20 -30 40 -12 t40 -30" stroke="${BURGUNDY}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/>`
  ),
  'hp-candles': frame(NAVY, candle(48, 78) + candle(80, 58) + candle(112, 84) + candle(140, 62) + `<circle cx="40" cy="44" r="2" fill="#FFFFFF"/><circle cx="160" cy="40" r="2" fill="#FFFFFF"/><circle cx="100" cy="150" r="2" fill="#FFFFFF"/>`),
  'hp-wand-lamp': frame(
    NAVY,
    `<circle cx="140" cy="62" r="34" fill="${MUSTARD}" opacity="0.25"/><path d="M58 154 L136 70" stroke="#5C3A21" stroke-width="9" stroke-linecap="round"/><path d="M58 154 L76 134" stroke="#3E2615" stroke-width="12" stroke-linecap="round"/><circle cx="140" cy="62" r="10" fill="#FFF3C4"/>`
  ),
  'hp-lego': frame(
    '#E7E5EC',
    `<g fill="#8A8798"><rect x="48" y="96" width="104" height="62"/><rect x="40" y="70" width="26" height="88"/><rect x="134" y="70" width="26" height="88"/><rect x="88" y="56" width="24" height="44"/></g><g fill="${NAVY}"><path d="M36 72 l17 -26 l17 26 z"/><path d="M130 72 l17 -26 l17 26 z"/><path d="M84 58 l16 -26 l16 26 z"/></g><rect x="92" y="126" width="16" height="32" rx="8" fill="${NAVY}"/>`
  ),
  'hp-hedwig': frame(
    '#E4E9F0',
    `<ellipse cx="100" cy="112" rx="46" ry="52" fill="#FFFFFF" stroke="#D5DCE6" stroke-width="3"/><circle cx="82" cy="96" r="13" fill="${MUSTARD}"/><circle cx="118" cy="96" r="13" fill="${MUSTARD}"/><circle cx="82" cy="96" r="6" fill="${NAVY}"/><circle cx="118" cy="96" r="6" fill="${NAVY}"/><path d="M94 112 l6 10 l6 -10 z" fill="#3E4163"/><path d="M72 136 l6 4 M90 140 l6 4 M108 140 l6 4" stroke="#8A8798" stroke-width="3" stroke-linecap="round"/>`
  ),
  'hp-rug': frame('#F3E3E0', rug(BURGUNDY, GOLD)),
  'hp-trunk': frame(
    '#F3EADC',
    `<rect x="40" y="82" width="120" height="70" rx="6" fill="#7B4A2A"/><path d="M40 92 q60 -34 120 0" fill="#8C5634"/><rect x="40" y="100" width="120" height="6" fill="${GOLD}"/><rect x="66" y="82" width="8" height="70" fill="${GOLD}"/><rect x="126" y="82" width="8" height="70" fill="${GOLD}"/><rect x="92" y="110" width="16" height="14" rx="3" fill="${GOLD}"/>`
  ),
  'hp-pennants': frame(
    '#F3EADC',
    [[BURGUNDY, 30], ['#2F5D3A', 72], ['#24365F', 114], [MUSTARD, 156]]
      .map(([c, x]) => `<path d="M${x - 16} 56 h32 l-16 70 z" fill="${c}"/><rect x="${x - 18}" y="50" width="36" height="8" rx="3" fill="#5C3A21"/>`)
      .join('')
  ),
  'hp-books': frame(
    '#F3EADC',
    [[BURGUNDY, 44], ['#2F5D3A', 62], ['#24365F', 80], [MUSTARD, 98], ['#5C3A21', 116], [BURGUNDY, 134]]
      .map(([c, x], i) => `<rect x="${x}" y="${60 + (i % 3) * 6}" width="16" height="${96 - (i % 3) * 6}" rx="2" fill="${c}"/><rect x="${x}" y="${76 + (i % 3) * 6}" width="16" height="4" fill="${GOLD}"/>`)
      .join('') + `<rect x="36" y="156" width="128" height="8" rx="3" fill="${WOOD}"/>`
  ),
  'ts-comforter': frame('#F1E8F7', bed(LAVENDER)),
  'ts-poster': frame(
    '#FDE7EE',
    `<rect x="48" y="36" width="104" height="128" rx="6" fill="${NAVY}"/><path d="M100 60 l6 16 l17 0 l-14 10 l5 17 l-14 -10 l-14 10 l5 -17 l-14 -10 l17 0 z" fill="${MUSTARD}"/><rect x="66" y="118" width="68" height="8" rx="4" fill="${PINK}"/><rect x="76" y="134" width="48" height="6" rx="3" fill="${LAVENDER}"/>`
  ),
  'ts-vinyl-frame': frame(
    '#F1E8F7',
    [36, 82, 128]
      .map(x => `<rect x="${x}" y="70" width="40" height="40" rx="3" fill="#FFFFFF" stroke="${WOOD}" stroke-width="4"/><circle cx="${x + 20}" cy="90" r="15" fill="#1F1F24"/><circle cx="${x + 20}" cy="90" r="5" fill="${PINK}"/>`)
      .join('')
  ),
  'ts-record-player': frame(
    '#F1E8F7',
    `<rect x="40" y="88" width="120" height="64" rx="10" fill="${LAVENDER}"/><rect x="48" y="78" width="104" height="16" rx="6" fill="#A58BC8"/><circle cx="92" cy="86" r="26" fill="#1F1F24"/><circle cx="92" cy="86" r="8" fill="${PINK}"/><path d="M132 70 l-14 22" stroke="#D9D4CC" stroke-width="4" stroke-linecap="round"/>`
  ),
  'ts-neon': frame(
    '#1F1F2E',
    `<path d="M54 120 c10 -40 22 -40 16 0 c-4 20 18 20 24 -6 c6 -26 18 -26 14 4 c-3 22 20 18 26 -8 c4 -18 14 -18 14 0" stroke="#FF6EC7" stroke-width="12" stroke-linecap="round" fill="none" opacity="0.35"/><path d="M54 120 c10 -40 22 -40 16 0 c-4 20 18 20 24 -6 c6 -26 18 -26 14 4 c-3 22 20 18 26 -8 c4 -18 14 -18 14 0" stroke="#FFD1EE" stroke-width="4" stroke-linecap="round" fill="none"/>`
  ),
  'ts-bracelet-kit': frame(
    '#FDE7EE',
    `<ellipse cx="80" cy="96" rx="34" ry="26" fill="none" stroke="${LAVENDER}" stroke-width="2"/><ellipse cx="122" cy="112" rx="34" ry="26" fill="none" stroke="${PINK}" stroke-width="2"/>` +
      [[46, 96, PINK], [58, 76, MUSTARD], [80, 70, '#FFFFFF'], [102, 76, LAVENDER], [114, 96, '#9EC1D9'], [100, 118, PINK], [88, 112, MUSTARD], [156, 112, LAVENDER], [144, 132, MUSTARD], [122, 138, '#FFFFFF'], [96, 128, '#9EC1D9']]
        .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#E7DCE8" stroke-width="1.5"/>`)
        .join('')
  ),
  'ts-rug': frame('#FDE7EE', rug(PINK, '#FFFFFF')),
  'ts-lights': frame(
    '#F1E8F7',
    `<path d="M28 60 q72 40 144 0" stroke="#8A8798" stroke-width="2" fill="none"/>` +
      [[44, 70], [72, 80], [100, 84], [128, 80], [156, 70]]
        .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="#C9A0FF"/>` + (i % 2 ? '' : `<rect x="${x - 11}" y="${y + 12}" width="22" height="26" fill="#FFFFFF" stroke="#E7DCE8" stroke-width="2"/><rect x="${x - 8}" y="${y + 15}" width="16" height="14" fill="${PINK}"/>`))
        .join('')
  ),
  'ts-cardigan': frame(
    '#F3EADC',
    `<path d="M66 50 h68 l24 30 l-12 10 l-10 -10 v72 h-72 v-72 l-10 10 l-12 -10 z" fill="#F4E3C3"/><path d="M100 50 v112" stroke="#D8C39C" stroke-width="3"/><path d="M84 92 l3 7 l7 0 l-6 4 l2 7 l-6 -4 l-6 4 l2 -7 l-6 -4 l7 0 z M120 116 l3 7 l7 0 l-6 4 l2 7 l-6 -4 l-6 4 l2 -7 l-6 -4 l7 0 z" fill="${LAVENDER}"/>`
  ),
  'ts-disco': frame(
    '#1F1F2E',
    `<circle cx="100" cy="100" r="50" fill="#C9CCD6"/>` +
      [60, 80, 100, 120, 140].map(y => `<path d="M${100 - Math.sqrt(2500 - (y - 100) ** 2)} ${y} H${100 + Math.sqrt(2500 - (y - 100) ** 2)}" stroke="#8A8798" stroke-width="2"/>`).join('') +
      `<ellipse cx="100" cy="100" rx="20" ry="50" fill="none" stroke="#8A8798" stroke-width="2"/><ellipse cx="100" cy="100" rx="40" ry="50" fill="none" stroke="#8A8798" stroke-width="2"/><circle cx="84" cy="80" r="8" fill="#FFFFFF" opacity="0.8"/>`
  )
});

// Themed alternates, so "swap the rug / poster / lamp" stays on-theme
Object.assign(ILLUSTRATIONS, {
  'hp-rug-stripe': frame('#F3E3E0', rug(GOLD, BURGUNDY)),
  'hp-poster-express': frame(
    NAVY,
    `<rect x="42" y="38" width="116" height="124" rx="6" fill="#3B1218"/><rect x="58" y="96" width="76" height="34" rx="6" fill="${BURGUNDY}"/><rect x="124" y="84" width="18" height="46" rx="4" fill="${BURGUNDY}"/><rect x="62" y="102" width="12" height="10" rx="2" fill="${MUSTARD}"/><rect x="80" y="102" width="12" height="10" rx="2" fill="${MUSTARD}"/><rect x="98" y="102" width="12" height="10" rx="2" fill="${MUSTARD}"/><circle cx="72" cy="136" r="7" fill="#1F1F24"/><circle cx="96" cy="136" r="7" fill="#1F1F24"/><circle cx="120" cy="136" r="7" fill="#1F1F24"/><path d="M134 80 q8 -18 -4 -30 q14 4 14 18" fill="#E8E2D6" opacity="0.8"/><rect x="58" y="54" width="84" height="8" rx="4" fill="${GOLD}"/>`
  ),
  'hp-snitch-lamp': frame(
    NAVY,
    `<circle cx="100" cy="92" r="44" fill="${MUSTARD}" opacity="0.2"/><path d="M78 86 q-34 -22 -46 -6 q22 2 46 14 z M122 86 q34 -22 46 -6 q-22 2 -46 14 z" fill="#F4ECD8"/><circle cx="100" cy="92" r="22" fill="${GOLD}"/><path d="M86 84 q14 10 28 0" stroke="#A88418" stroke-width="2" fill="none"/><rect x="94" y="116" width="12" height="30" fill="#5C3A21"/><rect x="76" y="146" width="48" height="10" rx="5" fill="#5C3A21"/>`
  ),
  'ts-poster-midnights': frame(
    '#1F1F2E',
    `<rect x="48" y="36" width="104" height="128" rx="6" fill="#2E3466"/><circle cx="122" cy="70" r="16" fill="#F4ECD8"/><circle cx="130" cy="64" r="14" fill="#2E3466"/>` +
      [[64, 60], [84, 92], [70, 120], [118, 112], [136, 136], [96, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#FFFFFF"/>`).join('') +
      `<rect x="62" y="146" width="76" height="6" rx="3" fill="${LAVENDER}"/>`
  ),
  'ts-rug-shag': frame('#F1E8F7', rug(LAVENDER, '#FFFFFF')),
  'ts-moon-lamp': frame(
    '#1F1F2E',
    `<circle cx="100" cy="88" r="44" fill="#FFF3D6" opacity="0.18"/><circle cx="100" cy="88" r="34" fill="#F4ECD8"/><circle cx="88" cy="78" r="7" fill="#E5D9BF"/><circle cx="112" cy="98" r="9" fill="#E5D9BF"/><circle cx="106" cy="72" r="4" fill="#E5D9BF"/><path d="M84 124 h32 l-6 26 h-20 z" fill="${LAVENDER}"/>`
  )
});

// Superfan tier ("even more Star Wars / Harry Potter / Taylor Swift")
Object.assign(ILLUSTRATIONS, {
  'sw-falcon-poster': frame(
    NAVY,
    `<rect x="34" y="52" width="132" height="96" rx="6" fill="#24365F"/>` +
      [70, 90, 110, 130].map(y => `<line x1="40" y1="${y}" x2="160" y2="${y}" stroke="#6F8FC9" stroke-opacity="0.25" stroke-width="1"/>`).join('') +
      `<circle cx="96" cy="100" r="32" fill="none" stroke="#DDE6F7" stroke-width="3"/><circle cx="96" cy="100" r="10" fill="none" stroke="#DDE6F7" stroke-width="3"/><path d="M126 88 l26 -6 v14 z M126 112 l26 6 v-14 z" fill="none" stroke="#DDE6F7" stroke-width="3"/><path d="M64 98 a32 32 0 0 1 4 -18" stroke="#DDE6F7" stroke-width="3" fill="none"/>`
  ),
  'sw-helmet': frame(
    '#E4E9F0',
    `<path d="M58 112 q0 -64 42 -64 q42 0 42 64 v22 q-6 18 -42 18 q-36 0 -42 -18 z" fill="#FFFFFF" stroke="#C3C8D8" stroke-width="3"/><path d="M70 96 q14 -10 26 4 l-8 10 h-14 z M130 96 q-14 -10 -26 4 l8 10 h14 z" fill="#1F1F24"/><path d="M88 124 h24 l-4 18 h-16 z" fill="#3E4163"/><path d="M80 132 l-10 10 M120 132 l10 10" stroke="#3E4163" stroke-width="4" stroke-linecap="round"/>`
  ),
  'sw-xwing': frame(
    '#E4E9F0',
    `<path d="M40 100 l90 -10 l30 10 l-30 10 z" fill="#C3C8D8"/><path d="M76 96 l-24 -40 h12 l28 38 z M76 104 l-24 40 h12 l28 -38 z" fill="#9AA0A6"/><rect x="48" y="52" width="28" height="5" rx="2" fill="#D94141"/><rect x="48" y="143" width="28" height="5" rx="2" fill="#D94141"/><circle cx="130" cy="100" r="5" fill="#3E4163"/>`
  ),
  'sw-r2d2-bin': frame(
    '#E4E9F0',
    `<path d="M66 70 a34 30 0 0 1 68 0 z" fill="#C3C8D8"/><rect x="66" y="70" width="68" height="84" rx="6" fill="#FFFFFF" stroke="#C3C8D8" stroke-width="3"/><circle cx="104" cy="56" r="7" fill="#1F1F24"/><rect x="76" y="82" width="20" height="10" rx="2" fill="#2B5DB8"/><rect x="104" y="82" width="20" height="10" rx="2" fill="#2B5DB8"/><rect x="88" y="102" width="24" height="34" rx="3" fill="#2B5DB8"/><rect x="74" y="102" width="8" height="40" rx="2" fill="#C3C8D8"/><rect x="118" y="102" width="8" height="40" rx="2" fill="#C3C8D8"/>`
  ),
  'hp-banner': frame(
    '#F3EADC',
    `<rect x="62" y="36" width="76" height="8" rx="4" fill="#5C3A21"/><path d="M68 44 h64 v100 l-32 -18 l-32 18 z" fill="${BURGUNDY}"/><path d="M84 76 l16 -12 l16 12 v18 q-16 14 -32 0 z" fill="${GOLD}"/><path d="M92 82 l8 -6 l8 6 v8 q-8 7 -16 0 z" fill="${BURGUNDY}"/>`
  ),
  'hp-sorting-hat': frame(
    '#F3EADC',
    `<ellipse cx="100" cy="146" rx="58" ry="12" fill="#5C3A21"/><path d="M62 144 q20 -30 26 -70 q6 -30 30 -30 q-10 16 -2 40 q10 30 26 60 z" fill="#7B4A2A"/><path d="M86 116 q10 8 24 0" stroke="#3E2414" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M90 100 q4 -4 8 0 M106 100 q4 -4 8 0" stroke="#3E2414" stroke-width="3" fill="none" stroke-linecap="round"/>`
  ),
  'hp-chess': frame(
    '#F3EADC',
    `<g transform="translate(100 118) skewX(-18)"><rect x="-56" y="-32" width="112" height="64" rx="4" fill="#E8D5A8"/>` +
      Array.from({ length: 16 }, (_, i) => ((Math.floor(i / 4) + i) % 2 ? `<rect x="${-56 + (i % 4) * 28}" y="${-32 + Math.floor(i / 4) * 16}" width="28" height="16" fill="#3B3A40"/>` : '')).join('') +
      `</g><path d="M70 96 h14 l-3 -22 q4 -8 -4 -12 q-8 4 -4 12 z" fill="#FFFFFF"/><path d="M118 98 h16 l-4 -26 q6 -10 -4 -14 q-10 4 -4 14 z" fill="#1F1F24"/>`
  ),
  'ts-albums': frame(
    '#F1E8F7',
    ['#B9A3D6', '#F4B6C2', '#1F2244', '#F1B84B', '#6E8F5C', '#E06B4A', '#2E3466', '#F4ECD8', '#7A1F2B', '#9AA0A6', '#C9A0FF', '#D8B48C']
      .map((c, i) => `<rect x="${34 + (i % 4) * 34}" y="${50 + Math.floor(i / 4) * 34}" width="30" height="30" rx="3" fill="${c}"/>`)
      .join('')
  ),
  'ts-mic': frame(
    '#1F1F2E',
    `<circle cx="100" cy="66" r="24" fill="#E8E2F2"/>` +
      [[88, 56], [100, 50], [112, 56], [92, 70], [108, 70], [100, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#FFFFFF"/>`).join('') +
      `<path d="M92 88 h16 l-4 56 h-8 z" fill="${LAVENDER}"/><rect x="76" y="144" width="48" height="10" rx="5" fill="${LAVENDER}"/>`
  ),
  'ts-vinyl-crate': frame(
    '#F1E8F7',
    [60, 78, 96, 114, 132].map((x, i) => `<circle cx="${x + 6}" cy="86" r="26" fill="#1F1F24"/><circle cx="${x + 6}" cy="86" r="8" fill="${[PINK, LAVENDER, MUSTARD, PINK, LAVENDER][i]}"/>`).join('') +
      `<rect x="40" y="96" width="120" height="58" rx="6" fill="${WOOD}"/><rect x="84" y="108" width="32" height="10" rx="5" fill="#B08A62"/>`
  )
});

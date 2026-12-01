// designAgent.js - Turns a free-form design request ("make it cozy", "I like basketball",
// "design my room") into a step-by-step plan the chat agent executes live in the studio:
// restyle colors -> rearrange furniture -> place real Amazon products (wall, desk, bed, floor).
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { INTEREST_PACKS } from '../data/interestPacks';

// Vibes: what an interest or mood turns into. Products are in priority order.
const VIBES = [
  {
    id: 'cozy',
    name: 'Cozy',
    keywords: ['cozy', 'cosy', 'warm', 'comfy', 'comfortable', 'hygge', 'snug', 'relax', 'chill', 'soft', 'homey'],
    themeId: 'cozy-boho-terracotta',
    layout: 'default',
    products: ['rug-boho-sage', 'light-fairy-curtain', 'throw-pillows', 'weighted-blanket', 'lamp-sunset', 'plant-monstera-fake', 'bed-wedge-pillow'],
    intro: "Let's make it the coziest room on the floor. Watch the studio:",
    outro: 'Warm light, soft layers, zero dorm-room harshness.'
  },
  {
    id: 'study',
    name: 'Study',
    keywords: ['study', 'focus', 'productive', 'productivity', 'homework', 'finals', 'exam', 'work', 'organized', 'organised', 'minimal', 'clean', 'japandi', 'school'],
    themeId: 'warm-sage-minimalist',
    layout: 'window-desks',
    layoutLabel: 'Moved your desk under the window for natural study light',
    products: ['desk-lamp-led', 'desk-organizer', 'monitor', 'cork-board', 'power-strip', 'headphones', 'bed-wedge-pillow'],
    intro: 'Building you a focus zone. Watch the studio:',
    outro: 'Good light, a clear desk and fewer excuses during finals.'
  },
  {
    id: 'gaming',
    name: 'Gaming',
    keywords: ['game', 'games', 'gaming', 'gamer', 'esports', 'xbox', 'playstation', 'ps5', 'nintendo', 'switch', 'tech', 'computer', 'pc', 'coding', 'code', 'streaming', 'stream', 'twitch', 'lofi', 'lo-fi'],
    themeId: 'modern-tech-lofi',
    layout: 'lofted',
    layoutLabel: 'Lofted your bed and built a battlestation underneath',
    products: ['monitor', 'led-strip', 'headphones', 'lamp-bar-screen', 'bean-bag', 'bluetooth-speaker', 'rug-tech-dark'],
    intro: 'Battlestation incoming. Watch the studio:',
    outro: 'RGB on, glare off, and a bean bag for the couch-co-op nights.'
  },
  {
    id: 'sports',
    name: 'Game Day',
    keywords: ['basketball', 'football', 'soccer', 'baseball', 'hockey', 'tennis', 'volleyball', 'lacrosse', 'sports', 'sport', 'gym', 'athlete', 'nba', 'nfl', 'team', 'fitness', 'running'],
    themeId: 'modern-tech-lofi',
    layout: 'default',
    products: ['poster-pennant', 'led-strip', 'bluetooth-speaker', 'bean-bag', 'cork-board', 'laundry-hamper', 'storage-ottoman'],
    intro: 'Game-day energy, coming up. Watch the studio:',
    outro: 'Pennants up, speaker loud, and a real hamper for the gym clothes.'
  },
  {
    id: 'music',
    name: 'Music',
    keywords: ['music', 'guitar', 'piano', 'band', 'concert', 'concerts', 'singer', 'singing', 'rap', 'hip hop', 'hiphop', 'dj', 'taylor', 'swift', 'kpop', 'k-pop', 'vinyl', 'spotify'],
    themeId: 'cozy-boho-terracotta',
    layout: 'default',
    products: ['bluetooth-speaker', 'headphones', 'led-strip', 'poster-gallery-set', 'tapestry', 'bean-bag'],
    intro: 'Turning it into your listening room. Watch the studio:',
    outro: 'Good sound, mood lighting and walls that say who you are.'
  },
  {
    id: 'plants',
    name: 'Plant Lover',
    keywords: ['plant', 'plants', 'nature', 'garden', 'gardening', 'boho', 'earthy', 'green', 'botanical', 'flowers', 'outdoors', 'hiking'],
    themeId: 'warm-sage-minimalist',
    layout: 'default',
    products: ['plant-pothos', 'plant-monstera-fake', 'rug-jute-stripe', 'poster-gallery-set', 'photo-clips', 'throw-pillows'],
    intro: 'Bringing the outdoors in. Watch the studio:',
    outro: 'All the green, none of the watering stress (they’re faux).'
  },
  {
    id: 'reading',
    name: 'Dark Academia',
    keywords: ['book', 'books', 'reading', 'read', 'library', 'academia', 'writer', 'writing', 'poetry', 'literature', 'classic', 'history', 'vintage'],
    themeId: 'dark-academia-classic',
    layout: 'default',
    products: ['bed-wedge-pillow', 'floor-lamp', 'poster-art-print', 'cork-board', 'weighted-blanket', 'rug-tech-dark'],
    intro: 'Setting up your reading nook. Watch the studio:',
    outro: 'A proper reading corner with lamplight and a pillow you can sit up in.'
  },
  {
    id: 'memories',
    name: 'Memories',
    keywords: ['photo', 'photos', 'photography', 'camera', 'memories', 'friends', 'polaroid', 'instax', 'pinterest', 'aesthetic', 'art', 'drawing', 'painting', 'creative'],
    themeId: 'cozy-boho-terracotta',
    layout: 'default',
    products: ['polaroid', 'photo-clips', 'poster-gallery-set', 'light-fairy-curtain', 'cork-board', 'tapestry'],
    intro: 'Making a wall of memories. Watch the studio:',
    outro: 'Snap it, clip it, light it up.'
  },
  {
    id: 'coastal',
    name: 'Coastal',
    keywords: ['beach', 'ocean', 'coastal', 'surf', 'surfing', 'summer', 'sea', 'sailing', 'island', 'tropical'],
    themeId: 'coastal-breeze-neutral',
    layout: 'default',
    products: ['rug-jute-stripe', 'light-fairy-curtain', 'mirror-arch-white', 'plant-pothos', 'throw-pillows', 'poster-art-print'],
    intro: 'Bringing the beach to campus. Watch the studio:',
    outro: 'Light, airy and a little salty.'
  },
  {
    id: 'coffee',
    name: 'Café',
    keywords: ['coffee', 'tea', 'barista', 'latte', 'matcha', 'cafe', 'café', 'baking', 'cooking'],
    themeId: 'cozy-boho-terracotta',
    layout: 'default',
    products: ['app-keurig-mini', 'electric-kettle', 'water-bottle-filter', 'org-cart-cream', 'lamp-sunset', 'rug-boho-sage'],
    intro: 'Opening your in-room café. Watch the studio:',
    outro: 'Morning coffee without the dining-hall line.'
  }
];

// Used for "design my room", "what should I add" and interests we don't have a set for yet
const ESSENTIALS = {
  id: 'essentials',
  name: 'Finished',
  themeId: null,
  layout: null,
  products: ['rug-boho-sage', 'desk-lamp-led', 'light-fairy-curtain', 'poster-art-print', 'org-underbed-bins', 'mattress-protector', 'plant-monstera-fake'],
  intro: "Let's finish your room. Watch the studio:",
  outro: 'The essentials are in — tell me what you love and I’ll personalize it.'
};

const DESIGN_INTENT = /\b(design|decorate|decor|style|restyle|makeover|furnish|fill|set ?up|vibe|theme|aesthetic|finish|complete|make (it|my room|the room|this room)|transform|what should i (add|get|buy)|what'?s missing|ideas for my room)\b/;
const INTEREST_PHRASE = /\b(i (really )?(like|love|enjoy|am into)|i'?m (really )?into|i'?m a (big )?fan of|fan of|obsessed with|into)\s+([a-z0-9' &-]{2,40})/;
// Specific one-off commands handled elsewhere (add a rug, loft my bed, budget, rules, undo…)
const DIRECT_COMMAND = /^(please\s+)?(add|put|place|move|loft|remove|delete|undo|show|check|switch|reset)\b|\b(budget|rules?|allowed|undo|loft|window desk)\b/;

const wordHit = (text, kw) => new RegExp(`(^|[^a-z])${kw.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}([^a-z]|$)`).test(text);

function describeStep(product) {
  const t = product.threeD || {};
  const short = product.title.split(/,|\s\(|\s[–-]\s/)[0].trim();
  if (t.type === 'bedding' || t.type === 'throw' || t.type === 'topper') return `Dressed the bed with the ${short}`;
  if (t.mount === 'wall') return `Hung the ${short} on the wall`;
  if (t.surface) return `Put the ${short} on your desk`;
  if (t.type === 'rug') return `Laid the ${short}`;
  return `Placed the ${short}`;
}

/**
 * Returns a plan { name, intro, themeId, layout, steps, outro, note } or null when the
 * message isn't a design request (so the regular command handler answers it).
 */
export function planDesign(rawText, dormState) {
  const text = rawText.toLowerCase().trim();

  // Hand-built fan packs first (e.g. Star Wars)
  const pack = INTEREST_PACKS.find(p => p.keywords.some(k => text.includes(k)));
  if (pack) return pack;

  const interest = text.match(INTEREST_PHRASE)?.[6]?.replace(/[.!?]+$/, '').trim();
  const hasIntent = DESIGN_INTENT.test(text) || !!interest;
  const vibe = VIBES.find(v => v.keywords.some(k => wordHit(text, k)));

  if (DIRECT_COMMAND.test(text) && !hasIntent) return null;
  if (!hasIntent && !vibe) return null;

  const base = vibe || ESSENTIALS;
  const inRoom = new Set((dormState?.roomItems || []).map(i => i.catalogId));
  const steps = [];
  if (base.themeId && base.themeId !== dormState?.selectedThemeId) {
    steps.push({ kind: 'theme', themeId: base.themeId, label: `Restyled the colors for a ${base.name.toLowerCase()} look` });
  }
  if (base.layout && base.layout !== (dormState?.activeLayout || 'default')) {
    steps.push({ kind: 'layout', layout: base.layout, label: base.layoutLabel || 'Rearranged the furniture to open up the room' });
  }
  base.products
    .map(id => CATALOG_PRODUCTS.find(p => p.id === id))
    .filter(p => p && !inRoom.has(p.id))
    .forEach(p => steps.push({ kind: 'add', productId: p.id, label: describeStep(p) }));

  const unknownInterest = interest && !vibe;
  return {
    id: base.id,
    name: unknownInterest ? '' : base.name,
    intro: unknownInterest
      ? `I don't have ${/^[aeiou]/i.test(interest) ? 'an' : 'a'} ${interest} collection yet, so I'm building you a great base room — search "${interest}" in the buy list to add your own pieces. Watch the studio:`
      : base.intro,
    themeId: base.themeId,
    layout: base.layout,
    steps,
    outro: base.outro
  };
}

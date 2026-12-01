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
    products: base.products,
    outro: unknownInterest
      ? `Search **"${interest}"** in the buy list to add your own ${interest} pieces.`
      : base.outro,
    followUps: ['Show it at night', `Add more ${unknownInterest || !base.name ? '' : `${base.name.toLowerCase()} `}pieces`, 'Swap the rug', 'Make it cheaper']
  };
}

// Chips only make sense if they'd do something right now (no "swap the rug" without a rug,
// no "show it at night" when it's already night, no "add a bean bag" once it's in the room).
export function availableFollowUps(list, dormState) {
  if (!list?.length) return [];
  const items = (dormState?.roomItems || []).filter(i => i.deletable);
  const has = pred => items.some(i => !i.isPreOwned && pred(i));
  const night = dormState?.atmosphereMode === 'cozy-evening';
  return list.filter(chip => {
    const c = chip.toLowerCase();
    if (c === 'show it at night') return !night;
    if (c === 'show it in the day') return night;
    const swap = c.match(/^swap the (\w+)/);
    if (swap) {
      const target = SWAP_TARGETS.find(t => t.words.includes(swap[1]));
      return target ? has(i => target.match({ type: i.type, mount: i.mount })) : true;
    }
    const add = c.match(/^add an? (.+)$/);
    if (add) {
      const words = add[1].replace(/s$/, '');
      return !items.some(i => (productOf(i)?.title || i.name || '').toLowerCase().includes(words));
    }
    return true;
  });
}

// ---------------------------------------------------------------------------
// Follow-ups: small, visible edits to a room the stylist already designed
// ("show it at night", "add more Harry Potter", "swap the rug", "make it cheaper").
// ---------------------------------------------------------------------------

const shortName = product => product.title.split(/,|\s\(|\s[–-]\s|\s\/\s/)[0].trim();
// Only one of these fits in a dorm room at a time
const SINGLE_SLOT_TYPES = ['rug', 'bedding'];
const productOf = item => CATALOG_PRODUCTS.find(p => p.id === item.catalogId);

// What the user calls something -> how the room stores it
const SWAP_TARGETS = [
  { words: ['rug', 'carpet'], match: t => t.type === 'rug', verbs: ['Rolled up', 'Laid'] },
  { words: ['poster', 'art', 'print', 'picture'], match: t => t.type === 'poster', verbs: ['Took down', 'Hung'] },
  { words: ['lamp'], match: t => t.type === 'lamp', verbs: ['Swapped out', 'Set out'] },
  { words: ['bedding', 'comforter', 'duvet', 'sheets'], match: t => t.type === 'bedding', verbs: ['Stripped', 'Dressed the bed with'] },
  { words: ['blanket', 'throw'], match: t => t.type === 'throw', verbs: ['Folded away', 'Added'] },
  { words: ['lights', 'light'], match: t => t.type === 'fairylights', verbs: ['Took down', 'Strung up'] }
];

const sameSlot = (a, b) => a.type === b.type && (a.mount || 'floor') === (b.mount || 'floor');
// Fan-pack items (Star Wars, Harry Potter, Taylor Swift) only appear inside their own design
const FAN_PREFIX = /^(sw|hp|ts)-/;
const fitsDesign = (product, packIds) => !FAN_PREFIX.test(product.id) || packIds.includes(product.id);

/**
 * Returns a plan (same shape as planDesign) or null when the message isn't a follow-up.
 * `context` is the last design the stylist built (a pack or vibe), if any.
 */
export function planFollowUp(rawText, dormState, context) {
  const text = rawText.toLowerCase().trim();
  const items = (dormState?.roomItems || []).filter(i => i.deletable);
  const inRoom = new Set(items.map(i => i.catalogId));
  const pack = context || INTEREST_PACKS.find(p => p.themeId === dormState?.selectedThemeId) || null;
  const packIds = pack
    ? [
        ...(pack.steps || []).filter(s => s.kind === 'add').map(s => s.productId),
        ...(pack.products || []),
        ...(pack.extras || []),
        ...(pack.alternates || [])
      ]
    : [];
  const filledSlot = type => items.some(i => i.type === type);
  const others = (pack?.followUps || []).filter(f => !text.includes(f.toLowerCase()));

  // Night / day
  if (/\b(at night|night ?mode|nighttime|lights? (off|out|down)|after dark|evening)\b/.test(text)) {
    return {
      kind: 'followup',
      intro: 'Dimming the lights:',
      steps: [{ kind: 'night', label: 'Switched to night mode — every glow comes from something in your room' }],
      summary: () => 'Here it is after dark ✨',
      followUps: [...new Set(['Show it in the day', ...others.filter(f => f !== 'Show it at night')])]
    };
  }
  if (/\b(daytime|in the day|day ?mode|morning|lights? on)\b/.test(text)) {
    return {
      kind: 'followup',
      intro: 'Opening the blinds:',
      steps: [{ kind: 'day', label: 'Back to daylight' }],
      summary: () => 'Good morning ☀️',
      followUps: [...new Set(['Show it at night', ...others.filter(f => f !== 'Show it in the day')])]
    };
  }

  // Add more of the current design
  if (/\badd more\b|\bmore (of )?(this|that|stuff|pieces)\b/.test(text)) {
    // Extras only (never re-add a piece the user just swapped out), and never a second rug or bedding set
    const pool = pack?.extras?.length ? pack.extras : pack?.products || [];
    const ids = [...new Set(pool)].filter(id => {
      const product = CATALOG_PRODUCTS.find(p => p.id === id);
      return product && !inRoom.has(id) && !(SINGLE_SLOT_TYPES.includes(product.threeD?.type) && filledSlot(product.threeD.type));
    });
    return {
      kind: 'followup',
      intro: pack?.name ? `More ${pack.name}, coming up:` : 'Adding a few more pieces:',
      steps: ids.slice(0, 4).map(id => ({ kind: 'add', productId: id, label: describeStep(CATALOG_PRODUCTS.find(p => p.id === id)) })),
      emptyText: pack
        ? `Your room already has every ${pack.name ? `${pack.name} ` : ''}piece I've got ✨ Try **"swap the rug"** or **"make it cheaper"**.`
        : 'Tell me what you love first — try **"I like Harry Potter"** — and I can keep adding to it.',
      followUps: others
    };
  }

  // Swap one piece for another of the same kind
  const swapTarget = /\b(swap|change|replace|switch|different|another)\b/.test(text)
    ? SWAP_TARGETS.find(t => t.words.some(w => new RegExp(`\\b${w}s?\\b`).test(text)))
    : null;
  if (swapTarget) {
    const word = swapTarget.words[0];
    // Never swap out something the student is bringing from home
    const ofKind = [...items].reverse().filter(i => !i.isPreOwned && swapTarget.match({ type: i.type, mount: i.mount }));
    // Prefer the piece whose name says what was asked for ("swap the poster" -> a poster, not the pennants)
    const named = ofKind.find(i => swapTarget.words.some(w => new RegExp(`\\b${w}`, 'i').test(productOf(i)?.title || i.name)));
    const current = named || ofKind[0];
    if (!current) {
      const owned = items.some(i => i.isPreOwned && swapTarget.match({ type: i.type, mount: i.mount }));
      return {
        kind: 'followup',
        intro: '',
        steps: [],
        emptyText: owned
          ? `The only ${word} in your room is one you're bringing from home, so I'll leave it. Say **"add a ${word}"** if you want another.`
          : `There's no ${word} in your room yet — say **"add a ${word}"** and I'll pick one.`
      };
    }
    const currentProduct = productOf(current);
    const slot = { type: current.type, mount: current.mount };
    const candidates = CATALOG_PRODUCTS.filter(p => p.threeD && !inRoom.has(p.id) && sameSlot(p.threeD, slot) && fitsDesign(p, packIds));
    // Same design first, then the same kind of thing by name, then anything that fits the spot
    const replacement =
      candidates.find(p => (pack?.alternates || []).includes(p.id)) ||
      candidates.find(p => packIds.includes(p.id)) ||
      candidates.find(p => swapTarget.words.some(w => new RegExp(`\\b${w}`, 'i').test(p.title))) ||
      candidates[0];
    if (!replacement) {
      return { kind: 'followup', intro: '', steps: [], emptyText: `I don't have another ${word} to swap in yet — try searching the buy list.` };
    }
    const diff = replacement.price - (currentProduct?.price || 0);
    const diffText = Math.abs(diff) < 0.01 ? 'same price' : `${diff > 0 ? '+' : '−'}$${Math.abs(diff).toFixed(2)}`;
    return {
      kind: 'followup',
      intro: `Trying a different ${word}:`,
      steps: [
        { kind: 'remove', itemId: current.id, label: `${swapTarget.verbs[0]} the ${currentProduct ? shortName(currentProduct) : current.name}` },
        { kind: 'add', productId: replacement.id, label: `${swapTarget.verbs[1]} the ${shortName(replacement)}` }
      ],
      summary: () => `🔁 Swapped in the **${shortName(replacement)}** (${diffText}). Your buy list is updated.`,
      followUps: others
    };
  }

  // Make it cheaper: swap the priciest items for cheaper ones of the same kind, or drop them
  const underMatch = text.match(/\bunder \$?(\d{2,5})\b/);
  if (/\b(cheaper|cheap|save money|lower (the )?(cost|price)|budget friendly|less expensive|too expensive)\b/.test(text) || underMatch) {
    const purchased = dormState?.purchasedItemIds || new Set();
    const toBuy = items
      .filter(i => !i.isPreOwned && !purchased.has(i.id))
      .map(i => ({ item: i, product: productOf(i) }))
      .filter(x => x.product);
    const total = toBuy.reduce((sum, x) => sum + x.product.price, 0);
    const target = underMatch ? Number(underMatch[1]) : total * 0.7;
    const steps = [];
    const used = new Set(inRoom);
    let running = total;
    // Keep what defines the look (themed bedding and posters); trim generic pieces before themed ones
    const signature = item => FAN_PREFIX.test(item.catalogId || '') && ['bedding', 'poster'].includes(item.type);
    const order = [...toBuy]
      .filter(x => !signature(x.item))
      .sort((a, b) => (FAN_PREFIX.test(a.product.id) - FAN_PREFIX.test(b.product.id)) || b.product.price - a.product.price);
    for (const { item, product } of order) {
      if (running <= target || steps.length >= (underMatch ? 14 : 6)) break;
      // Only like-for-like swaps (a rug for a rug, a lamp for a lamp); furniture-ish items are just dropped
      const swappable = ['rug', 'lamp', 'fairylights', 'throw'].includes(item.type);
      const cheaper = swappable
        ? CATALOG_PRODUCTS
            .filter(p => p.threeD && !used.has(p.id) && sameSlot(p.threeD, { type: item.type, mount: item.mount }) && p.price < product.price * 0.6 && fitsDesign(p, packIds))
            .sort((a, b) => a.price - b.price)[0]
        : null;
      steps.push({
        kind: 'remove',
        itemId: item.id,
        label: cheaper ? `Swapped the ${shortName(product)} ($${product.price.toFixed(2)})` : `Removed the ${shortName(product)} (−$${product.price.toFixed(2)})`
      });
      if (cheaper) {
        used.add(cheaper.id);
        steps.push({ kind: 'add', productId: cheaper.id, label: `…for the ${shortName(cheaper)} ($${cheaper.price.toFixed(2)})` });
        running -= product.price - cheaper.price;
      } else {
        running -= product.price;
      }
    }
    return {
      kind: 'followup',
      intro: underMatch ? `Getting you under $${target}:` : 'Trimming the cost without losing the look:',
      steps,
      summary: () =>
        underMatch && running > target
          ? `💸 Saved **$${(total - running).toFixed(2)}** — **$${running.toFixed(2)}** is as low as I can go without losing the pieces that make the look.`
          : `💸 Saved **$${(total - running).toFixed(2)}** — still to buy is now **$${running.toFixed(2)}**.`,
      emptyText:
        total === 0
          ? 'Nothing to trim — your buy list is empty.'
          : total <= target
            ? `You're already under $${target} ($${total.toFixed(2)}) ✓`
            : `You're at $${total.toFixed(2)} and I can't trim more without emptying the room.`,
      followUps: others
    };
  }

  // "add a lamp": the current design's version if there is one, else any matching product
  const addMatch = text.match(/\badd (?:a |an |some |the |another |more )?([a-z ]{3,30})$/);
  if (addMatch) {
    const want = addMatch[1].trim().replace(/s$/, '');
    // One rug / one bedding set per room: offer a swap instead of stacking a second one
    const slotWord = { rug: 'rug', carpet: 'rug', comforter: 'bedding', bedding: 'bedding', duvet: 'bedding' }[want];
    const existing = slotWord && items.find(i => i.type === slotWord);
    if (existing) {
      const name = productOf(existing) ? shortName(productOf(existing)) : existing.name;
      return {
        kind: 'followup',
        intro: '',
        steps: [],
        emptyText: `You already have the **${name}** — want me to swap it for a different one?`,
        followUps: [slotWord === 'rug' ? 'Swap the rug' : 'Swap the bedding']
      };
    }
    // Whole-word match ("lamp" must not match "Clamp"); items whose type is the word come first
    const wordRe = new RegExp(`\\b${want.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\b`, 'i');
    const matches = p => p && !inRoom.has(p.id) && (p.threeD?.type === want || wordRe.test(p.title));
    const byType = list => [...list].sort((a, b) => (b.threeD?.type === want) - (a.threeD?.type === want));
    const themedIds = [...(pack?.extras || []), ...(pack?.alternates || []), ...packIds];
    const themed = byType([...new Set(themedIds)].map(id => CATALOG_PRODUCTS.find(p => p.id === id)).filter(matches))[0];
    const any = themed || byType(CATALOG_PRODUCTS.filter(p => p.threeD && matches(p) && fitsDesign(p, packIds)))[0];
    if (any) {
      return {
        kind: 'followup',
        intro: themed ? `A ${pack.name} ${want}, coming up:` : `Adding a ${want}:`,
        steps: [{ kind: 'add', productId: any.id, label: describeStep(any) }],
        followUps: others
      };
    }
  }

  return null;
}

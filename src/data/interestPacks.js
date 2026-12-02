// interestPacks.js - Fan "design packs" the stylist can build into the room end to end.
// Each step is executed in order by the chat agent so the user watches the studio change.
// extras: pieces added on "add more <name>"; alternates: on-theme pieces used only for swaps;
// superfan + maxThemeId: the next level up ("even more Star Wars"), with deeper wall colors;
// followUps: chips offered once the room is built (filtered to what makes sense at that moment).

export const INTEREST_PACKS = [
  {
    id: 'star-wars',
    name: 'Star Wars',
    keywords: ['star wars', 'starwars', 'jedi', 'sith', 'yoda', 'grogu', 'mandalorian', 'darth', 'vader', 'lightsaber', 'stormtrooper', 'skywalker'],
    intro: "A galaxy far, far away — coming right up. Watch the studio, I'm designing it now:",
    themeId: 'star-wars',
    layout: 'window-desks',
    steps: [
      { kind: 'theme', label: 'Switched your colors to deep-space navy, grey & Sith red' },
      { kind: 'layout', label: 'Moved your desk under the window — your cockpit view' },
      { kind: 'add', productId: 'sw-comforter', label: 'Dressed the bed with the Star Wars comforter set' },
      { kind: 'add', productId: 'sw-poster', label: 'Hung the framed Star Wars poster' },
      { kind: 'add', productId: 'sw-lights', label: 'Strung Stormtrooper lights along the wall' },
      { kind: 'add', productId: 'sw-deathstar-lamp', label: 'Put the Death Star lamp on your desk' },
      { kind: 'add', productId: 'sw-lego', label: 'Set up the LEGO Star Wars build on the desk' },
      { kind: 'add', productId: 'sw-lightsaber-light', label: 'Added a Darth Vader lightsaber mood light' },
      { kind: 'add', productId: 'sw-grogu', label: 'Grogu is guarding your desk' },
      { kind: 'add', productId: 'sw-rug', label: 'Laid the Death Star rug beside the bed' }
    ],
    extras: ['headphones', 'led-strip'],
    // "Even more Star Wars": the superfan tier, with deeper colors
    superfan: ['sw-falcon-poster', 'sw-helmet', 'sw-xwing', 'sw-r2d2-bin'],
    maxThemeId: 'star-wars-max',
    maxLabel: 'Deepened the walls to full Imperial grey',
    alternates: ['rug-tech-dark', 'desk-lamp-led'],
    outro: 'May the Force be with your GPA. Everything is in your buy list with real Amazon links.',
    followUps: ['Show it at night', 'Add more Star Wars', 'Swap the rug', 'Make it cheaper']
  },
  {
    id: 'harry-potter',
    name: 'Harry Potter',
    keywords: ['harry potter', 'potter', 'hogwarts', 'gryffindor', 'slytherin', 'ravenclaw', 'hufflepuff', 'hermione', 'dumbledore', 'wizarding', 'wizard'],
    intro: "Accio dorm room! Watch the studio, I'm casting it now:",
    themeId: 'hogwarts',
    layout: 'lofted',
    steps: [
      { kind: 'theme', label: 'Switched your colors to castle stone, burgundy & gold' },
      { kind: 'layout', label: 'Lofted your bed and tucked a study nook underneath' },
      { kind: 'add', productId: 'hp-comforter', label: 'Dressed the bed in the Hogwarts house comforter' },
      { kind: 'add', productId: 'hp-throw', label: 'Folded a Gryffindor throw at the foot of the bed' },
      { kind: 'add', productId: 'hp-poster', label: "Hung the Marauder's Map" },
      { kind: 'add', productId: 'hp-candles', label: 'Floated LED candles along the wall' },
      { kind: 'add', productId: 'hp-wand-lamp', label: 'Put the wand lamp on your desk' },
      { kind: 'add', productId: 'hp-lego', label: 'Set the LEGO Hogwarts castle on the desk' },
      { kind: 'add', productId: 'hp-hedwig', label: 'Hedwig is perched on your desk' },
      { kind: 'add', productId: 'hp-rug', label: 'Laid the Hogwarts crest rug' }
    ],
    extras: ['hp-trunk', 'hp-pennants', 'hp-books'],
    superfan: ['hp-banner', 'hp-sorting-hat', 'hp-chess'],
    maxThemeId: 'hogwarts-max',
    maxLabel: 'Deepened the walls to candlelit castle stone',
    alternates: ['hp-rug-stripe', 'hp-poster-express', 'hp-snitch-lamp'],
    outro: 'Mischief managed. Prices marked "est." are estimates — tap Amazon to see live listings.',
    followUps: ['Show it at night', 'Add more Harry Potter', 'Swap the rug', 'Make it cheaper']
  },
  {
    id: 'taylor-swift',
    name: 'Taylor Swift',
    keywords: ['taylor swift', 'taylor', 'swiftie', 'eras tour', 'folklore', 'midnights', 'reputation'],
    intro: "Are you ready for it? Watch the studio, I'm designing your era:",
    themeId: 'eras',
    layout: 'window-desks',
    steps: [
      { kind: 'theme', label: 'Switched your colors to lavender, blush & gold' },
      { kind: 'layout', label: 'Moved your desk to the window — songwriting with a view' },
      { kind: 'add', productId: 'ts-comforter', label: 'Dressed the bed in a lavender comforter' },
      { kind: 'add', productId: 'ts-poster', label: 'Hung an Eras-inspired concert poster' },
      { kind: 'add', productId: 'ts-vinyl-frame', label: 'Framed three vinyl records on the wall' },
      { kind: 'add', productId: 'ts-neon', label: 'Lit up a pink neon sign' },
      { kind: 'add', productId: 'ts-lights', label: 'Clipped photos onto purple fairy lights' },
      { kind: 'add', productId: 'ts-record-player', label: 'Set a record player on your desk' },
      { kind: 'add', productId: 'ts-bracelet-kit', label: 'Left a friendship bracelet kit on the desk' },
      { kind: 'add', productId: 'ts-rug', label: 'Laid a pink faux fur rug' }
    ],
    extras: ['ts-cardigan', 'ts-disco', 'photo-clips'],
    superfan: ['ts-albums', 'ts-mic', 'ts-vinyl-crate'],
    maxThemeId: 'eras-max',
    maxLabel: 'Turned the walls up to full lavender',
    alternates: ['ts-rug-shag', 'ts-poster-midnights', 'ts-moon-lamp'],
    outro: 'Long live this room. Prices marked "est." are estimates — tap Amazon to see live listings.',
    followUps: ['Show it at night', 'Add more Taylor Swift', 'Swap the poster', 'Make it cheaper']
  }
];

export function findInterestPack(text) {
  const q = text.toLowerCase();
  return INTEREST_PACKS.find(pack => pack.keywords.some(k => q.includes(k))) || null;
}

export const packForTheme = themeId => (themeId && INTEREST_PACKS.find(p => p.themeId === themeId || p.maxThemeId === themeId)) || null;

// Every product a pack can put in the room (build, extras, superfan, swap alternates)
export const packProductIds = pack => [
  ...(pack.steps || []).filter(s => s.kind === 'add').map(s => s.productId),
  ...(pack.products || []),
  ...(pack.extras || []),
  ...(pack.superfan || []),
  ...(pack.alternates || [])
];

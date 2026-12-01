// interestPacks.js - Fan "design packs" the stylist can build into the room end to end.
// Each step is executed in order by the chat agent so the user watches the studio change.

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
      { kind: 'add', productId: 'sw-grogu', label: 'Grogu is guarding the dresser' },
      { kind: 'add', productId: 'sw-rug', label: 'Laid the Death Star rug beside the bed' }
    ],
    outro: 'May the Force be with your GPA. Everything is in your buy list with real Amazon links.'
  }
];

export function findInterestPack(text) {
  const q = text.toLowerCase();
  return INTEREST_PACKS.find(pack => pack.keywords.some(k => q.includes(k))) || null;
}

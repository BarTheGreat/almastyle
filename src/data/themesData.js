// themesData.js - Aesthetic Themes & Design Vibe Matching for Bentley Miller Hall Room 204
import { roomIllustration } from './roomIllustration';

export const DESIGN_THEMES = [
  {
    id: 'basic-room',
    isBasic: true,
    name: 'Basic Room',
    tagline: 'Just the furniture your school provides. Build your own look in the studio.',
    palette: {
      primary: '#1F2244',
      secondary: '#F0E2CC',
      accent: '#F1B84B',
      wood: '#D8B48C',
      wallColor: '#F4EFE8',
      rugColor: '#F0E2CC',
      beddingA: '#E9E4DA',
      beddingB: '#E9E4DA',
      lighting: '#FBF6EE'
    },
    moodKeywords: ['Blank canvas', 'Your way', 'Minimal'],
    description: 'Start with only the university furniture and add pieces yourself or with the AI stylist.',
    starterItemIds: []
  },
  {
    id: 'warm-sage-minimalist',
    name: 'Warm Sage & Japandi Minimalist',
    tagline: 'Engineered for Miller 204: Balances cool north daylight with soothing sage & oak furniture',
    badge: 'Miller Hall #1 Top Pick',
    palette: {
      primary: '#607274', // Sage slate
      secondary: '#DED0B6', // Warm oatmeal
      accent: '#B2C8BA', // Soft eucalyptus
      wood: '#A27B5C', // Natural oak
      wallColor: '#ECEFE4', // Warm off-white
      rugColor: '#C4B69B', // Bouclé cream
      beddingA: '#879782', // Sage green duvet
      beddingB: '#C8B6A6', // Sandy linen duvet
      lighting: '#FFF3E0' // Warm 2700K incandescent
    },
    moodKeywords: ['Calm', 'Organized', 'Earthy', 'Stress-free', 'Japandi'],
    description: "Specifically engineered for Bentley University Miller Hall Room 204's 10'×12' single. The cool, indirect daylight pouring through Room 204's large North-facing window is naturally softened by warm sage greens, textured oatmeal linens, and bouclé rugs. This palette integrates seamlessly with Bentley's standard honey-oak finish desks and wardrobes while preserving essential 8-inch clearance along the north window radiator convector and leaving generous 58-inch vertical bed lofting clearance for under-bed dressers.",
    matchVibe: "A serene, tranquil retreat after intensive classes, scientifically balanced for Miller Hall's cool northern daylight exposure.",
    previewImage: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
    starterItemIds: ['app-fridge-black', 'bed-topper-lucid', 'rug-boho-sage', 'lamp-sunset', 'light-curtain', 'org-cart-cream'],
    millerOptimization: {
      daylightStrategy: "Calibrates cool North-facing window daylight with 2700K warm amber glow to prevent sterile hospital vibes.",
      layoutFootprint: "Maintains a generous 5.5ft open central walkway across the 10'×12' (120 sq ft) single floor plan.",
      oakFurnitureMatch: "Soft eucalyptus and sage tones complement Bentley's standard honey-oak desks and 3-drawer dressers.",
      radiatorSafety: "Preserves 8\" airflow buffer along the north-wall baseboard radiator to prevent blocking heating convection.",
      loftingClearance: "Optimized for 58\" full lofting height, stashing the 3-drawer dresser and rolling utility cart under bed frames."
    },
    fitTips: [
      "North Window Light: Indirect northern skylight illuminates sage green without color distortion or afternoon glare.",
      "10'×12' Symmetry: Positions 5'×7' bouclé rug centered between beds, leaving clear transit pathways to the entrance.",
      "Oak Finish Harmony: Earthy greens transform university-issued oak furniture into intentional Japandi minimalism.",
      "Radiator & Loft Clearance: Safe 8\" buffer off the north sill convector heater while beds loft over dressers."
    ]
  },
  {
    id: 'modern-tech-lofi',
    name: 'Modern Tech & Lo-Fi Lounge',
    tagline: 'Custom for Miller 204: Glare-free north window workstations with integrated oak desk cable routing',
    badge: 'Bentley CS & Finance Favorite',
    palette: {
      primary: '#1E293B', // Slate dark
      secondary: '#475569', // Steel
      accent: '#6366F1', // Indigo glow
      wood: '#334155', // Charcoal ash
      wallColor: '#D6DAE6', // Cool mist
      rugColor: '#1E293B', // Charcoal geometry
      beddingA: '#1E293B', // Deep navy/slate
      beddingB: '#334155', // Heather gray
      lighting: '#A5B4FC' // 4000K daylight + cyber glow
    },
    moodKeywords: ['Sleek', 'High-Tech', 'Lo-Fi', 'Night Owl', 'Ergonomic'],
    description: "Architected around Miller Hall Room 204's physical constraints for high-focus students. Room 204's North-facing window provides consistent, glare-free ambient light ideal for dual-monitor setups, eliminating harsh afternoon reflections on screens. Deep slate tones and indigo LED backlighting modernize Bentley's university oak desks, while bed lofting opens up dedicated 58-inch height workstation alcoves underneath each frame, keeping all electronics safely elevated above the floor radiator.",
    matchVibe: "Sleek, ergonomic, and hyper-functional. Conceals wires and powers late-night coding or finance modeling sessions.",
    previewImage: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
    starterItemIds: ['app-fridge-black', 'lamp-bar-screen', 'rug-tech-dark', 'tech-cable-box', 'bed-sheet-slate', 'decor-led-strip'],
    millerOptimization: {
      daylightStrategy: "Capitalizes on glare-free North-facing diffuse daylight for flawless multi-monitor color accuracy.",
      layoutFootprint: "Dual workstation zones along East and West walls maximize open 10'×12' floor space.",
      oakFurnitureMatch: "Matte black and charcoal wire-management accessories contrast sharply against Bentley's oak surfaces.",
      radiatorSafety: "Directs all multi-outlet surge strips and electronics away from the north window radiator convection heat.",
      loftingClearance: "58\" bed lofting clearance creates a full ergonomic standing/sitting desk battle station underneath."
    },
    fitTips: [
      "Zero-Glare Daylight: North window orientation means zero direct solar glare on MacBook and external displays.",
      "10'×12' Power Layout: Cable channels route wiring to Miller Hall's perimeter wall outlets without floor trip hazards.",
      "Oak Finish Modernization: Slate gray and cyber indigo accents transform classic oak into a sleek modern studio.",
      "Radiator Safety Zone: Power strips kept 12\" away from window baseboard heaters to meet Bentley safety standards."
    ]
  },
  {
    id: 'coastal-breeze-neutral',
    name: 'New England Coastal Breeze',
    tagline: 'Bespoke for Miller 204: Expands the 10\'×12\' single with nautical whites and Waltham sky views',
    badge: 'Bentley Heritage Aesthetic',
    palette: {
      primary: '#1E3A8A', // Deep navy
      secondary: '#E0F2FE', // Sky mist
      accent: '#0284C7', // Coastal ocean
      wood: '#D4B996', // Driftwood pine
      wallColor: '#EAF3F6', // Crisp studio white
      rugColor: '#D1C7BD', // Woven jute texture
      beddingA: '#1E40AF', // Classic navy stripe
      beddingB: '#93C5FD', // Chambray blue
      lighting: '#FFFBF0' // Bright natural light
    },
    moodKeywords: ['Crisp', 'Breezy', 'Classic', 'Spacious', 'Preppy'],
    description: "Honors Bentley University's New England campus identity while maximizing perceived volume in Miller Hall Room 204. Crisp maritime blues, bright whites, and woven jute catch the abundant diffuse daylight from Room 204's North-facing window, making the 10'×12' footprint feel 30% larger and airier. High-contrast white accents brighten the natural honey-oak woodwork, while window blinds are kept neatly trimmed above the baseboard radiator for maximum winter heat circulation.",
    matchVibe: "Bright, airy, and collegiate. Maximizes visual openness, Waltham views, and fresh campus energy.",
    previewImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
    starterItemIds: ['app-fridge-white', 'rug-jute-stripe', 'bed-sheets-navy', 'lamp-brass-task', 'mirror-arch-white'],
    millerOptimization: {
      daylightStrategy: "High-LRV (light-reflectance-value) whites bounce north window skylight deep into the room.",
      layoutFootprint: "Expands the visual perception of the 192 sq ft footprint with clean, uncluttered perimeter sightlines.",
      oakFurnitureMatch: "Crisp navy textiles and driftwood accents create a timeless nautical contrast with university oak.",
      radiatorSafety: "Curtains and storage kept strictly above sill height so the north radiator warms the room unimpeded.",
      loftingClearance: "Supports mid-loft (36\" height) for rolling storage trunks without visually crowding the window sightline."
    },
    fitTips: [
      "North Window Daylight: Reflected daylight off crisp white bedding illuminates Miller 204 without turning harsh.",
      "10'×12' Space Illusion: Pale jute rugs and vertical striped accents make the 12-foot width feel open and expansive.",
      "Oak Contrast: Rich navy and sky-blue duvets make Bentley's honey-oak dressers pop with maritime character.",
      "Radiator Airflow: Keeps radiator convector vents 100% uncovered to maintain 70°F warmth during Boston winters."
    ]
  },
  {
    id: 'cozy-boho-terracotta',
    name: 'Warm Bohemian & Terracotta',
    tagline: 'Crafted for Miller 204: Counteracts cold New England winters with rich amber warmth & textured rugs',
    badge: 'Coziest Cold-Weather Layout',
    palette: {
      primary: '#C86D51', // Terracotta
      secondary: '#F5E6CA', // Cream vanilla
      accent: '#7D8F69', // Olive green
      wood: '#8D5B4C', // Rich cherry oak
      wallColor: '#F2DCCB', // Warm plaster
      rugColor: '#E6A15C', // Moroccan terracotta
      beddingA: '#C86D51', // Rust terracotta duvet
      beddingB: '#E0A96D', // Mustard amber throw
      lighting: '#FFD79E' // Golden sunset ambient
    },
    moodKeywords: ['Cozy', 'Warm', 'Artistic', 'Lush', 'Relaxed'],
    description: "Specifically curated to combat dreary Waltham winters in Nathan R. Miller Hall 204. The lack of direct southern sunlight through Room 204's North-facing window is counterbalanced by rich terracotta tones, warm mustard throws, and golden fairy lights. Layered Moroccan rugs insulate cold dorm floor tiles, while warm clay planters on the north window sill take full advantage of consistent northern daylight above the radiator convector. Lofted beds leave ample floor clearance for an intimate roommate lounge.",
    matchVibe: "Warm, textured, and artistic. Turns a brick-and-cinderblock residence hall into an indie coffee shop lounge.",
    previewImage: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
    starterItemIds: ['app-fridge-retro', 'rug-boho-moroccan', 'light-fairy-curtain', 'plant-monstera-fake', 'bed-throw-rust'],
    millerOptimization: {
      daylightStrategy: "Infuses warm 2200K amber lighting to counteract cool blue northern window exposure during overcast days.",
      layoutFootprint: "Zones the 10'×12' layout into sleeping, study, and a central social lounge with floor poufs.",
      oakFurnitureMatch: "Warm rust, cream, and terracotta tones harmonize perfectly with the golden undertones of Bentley oak.",
      radiatorSafety: "Elevates faux plants on window sill trays above radiator heat rising from the north baseboard.",
      loftingClearance: "High loft clearance (58\") creates a dedicated relaxation nook with macramé organizers below."
    },
    fitTips: [
      "Warm North Balancing: Golden terracotta bedding restores welcoming warmth lost from north-facing indirect sun.",
      "10'×12' Floor Insulation: Dual woven rugs cover 70% of floor tiles, blocking winter drafts along the north perimeter.",
      "Oak Wood Synergy: Natural rattan and terracotta duvets elevate standard Miller Hall oak into boho-chic warmth.",
      "Radiator Ledge Utility: Uses north window sill for ambient decor while keeping the radiator convector vents clear."
    ]
  },
  {
    id: 'dark-academia-classic',
    name: 'Dark Academia & Library Study',
    tagline: 'Custom for Miller 204: Elevates university oak into an elite scholarly study with glare-free north reading light',
    badge: 'Scholastic & Business Heritage',
    palette: {
      primary: '#243E36', // Forest green
      secondary: '#483434', // Deep espresso
      accent: '#C5A880', // Antique brass
      wood: '#5C3D2E', // Deep walnut
      wallColor: '#DCCFB9', // Antique parchment
      rugColor: '#2B3E35', // Vintage emerald weave
      beddingA: '#243E36', // Deep emerald velvet
      beddingB: '#3F2E23', // Walnut brown
      lighting: '#FFE2B0' // Vintage banker lamp glow
    },
    moodKeywords: ['Studious', 'Vintage', 'Rich', 'Scholastic', 'Sophisticated'],
    description: "Inspired by Bentley University's business heritage and Bentley Library aesthetic, specifically adapted for Miller Hall Room 204. Deep forest green, walnut hues, and vintage banker brass make standard university oak furniture feel regal and high-end. Miller 204's North-facing window provides consistent, shadow-free reading illumination with zero glare across desks. Symmetrical placement along the 10'×12' walls ensures 3-drawer dressers fit flush beneath lofted beds, maintaining compliant clearance around the heating convector.",
    matchVibe: "Sophisticated, focused, and scholarly. Ideal for ambitious students who take their study environment seriously.",
    previewImage: 'https://images.unsplash.com/photo-1540518614846-7ede433c4550?auto=format&fit=crop&w=800&q=80',
    starterItemIds: ['app-fridge-black', 'lamp-banker-brass', 'rug-vintage-emerald', 'bed-duvet-emerald', 'org-leather-desk'],
    millerOptimization: {
      daylightStrategy: "Diffused North-facing daylight provides soft, even reading illumination without eye-straining harsh contrast.",
      layoutFootprint: "Strict classical symmetry along the 16ft walls preserves open corridor to the wardrobe closet alcoves.",
      oakFurnitureMatch: "Forest green velvet and antique brass complement Bentley's oak desks with an executive heritage feel.",
      radiatorSafety: "12\" standoff between desks and north window convector ensures gentle, unblocked heating circulation.",
      loftingClearance: "Mid-loft configuration houses 3-drawer dressers and book organizer caddies beneath the bed frames."
    },
    fitTips: [
      "Diffuse Reading Light: North window provides the absolute best reading light in Miller Hall—steady all day.",
      "10'×12' Executive Layout: Parallel desk alignment along east/west walls creates individual private study zones.",
      "Oak Craftsmanship Upgrade: Deep hunter green and brushed brass make institutional oak look like fine library wood.",
      "Radiator Air Circulation: 12\" desk buffer allows baseboard radiator to evenly warm the room without drying out skin."
    ]
  }
];

// Applied by the stylist agent's fan packs; hidden from the Style step grid
DESIGN_THEMES.push({
  id: 'star-wars',
  hidden: true,
  keepDecor: true,
  name: 'Star Wars Command Center',
  tagline: 'Deep-space navy, Imperial grey and a little Sith red.',
  palette: {
    primary: '#1F2244',
    secondary: '#9AA0A6',
    accent: '#D94141',
    wood: '#8C8C94',
    wallColor: '#C3C8D8',
    rugColor: '#9AA0A6',
    beddingA: '#2B2D42',
    beddingB: '#2B2D42',
    lighting: '#E4E5F0'
  },
  moodKeywords: ['Galactic', 'Bold', 'Fandom'],
  description: 'Built by the AlmaStyle stylist from your love of Star Wars.',
  starterItemIds: []
});

DESIGN_THEMES.push(
  {
    id: 'hogwarts',
    hidden: true,
    keepDecor: true,
    name: 'Hogwarts Common Room',
    tagline: 'Castle stone, burgundy and gold, and a little candlelight.',
    palette: {
      primary: '#7A1F2B',
      secondary: '#C9A227',
      accent: '#C9A227',
      wood: '#7B4A2A',
      wallColor: '#D8CBB4',
      rugColor: '#7A1F2B',
      beddingA: '#7A1F2B',
      beddingB: '#7A1F2B',
      lighting: '#FFE9C2'
    },
    moodKeywords: ['Magical', 'Cozy', 'Fandom'],
    description: 'Built by the AlmaStyle stylist from your love of Harry Potter.',
    starterItemIds: []
  },
  {
    id: 'eras',
    hidden: true,
    keepDecor: true,
    name: 'Eras Era',
    tagline: 'Lavender, blush and a little sparkle.',
    palette: {
      primary: '#B9A3D6',
      secondary: '#F4B6C2',
      accent: '#F1B84B',
      wood: '#D8B48C',
      wallColor: '#EADDF1',
      rugColor: '#F4B6C2',
      beddingA: '#B9A3D6',
      beddingB: '#B9A3D6',
      lighting: '#FFF0F6'
    },
    moodKeywords: ['Sparkly', 'Dreamy', 'Fandom'],
    description: 'Built by the AlmaStyle stylist from your love of Taylor Swift.',
    starterItemIds: []
  }
);

// Each style's preview is an illustrated dorm room in that style's own colors (not a stock photo)
DESIGN_THEMES.forEach(t => {
  t.previewImage = roomIllustration(t.palette);
});

// "Even more" versions of the fan themes: same look, deeper walls
[
  ['star-wars', 'star-wars-max', '#9EA6BF'],
  ['hogwarts', 'hogwarts-max', '#C4AE8C'],
  ['eras', 'eras-max', '#D7C0EA']
].forEach(([baseId, id, wallColor]) => {
  const base = DESIGN_THEMES.find(t => t.id === baseId);
  if (base) DESIGN_THEMES.push({ ...base, id, palette: { ...base.palette, wallColor } });
});

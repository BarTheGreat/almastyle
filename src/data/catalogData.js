// catalogData.js - Curated Amazon Dorm Catalog & Room Items
import { productThumb } from './productThumbs';
import { EXTRA_PRODUCTS } from './catalogExtra';
import { THEMED_PRODUCTS } from './catalogThemed';

export const PRE_OWNED_OPTIONS = [
  { id: 'pre-fridge', name: 'Mini Refrigerator (compact)', category: 'Appliances', defaultPrice: 169.99, icon: 'Refrigerator' },
  { id: 'pre-microwave', name: 'Microwave (≤ 700W)', category: 'Appliances', defaultPrice: 74.99, icon: 'Microwave' },
  { id: 'pre-keurig', name: 'Keurig / Single Serve Coffee Maker', category: 'Appliances', defaultPrice: 69.99, icon: 'Coffee' },
  { id: 'pre-tv', name: 'Smart TV (32"-43")', category: 'Tech', defaultPrice: 179.99, icon: 'Tv' },
  { id: 'pre-iron', name: 'Steamer / Iron & Board', category: 'Appliances', defaultPrice: 34.99, icon: 'Sparkles' },
  { id: 'pre-mirror', name: 'Full-Length Over-Door Mirror', category: 'Decor', defaultPrice: 39.99, icon: 'Framing' },
  { id: 'pre-vacuum', name: 'Cordless Stick Vacuum', category: 'Cleaning', defaultPrice: 89.99, icon: 'Zap' },
  { id: 'pre-sheets-a', name: 'Twin XL Bedding Set', category: 'Bedding', defaultPrice: 45.00, icon: 'Bed' },
  { id: 'pre-lamp', name: 'Desk Task Lamp', category: 'Lighting', defaultPrice: 24.99, icon: 'Lamp' }
];

export const CATALOG_PRODUCTS = [
  // APPLIANCES
  {
    id: 'app-fridge-black',
    title: 'Midea 3.1 Cu. Ft. Compact Double Door Mini Fridge with Freezer',
    brand: 'Midea',
    category: 'Appliances',
    price: 189.99,
    rating: 4.6,
    reviews: 14200,
    dimensions: { wInches: 18.5, dInches: 19.3, hInches: 33.0 },
    amazonUrl: 'https://www.amazon.com/dp/B07RGR8L9M',
    imageUrl: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=400&q=80',
    badge: 'Bentley Approved (<3.2 cu ft)',
    description: 'Separate true freezer compartment, quiet 38dB compressor, reversible door. Fits neatly under lofted bed.',
    threeD: { type: 'fridge', color: '#1E293B', width: 1.5, depth: 1.6, height: 2.7 }
  },
  {
    id: 'app-fridge-white',
    title: 'Igloo Compact Mini Fridge - White',
    brand: 'Igloo',
    category: 'Appliances',
    price: 159.99,
    rating: 4.5,
    reviews: 8200,
    dimensions: { wInches: 19.0, dInches: 19.5, hInches: 33.4 },
    amazonUrl: 'https://www.amazon.com/s?k=Insignia+3.0+Cu.+Ft.+Mini+Fridge',
    imageUrl: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=400&q=80',
    badge: 'Energy Star Rated',
    description: 'Clean aesthetic, glass shelves, built-in can rack in door.',
    threeD: { type: 'fridge', color: '#F8FAFC', width: 1.5, depth: 1.6, height: 2.7 }
  },
  {
    id: 'app-fridge-retro',
    title: 'Frigidaire Retro Compact Refrigerator with Side Bottle Opener (Moonbeam White)',
    brand: 'Frigidaire',
    category: 'Appliances',
    price: 179.00,
    rating: 4.7,
    reviews: 6400,
    dimensions: { wInches: 18.5, dInches: 17.5, hInches: 31.5 },
    amazonUrl: 'https://www.amazon.com/s?k=Frigidaire+Retro+Compact+Refrigerator+3.2',
    imageUrl: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=400&q=80',
    badge: 'Retro Vibe',
    description: 'Vintage chrome handle and bottle opener. Compact footprint for tight dorm layouts.',
    threeD: { type: 'fridge', color: '#E2E8F0', width: 1.5, depth: 1.5, height: 2.6 }
  },
  {
    id: 'app-microwave-700w',
    title: 'Toshiba 0.7 Cu. Ft. 700W Compact Microwave',
    brand: 'Toshiba',
    category: 'Appliances',
    price: 84.99,
    rating: 4.6,
    reviews: 23000,
    dimensions: { wInches: 19.2, dInches: 15.9, hInches: 11.5 },
    amazonUrl: 'https://www.amazon.com/dp/B071WCB1WB',
    imageUrl: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?auto=format&fit=crop&w=400&q=80',
    badge: 'Bentley Wattage Compliant',
    description: 'Sound on/off mute function so you do not wake your roommate during midnight study snacks.',
    threeD: { type: 'microwave', color: '#334155', width: 1.6, depth: 1.3, height: 0.95 }
  },
  {
    id: 'app-keurig-mini',
    title: 'Keurig K-Mini Single Serve Coffee Maker (Oasis Green / Matte Black)',
    brand: 'Keurig',
    category: 'Appliances',
    price: 69.99,
    rating: 4.6,
    reviews: 95000,
    dimensions: { wInches: 4.5, dInches: 11.3, hInches: 12.1 },
    amazonUrl: 'https://www.amazon.com/dp/B07FBKBQ67',
    imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=400&q=80',
    badge: 'Less than 5" wide',
    description: 'Fits anywhere, brews 6-12 oz in minutes, cord storage keeps desk neat.',
    threeD: { type: 'coffee', color: '#10B981', width: 0.4, depth: 0.9, height: 1.0 }
  },

  // BEDDING & COMFORT
  {
    id: 'bed-topper-lucid',
    title: 'LUCID 3-Inch Gel Memory Foam Mattress Topper - Twin XL',
    brand: 'LUCID',
    category: 'Bedding',
    price: 64.99,
    rating: 4.5,
    reviews: 84000,
    dimensions: { wInches: 38.0, dInches: 80.0, hInches: 3.0 },
    amazonUrl: 'https://www.amazon.com/dp/B01N122ZZB',
    imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=400&q=80',
    badge: '#1 Dorm Bed Must-Have',
    description: 'Turns stiff dorm mattresses into luxury hotel clouds. Ventilated design for cooling.',
    threeD: { type: 'topper', color: '#67E8F9', width: 3.16, depth: 6.66, height: 0.25 }
  },
  {
    id: 'bed-sheet-slate',
    title: 'Mellanni Twin XL Microfiber Sheet Set - Deep Pocket Slate Gray',
    brand: 'Mellanni',
    category: 'Bedding',
    price: 34.97,
    rating: 4.6,
    reviews: 320000,
    dimensions: { wInches: 39.0, dInches: 80.0, hInches: 16.0 },
    amazonUrl: 'https://www.amazon.com/dp/B00NLLUPS4',
    imageUrl: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=400&q=80',
    badge: 'Over 300k 5-Star Reviews',
    description: 'Silky soft, wrinkle resistant, fits mattress plus 3" topper easily.',
    threeD: { type: 'bedding', color: '#475569' }
  },
  {
    id: 'bed-duvet-sage',
    title: 'Bedsure Waffle Weave Sage Green Twin XL Comforter Set with Shams',
    brand: 'Bedsure',
    category: 'Bedding',
    price: 49.99,
    rating: 4.7,
    reviews: 29000,
    dimensions: { wInches: 68.0, dInches: 90.0, hInches: 2.0 },
    amazonUrl: 'https://www.amazon.com/s?k=Bedsure+Waffle+Weave+Sage+Green+Twin+XL',
    imageUrl: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=400&q=80',
    badge: 'Japandi Aesthetic',
    description: 'Breathable, tactile texture with fluffy hypoallergenic cloud-fill.',
    threeD: { type: 'bedding', color: '#728670' }
  },
  {
    id: 'bed-throw-rust',
    title: 'Chunky Knit Chenille Throw Blanket - Warm Terracotta Amber (50x60)',
    brand: 'Battilo Home',
    category: 'Bedding',
    price: 38.99,
    rating: 4.8,
    reviews: 7300,
    dimensions: { wInches: 50.0, dInches: 60.0, hInches: 1.5 },
    amazonUrl: 'https://www.amazon.com/s?k=Chunky+Knit+Chenille+Throw+Blanket+Terracotta',
    imageUrl: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=400&q=80',
    badge: 'Cozy Accent',
    description: 'Heavyweight cozy knit for bed foot or reading chair.',
    threeD: { type: 'throw', color: '#C86D51' }
  },

  // RUGS & FLOORING
  {
    id: 'rug-boho-sage',
    title: 'Loloi Washable Vintage Area Rug (5ft x 7ft)',
    brand: 'Loloi II',
    category: 'Decor',
    price: 94.99,
    rating: 4.6,
    reviews: 18000,
    dimensions: { wInches: 60.0, dInches: 84.0, hInches: 0.3 },
    amazonUrl: 'https://www.amazon.com/s?k=Loloi+II+Loren+Collection+Rug+5x7',
    imageUrl: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=400&q=80',
    badge: 'Machine Washable',
    description: 'A 5x7 rug that fills the open middle of a single. Machine washable for college life.',
    threeD: { type: 'rug', color: '#A5B69F', width: 5.0, depth: 7.0, height: 0.02 }
  },
  {
    id: 'rug-tech-dark',
    title: 'Artistic Weavers Modern Geometric Charcoal Rug (5ft x 7ft)',
    brand: 'Artistic Weavers',
    category: 'Decor',
    price: 79.99,
    rating: 4.5,
    reviews: 11000,
    dimensions: { wInches: 60.0, dInches: 84.0, hInches: 0.4 },
    amazonUrl: 'https://www.amazon.com/s?k=Artistic+Weavers+Geometric+Charcoal+5x7+Rug',
    imageUrl: 'https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?auto=format&fit=crop&w=400&q=80',
    badge: 'Stain Resistant',
    description: 'Low-pile fiber that office chairs roll easily over, sleek modern pattern.',
    threeD: { type: 'rug', color: '#334155', width: 5.0, depth: 7.0, height: 0.02 }
  },
  {
    id: 'rug-jute-stripe',
    title: 'Handmade Natural Jute & Off-White Coastal Accent Rug (5x7)',
    brand: 'nuLOOM',
    category: 'Decor',
    price: 88.00,
    rating: 4.6,
    reviews: 9400,
    dimensions: { wInches: 60.0, dInches: 84.0, hInches: 0.5 },
    amazonUrl: 'https://www.amazon.com/s?k=nuLOOM+Natural+Jute+Rug+5x7',
    imageUrl: 'https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=400&q=80',
    badge: 'Natural Fiber',
    description: 'Timeless New England coastal look, durable organic jute woven with soft cotton yarns.',
    threeD: { type: 'rug', color: '#D5C4A1', width: 5.0, depth: 7.0, height: 0.02 }
  },

  // STORAGE & ORGANIZATION
  {
    id: 'org-cart-cream',
    title: 'DTK 3-Tier Rolling Utility Cart with Locking Wheels & Pegboard',
    brand: 'DTK',
    category: 'Storage',
    price: 36.99,
    rating: 4.7,
    reviews: 31000,
    dimensions: { wInches: 17.7, dInches: 11.8, hInches: 29.5 },
    amazonUrl: 'https://www.amazon.com/dp/B085CDWZ85',
    imageUrl: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?auto=format&fit=crop&w=400&q=80',
    badge: 'Dorm Must-Have',
    description: 'Stores snacks, cosmetics, study supplies, or Keurig coffee station. Rolls smoothly next to desk or bed.',
    threeD: { type: 'cart', color: '#F1F5F9', width: 1.5, depth: 1.0, height: 2.5 }
  },
  {
    id: 'org-underbed-bins',
    title: 'Clear Underbed Storage Bins with Snap Lids (Set of 2)',
    brand: 'StorageWorks',
    category: 'Storage',
    price: 29.99,
    rating: 4.6,
    reviews: 14000,
    dimensions: { wInches: 33.0, dInches: 17.0, hInches: 6.0 },
    amazonUrl: 'https://www.amazon.com/dp/B07R46R6ZJ',
    imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80',
    badge: 'Fits Miller Bed Clearance',
    description: 'Low-profile slide bins for seasonal clothes, shoes, and extra bedding.',
    threeD: { type: 'box', color: '#94A3B8', width: 2.7, depth: 1.4, height: 0.5 }
  },
  {
    id: 'org-bedside-shelf',
    title: 'BedShelfie The Original Bedside Shelf for College Dorms (Cable Slot Clamp)',
    brand: 'BedShelfie',
    category: 'Storage',
    price: 34.99,
    rating: 4.8,
    reviews: 12000,
    dimensions: { wInches: 14.0, dInches: 10.0, hInches: 3.0 },
    amazonUrl: 'https://www.amazon.com/dp/B076C3L1QG',
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80',
    badge: 'Shark Tank Feature',
    description: 'Clamps directly to Miller Hall bed frame so you don not need a floor nightstand.',
    threeD: { type: 'shelf', color: '#B45309' }
  },

  // LIGHTING
  {
    id: 'lamp-sunset',
    title: 'Sunset Projection Lamp, 16 Colors with Remote',
    brand: 'Sunset Lamp',
    category: 'Lighting',
    price: 21.99,
    rating: 4.5,
    reviews: 16000,
    dimensions: { wInches: 4.0, dInches: 4.0, hInches: 10.0 },
    amazonUrl: 'https://www.amazon.com/s?k=Sunset+Projection+Lamp+16+Colors',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80',
    badge: 'TikTok Viral Decor',
    description: 'Casts a warm golden hour halo across dorm walls. 16 color modes for evening study or relaxing.',
    threeD: { type: 'lamp', color: '#F59E0B', width: 0.4, depth: 0.4, height: 0.8 }
  },
  {
    id: 'lamp-bar-screen',
    title: 'Quntis LED Monitor Light Bar with Auto-Dimming',
    brand: 'Quntis',
    category: 'Lighting',
    price: 39.99,
    rating: 4.7,
    reviews: 19000,
    dimensions: { wInches: 18.0, dInches: 2.0, hInches: 2.0 },
    amazonUrl: 'https://www.amazon.com/dp/B08C7KG5LP',
    imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80',
    badge: 'Zero Desk Footprint',
    description: 'Clips to top of laptop/monitor. Illuminates desk without reflecting on screen or waking roommate.',
    threeD: { type: 'lightbar', color: '#0F172A', width: 1.5, depth: 0.15, height: 0.15 }
  },
  {
    id: 'light-fairy-curtain',
    title: 'Twinkle Star 300 LED Window Curtain String Lights (Warm White, 8 Modes)',
    brand: 'Twinkle Star',
    category: 'Lighting',
    price: 18.99,
    rating: 4.6,
    reviews: 91000,
    dimensions: { wInches: 118.0, dInches: 1.0, hInches: 118.0 },
    amazonUrl: 'https://www.amazon.com/dp/B072349JLH',
    imageUrl: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=400&q=80',
    badge: 'Command Strip Hangable',
    description: 'Hang over Miller Hall north window or behind headboards for warm ambient aesthetic.',
    threeD: { type: 'fairylights', mount: 'wall', color: '#FFD58A', width: 4.4, depth: 0.12, height: 0.7 }
  },

  // DECOR & ACCESSORIES
  {
    id: 'mirror-arch-white',
    title: 'NeuType 64"x21" Arch Full Length Mirror with Floor Stand & Wall Hanging',
    brand: 'NeuType',
    category: 'Decor',
    price: 89.99,
    rating: 4.7,
    reviews: 15000,
    dimensions: { wInches: 21.0, dInches: 2.0, hInches: 64.0 },
    amazonUrl: 'https://www.amazon.com/dp/B08F22485S',
    imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=400&q=80',
    badge: 'Fits Next to Closet',
    description: 'Sleek aluminum frame, HD shatterproof glass. Leans securely against wall or stands free.',
    threeD: { type: 'mirror', mount: 'wall', color: '#E2E8F0', width: 1.7, depth: 0.12, height: 5.3 }
  },
  {
    id: 'poster-art-print',
    title: 'Framed Abstract Art Print 18x24" – Terracotta & Navy Shapes',
    brand: 'Haus & Hues',
    category: 'Decor',
    price: 24.99,
    rating: 4.7,
    reviews: 6400,
    dimensions: { wInches: 18.0, dInches: 1.0, hInches: 24.0 },
    amazonUrl: 'https://www.amazon.com/s?k=framed+abstract+art+print+18x24',
    imageUrl: '',
    badge: 'Command Strip Hangable',
    description: 'Lightweight frame that hangs on Command strips — no nails, no damage charges.',
    threeD: { type: 'poster', mount: 'wall', color: '#E06B4A', width: 1.5, depth: 0.08, height: 2.0 }
  },
  {
    id: 'poster-pennant',
    title: 'Felt Mini College Pennant Set',
    brand: 'Campus Colors',
    category: 'Decor',
    price: 14.99,
    rating: 4.8,
    reviews: 2100,
    dimensions: { wInches: 30.0, dInches: 0.5, hInches: 12.0 },
    amazonUrl: 'https://www.amazon.com/s?k=felt+college+pennant+banner',
    imageUrl: '',
    badge: 'School Spirit',
    description: 'Classic felt pennant for above the desk or bed.',
    threeD: { type: 'pennant', mount: 'wall', color: '#1F2244', width: 2.5, depth: 0.05, height: 1.0 }
  },
  {
    id: 'poster-gallery-set',
    title: 'Gallery Wall Set – 6 Botanical Prints with Frames',
    brand: 'Haus & Hues',
    category: 'Decor',
    price: 32.99,
    rating: 4.6,
    reviews: 3900,
    dimensions: { wInches: 36.0, dInches: 1.0, hInches: 26.0 },
    amazonUrl: 'https://www.amazon.com/s?k=botanical+gallery+wall+set+framed',
    imageUrl: '',
    badge: 'Instant Gallery Wall',
    description: 'Six small framed prints arranged as a ready-made gallery wall.',
    threeD: { type: 'gallery', mount: 'wall', color: '#6E8F5C', width: 3.0, depth: 0.08, height: 2.2 }
  },
  {
    id: 'plant-monstera-fake',
    title: 'Nearly Natural 3ft Potted Artificial Fiddle Leaf Fig / Monstera Plant',
    brand: 'Nearly Natural',
    category: 'Decor',
    price: 36.99,
    rating: 4.6,
    reviews: 8200,
    dimensions: { wInches: 14.0, dInches: 14.0, hInches: 36.0 },
    amazonUrl: 'https://www.amazon.com/s?k=Nearly+Natural+Artificial+Plant+3ft',
    imageUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=400&q=80',
    badge: 'Zero Maintenance',
    description: 'Brings vibrant natural green vibes to your room without needing sunlight or watering.',
    threeD: { type: 'plant', color: '#15803D', width: 1.2, depth: 1.2, height: 3.0 }
  },
  // --- Star Wars fan pack (real Amazon listings) — used by the stylist's "I like Star Wars" flow ---
  {
    id: 'sw-poster',
    title: 'Star Wars Movie Poster, Framed',
    brand: 'Poster Stop Online',
    category: 'Decor',
    price: 42.99,
    rating: 4.7,
    reviews: 2100,
    interest: 'star-wars',
    amazonUrl: '',
    imageUrl: '',
    badge: 'Command Strip Hangable',
    description: 'Classic Star Wars one-sheet in a lightweight frame.',
    threeD: { type: 'poster', mount: 'wall', color: '#1F2244', width: 1.8, depth: 0.08, height: 2.6 }
  },
  {
    id: 'sw-comforter',
    title: 'Star Wars Twin Comforter Set (4 Piece)',
    brand: 'Star Wars',
    category: 'Bedding',
    price: 56.49,
    rating: 4.6,
    reviews: 3100,
    interest: 'star-wars',
    amazonUrl: '',
    imageUrl: '',
    badge: 'Fits Twin XL',
    description: 'Soft galaxy-print comforter set that dresses the whole bed.',
    threeD: { type: 'bedding', color: '#2B2D42', width: 3.2, depth: 5.0, height: 0.1 }
  },
  {
    id: 'sw-deathstar-lamp',
    title: 'Star Wars Death Star 3D Touch Lamp',
    brand: 'Star Wars',
    category: 'Lighting',
    price: 79.99,
    rating: 4.6,
    reviews: 1900,
    interest: 'star-wars',
    amazonUrl: '',
    imageUrl: '',
    badge: 'Desk Lamp',
    description: 'LED touch lamp with a printed Death Star shade.',
    threeD: { type: 'lamp', surface: true, color: '#9AA0A6', width: 0.6, depth: 0.6, height: 0.9 }
  },
  {
    id: 'sw-lightsaber-light',
    title: 'Darth Vader Lightsaber 12" Desktop LED Mood Light',
    brand: 'Star Wars',
    category: 'Lighting',
    price: 29.97,
    rating: 4.5,
    reviews: 850,
    interest: 'star-wars',
    amazonUrl: '',
    imageUrl: '',
    badge: 'Desk Decor',
    description: 'Glowing red lightsaber mood light for the desk or nightstand.',
    threeD: { type: 'lamp', surface: true, color: '#D94141', width: 0.3, depth: 0.3, height: 1.0 }
  },
  {
    id: 'sw-lego',
    title: 'LEGO Star Wars Building Set',
    brand: 'LEGO',
    category: 'Decor',
    price: 67.99,
    rating: 4.8,
    reviews: 5200,
    interest: 'star-wars',
    amazonUrl: '',
    imageUrl: '',
    badge: 'Desk Display',
    description: 'Build it during finals week, display it on your desk after.',
    threeD: { type: 'decor', surface: true, color: '#8A8798', width: 1.0, depth: 0.7, height: 0.5 }
  },
  {
    id: 'sw-grogu',
    title: 'Disney Store Grogu (Baby Yoda) Plush',
    brand: 'Disney',
    category: 'Decor',
    price: 22.99,
    rating: 4.8,
    reviews: 9800,
    interest: 'star-wars',
    amazonUrl: '',
    imageUrl: '',
    badge: 'Fan Favorite',
    description: 'Official soft Grogu plush for the bed or dresser.',
    threeD: { type: 'decor', surface: true, color: '#8FA58A', width: 0.5, depth: 0.5, height: 0.7 }
  },
  {
    id: 'sw-rug',
    title: 'Star Wars Death Star Plush Accent Rug (3 x 3 ft)',
    brand: 'Jay Franco',
    category: 'Decor',
    price: 54.99,
    rating: 4.6,
    reviews: 700,
    interest: 'star-wars',
    amazonUrl: '',
    imageUrl: '',
    badge: 'Soft Plush',
    description: 'Round grey Death Star rug for beside the bed.',
    threeD: { type: 'rug', color: '#9AA0A6', width: 3.0, depth: 3.0, height: 0.02 }
  },
  {
    id: 'sw-lights',
    title: 'Stormtrooper 10-Light String Set',
    brand: 'Kurt S. Adler',
    category: 'Lighting',
    price: 32.42,
    rating: 4.6,
    reviews: 400,
    interest: 'star-wars',
    amazonUrl: '',
    imageUrl: '',
    badge: 'Wall Lights',
    description: 'Ten glowing Stormtrooper helmets to string along the wall.',
    threeD: { type: 'fairylights', mount: 'wall', color: '#FFFFFF', width: 4.0, depth: 0.12, height: 0.7 }
  }
];

// Real Amazon listings (ASIN + product photo id), looked up on amazon.com search.
// Products without a listing fall back to an on-brand illustration.
const AMAZON_LISTINGS = {
  'app-fridge-black': [
    'B00MVVIMFG',
    '61g-L5SQ3SL'
  ],
  'app-fridge-retro': [
    'B07PNDH3RN',
    '51wro7a7qnL'
  ],
  'app-fridge-white': [
    'B0CVQZPP4Q',
    '71vGSof+J5L'
  ],
  'app-keurig-mini': [
    'B0FMTSRKYL',
    '618D34n8gLL'
  ],
  'app-microwave-700w': [
    'B0F7RB5BQ8',
    '71vNES9EGDL'
  ],
  'bed-duvet-sage': [
    'B0GC3ZXSGL',
    '81P2p0TuQWL'
  ],
  'bed-sheet-slate': [
    'B016P42E9E',
    '71a1L7Tg+zL'
  ],
  'bed-throw-rust': [
    'B0F23Z9CB9',
    '91ib5Pt8N-L'
  ],
  'bed-topper-lucid': [
    'B01H2OCWOI',
    '81u9zQ0JkyL'
  ],
  'lamp-bar-screen': [
    'B08DKQ3JG1',
    '51p1Ui5sa7L'
  ],
  'lamp-sunset': [
    'B0H14CL1ZL',
    '617WGLoc7LL'
  ],
  'light-fairy-curtain': [
    'B0BZZ38D3Q',
    '810bzqsg4bL'
  ],
  'mirror-arch-white': [
    'B09XHR6F53',
    '81-pTGAXVrL'
  ],
  'org-bedside-shelf': [
    'B09XLWZ1T1',
    '81oi1zR8CiL'
  ],
  'org-cart-cream': [
    'B09X2TKBH2',
    '71ojluHd4LL'
  ],
  'org-underbed-bins': [
    'B0HBC78LK2',
    '41fTuXseFyL'
  ],
  'plant-monstera-fake': [
    'B0H7FR5KYM',
    '71zTVhzMpmL'
  ],
  'poster-art-print': [
    'B0FSRGD6KY',
    '81VVlPIKMOL'
  ],
  'poster-gallery-set': [
    'B0FPCXLBTP',
    '813g5Udi0xL'
  ],
  'poster-pennant': [
    'B0DK45H9MT',
    '818+szGdKdL'
  ],
  'rug-boho-sage': [
    'B07WDJMHYT',
    'A1rnv3ibHLL'
  ],
  'rug-jute-stripe': [
    'B0F31V5NDX',
    '91x47JpLvlL'
  ],
  'rug-tech-dark': [
    'B0FDJWWML8',
    '91aNHPpchOL'
  ],
  'sw-poster': ['B01DUNW57E', '713UsFbmg5L'],
  'sw-comforter': ['B08MJSWP21', '811xrFmIUtL'],
  'sw-deathstar-lamp': ['B06Y4FPGGL', '71wSAYgdcoL'],
  'sw-lightsaber-light': ['B0DHG3TFYC', '51ZhcFyLK7L'],
  'sw-lego': ['B0CGY3ZB24', '81jbkbN83BL'],
  'sw-grogu': ['B0CBCTPQYV', '61Fti1OCUaL'],
  'sw-rug': ['B0DP1HDLVY', '91L+uOREEAL'],
  'sw-lights': ['B00IO2S7FG', '51k1nP60xEL']
};

CATALOG_PRODUCTS.forEach(p => {
  const listing = AMAZON_LISTINGS[p.id];
  if (listing) {
    const [asin, imageId] = listing;
    p.asin = asin;
    p.imageUrl = `https://m.media-amazon.com/images/I/${imageId}._AC_SL500_.jpg`;
    p.amazonUrl = `https://www.amazon.com/dp/${asin}`;
  } else {
    p.imageUrl = productThumb(p.id) || p.imageUrl;
  }
});

// More real Amazon products for in-studio search
CATALOG_PRODUCTS.push(...EXTRA_PRODUCTS);

// Harry Potter / Taylor Swift fan-pack items (illustrated, estimated prices)
CATALOG_PRODUCTS.push(...THEMED_PRODUCTS);

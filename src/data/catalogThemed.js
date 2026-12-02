// catalogThemed.js - Fan-pack products for the Harry Potter and Taylor Swift designs.
// These aren't tied to one Amazon listing: the price is an estimate (shown as "est.") and
// the link opens an Amazon search for the item. Thumbnails are on-brand illustrations.
import { productThumb } from './productThumbs';

const amazonSearch = query => `https://www.amazon.com/s?k=${encodeURIComponent(query)}`;

const themed = (id, title, category, price, search, threeD, brand = 'Fan favorite') => ({
  id,
  title,
  brand,
  category,
  price,
  estimate: true,
  rating: null,
  amazonUrl: amazonSearch(search),
  imageUrl: productThumb(id),
  threeD
});

export const THEMED_PRODUCTS = [
  // --- Harry Potter ---
  themed('hp-comforter', 'Hogwarts House Twin XL Comforter Set', 'Bedding', 59.99, 'harry potter twin xl comforter set',
    { type: 'bedding', color: '#7A1F2B', width: 3.2, depth: 5.0, height: 0.1 }),
  themed('hp-throw', 'Gryffindor Knit Throw Blanket', 'Bedding', 34.99, 'gryffindor throw blanket',
    { type: 'throw', color: '#C9A227', width: 3.2, depth: 1.0, height: 0.2 }),
  themed('hp-poster', "Marauder's Map Framed Poster", 'Decor', 29.99, 'marauders map framed poster',
    { type: 'poster', mount: 'wall', color: '#E8D5A8', width: 1.8, depth: 0.08, height: 2.4 }),
  themed('hp-candles', 'Floating LED Candles with Wand Remote (12 pack)', 'Lighting', 27.99, 'floating led candles wand remote',
    { type: 'fairylights', mount: 'wall', color: '#FFD58A', width: 4.0, depth: 0.12, height: 0.7 }),
  themed('hp-wand-lamp', 'Magic Wand Desk Lamp', 'Lighting', 34.99, 'harry potter wand lamp',
    { type: 'lamp', surface: true, color: '#5C3A21', width: 0.4, depth: 0.4, height: 1.0 }),
  themed('hp-lego', 'LEGO Harry Potter Hogwarts Castle Set', 'Decor', 49.99, 'lego harry potter hogwarts castle',
    { type: 'decor', surface: true, color: '#8A8798', width: 1.0, depth: 0.8, height: 0.7 }, 'LEGO'),
  themed('hp-hedwig', 'Hedwig Snowy Owl Plush', 'Decor', 19.99, 'hedwig owl plush',
    { type: 'decor', surface: true, color: '#FFFFFF', width: 0.5, depth: 0.5, height: 0.7 }),
  themed('hp-rug', 'Hogwarts Crest Area Rug (4 x 6 ft)', 'Decor', 69.99, 'hogwarts crest rug',
    { type: 'rug', color: '#7A1F2B', width: 4.0, depth: 6.0, height: 0.02 }),
  themed('hp-trunk', 'Vintage Storage Trunk', 'Storage', 64.99, 'vintage storage trunk',
    { type: 'box', color: '#7B4A2A', width: 2.6, depth: 1.4, height: 1.4 }),
  themed('hp-pennants', 'Hogwarts House Pennant Set (4)', 'Decor', 19.99, 'hogwarts house pennant set',
    { type: 'poster', mount: 'wall', color: '#7A1F2B', width: 3.0, depth: 0.05, height: 1.2 }),
  themed('hp-books', 'Harry Potter Book Box Set', 'Decor', 59.99, 'harry potter book box set',
    { type: 'books', surface: true, color: '#7A1F2B', width: 1.0, depth: 0.6, height: 0.7 }),

  // --- Taylor Swift / music ---
  themed('ts-comforter', 'Lavender Twin XL Comforter Set', 'Bedding', 44.99, 'lavender twin xl comforter set',
    { type: 'bedding', color: '#B9A3D6', width: 3.2, depth: 5.0, height: 0.1 }),
  themed('ts-poster', 'Eras-Inspired Concert Poster, Framed', 'Decor', 24.99, 'taylor swift eras poster framed',
    { type: 'poster', mount: 'wall', color: '#1F2244', width: 1.8, depth: 0.08, height: 2.4 }),
  themed('ts-vinyl-frame', 'Vinyl Record Wall Display Frames (Set of 3)', 'Decor', 29.99, 'vinyl record wall display frame',
    { type: 'poster', mount: 'wall', color: '#FFFFFF', width: 3.6, depth: 0.08, height: 1.1 }),
  themed('ts-record-player', 'Bluetooth Suitcase Record Player', 'Tech', 59.99, 'bluetooth suitcase record player',
    { type: 'decor', surface: true, color: '#B9A3D6', width: 1.2, depth: 0.9, height: 0.5 }),
  themed('ts-neon', 'Pink Script Neon Sign', 'Lighting', 39.99, 'pink neon sign bedroom',
    { type: 'fairylights', mount: 'wall', color: '#FF6EC7', width: 2.4, depth: 0.1, height: 0.9 }),
  themed('ts-bracelet-kit', 'Friendship Bracelet Bead Kit', 'Decor', 14.99, 'friendship bracelet bead kit',
    { type: 'decor', surface: true, color: '#F4B6C2', width: 0.7, depth: 0.5, height: 0.2 }),
  themed('ts-rug', 'Pink Faux Fur Rug (4 x 6 ft)', 'Decor', 39.99, 'pink faux fur rug 4x6',
    { type: 'rug', color: '#F4B6C2', width: 4.0, depth: 6.0, height: 0.02 }),
  themed('ts-lights', 'Purple Fairy Lights with Photo Clips', 'Lighting', 12.99, 'purple fairy lights photo clips',
    { type: 'fairylights', mount: 'wall', color: '#C9A0FF', width: 4.0, depth: 0.1, height: 0.6 }),
  themed('ts-cardigan', 'Knit Cardigan Throw Blanket', 'Bedding', 39.99, 'knit cardigan throw blanket cream',
    { type: 'throw', color: '#F4E3C3', width: 3.2, depth: 1.0, height: 0.2 }),
  themed('ts-disco', 'Mini Disco Ball', 'Decor', 16.99, 'mini disco ball decor',
    { type: 'decor', surface: true, color: '#C9CCD6', width: 0.5, depth: 0.5, height: 0.5 }),

  // --- Superfan tier: "even more Star Wars / Harry Potter / Taylor Swift" ---
  themed('sw-falcon-poster', 'Millennium Falcon Blueprint Poster, Framed', 'Decor', 27.99, 'millennium falcon blueprint poster framed',
    { type: 'poster', mount: 'wall', color: '#24365F', width: 2.4, depth: 0.08, height: 1.7 }),
  themed('sw-helmet', 'Stormtrooper Helmet Replica', 'Decor', 49.99, 'stormtrooper helmet replica display',
    { type: 'decor', surface: true, color: '#F4F4F6', width: 0.7, depth: 0.7, height: 0.8 }),
  themed('sw-xwing', 'LEGO Star Wars X-Wing Starfighter', 'Decor', 49.99, 'lego star wars x-wing starfighter',
    { type: 'decor', surface: true, color: '#C3C8D8', width: 1.1, depth: 0.9, height: 0.4 }, 'LEGO'),
  themed('sw-r2d2-bin', 'R2-D2 Trash Can', 'Storage', 34.99, 'r2-d2 trash can',
    { type: 'box', color: '#E8ECF4', width: 1.1, depth: 1.1, height: 1.6 }),
  themed('hp-banner', 'Gryffindor House Wall Banner', 'Decor', 22.99, 'gryffindor house wall banner',
    { type: 'poster', mount: 'wall', color: '#7A1F2B', width: 1.4, depth: 0.05, height: 2.4 }),
  themed('hp-sorting-hat', 'Sorting Hat Plush', 'Decor', 24.99, 'sorting hat plush',
    { type: 'decor', surface: true, color: '#5C3A21', width: 0.7, depth: 0.7, height: 0.8 }),
  themed('hp-chess', 'Wizard Chess Set', 'Decor', 39.99, 'harry potter wizard chess set',
    { type: 'decor', surface: true, color: '#3B3A40', width: 1.0, depth: 1.0, height: 0.4 }),
  themed('ts-albums', 'Album Cover Wall Collage (12 prints)', 'Decor', 19.99, 'album cover wall collage prints',
    { type: 'poster', mount: 'wall', color: '#B9A3D6', width: 3.0, depth: 0.05, height: 1.6 }),
  themed('ts-mic', 'Rhinestone Microphone Desk Decor', 'Decor', 17.99, 'rhinestone microphone decor',
    { type: 'decor', surface: true, color: '#E8E2F2', width: 0.4, depth: 0.4, height: 0.8 }),
  themed('ts-vinyl-crate', 'Vinyl Record Storage Crate', 'Storage', 29.99, 'vinyl record storage crate',
    { type: 'box', color: '#D8B48C', width: 1.4, depth: 1.1, height: 1.1 }),

  // --- Themed alternates: only used when swapping inside that design ---
  themed('hp-rug-stripe', 'Gryffindor Stripe Rug (4 x 6 ft)', 'Decor', 49.99, 'gryffindor striped rug',
    { type: 'rug', color: '#C9A227', width: 4.0, depth: 6.0, height: 0.02 }),
  themed('hp-poster-express', 'Hogwarts Express Framed Poster', 'Decor', 24.99, 'hogwarts express framed poster',
    { type: 'poster', mount: 'wall', color: '#3B1218', width: 1.8, depth: 0.08, height: 2.4 }),
  themed('hp-snitch-lamp', 'Golden Snitch Desk Lamp', 'Lighting', 29.99, 'golden snitch lamp',
    { type: 'lamp', surface: true, color: '#C9A227', width: 0.5, depth: 0.5, height: 0.9 }),
  themed('ts-poster-midnights', 'Midnights-Inspired Framed Poster', 'Decor', 22.99, 'midnights inspired poster framed',
    { type: 'poster', mount: 'wall', color: '#2E3466', width: 1.8, depth: 0.08, height: 2.4 }),
  themed('ts-rug-shag', 'Lavender Shag Rug (4 x 6 ft)', 'Decor', 34.99, 'lavender shag rug 4x6',
    { type: 'rug', color: '#B9A3D6', width: 4.0, depth: 6.0, height: 0.02 }),
  themed('ts-moon-lamp', '3D Moon Lamp', 'Lighting', 19.99, '3d moon lamp',
    { type: 'lamp', surface: true, color: '#F4ECD8', width: 0.5, depth: 0.5, height: 0.6 })
];

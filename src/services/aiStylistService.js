// aiStylistService.js - Rule-based AlmaStyle room stylist: suggests real Amazon products, adds them
// to the 3D room (which also puts them on the buy list), and runs layout / theme / rules commands.
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { DESIGN_THEMES } from '../data/themesData';

const productById = id => CATALOG_PRODUCTS.find(p => p.id === id);

// Keyword -> product, most specific first. Rugs are picked per theme below.
const ADD_KEYWORDS = [
  [['fairy', 'string light', 'twinkle', 'curtain light'], 'light-fairy-curtain'],
  [['light bar', 'lightbar', 'monitor light'], 'lamp-bar-screen'],
  [['cart'], 'org-cart-cream'], // before 'art' so "cart" isn't read as wall art
  [['pennant'], 'poster-pennant'],
  [['gallery'], 'poster-gallery-set'],
  [['poster', 'art print', 'wall art', 'artwork', 'print', 'art'], 'poster-art-print'],
  [['mirror'], 'mirror-arch-white'],
  [['bedside shelf', 'bed shelf', 'shelf'], 'org-bedside-shelf'],
  [['bins', 'underbed', 'under-bed', 'storage container'], 'org-underbed-bins'],
  [['topper'], 'bed-topper-lucid'],
  [['sheet'], 'bed-sheet-slate'],
  [['comforter', 'duvet'], 'bed-duvet-sage'],
  [['throw', 'blanket'], 'bed-throw-rust'],
  [['keurig', 'coffee'], 'app-keurig-mini'],
  [['fridge', 'refrigerator'], 'app-fridge-black'],
  [['microwave'], 'app-microwave-700w'],
  [['plant', 'monstera', 'greenery'], 'plant-monstera-fake'],
  [['sunset', 'lamp', 'light'], 'lamp-sunset']
];

const RUG_BY_THEME = {
  'modern-tech-lofi': 'rug-tech-dark',
  'coastal-breeze-neutral': 'rug-jute-stripe',
  'dark-academia-classic': 'rug-tech-dark'
};
const themeRug = themeId => RUG_BY_THEME[themeId] || 'rug-boho-sage';

// One-line reason shown when a product is added
const RATIONALE = {
  'light-fairy-curtain': 'Warm string lights soften harsh overhead dorm lighting and are allowed where candles are not.',
  'lamp-bar-screen': 'A monitor light bar lights your desk without glare and takes zero desk space.',
  'poster-pennant': 'A pennant set adds school spirit and color to a bare wall in seconds.',
  'poster-gallery-set': 'A gallery set fills a big blank wall and makes the room feel finished.',
  'poster-art-print': 'One framed print gives your wall a focal point; hang it with Command strips.',
  'mirror-arch-white': 'A full-length mirror bounces window light and makes a 10×12 room feel bigger.',
  'org-bedside-shelf': 'Clips to the bed frame so your phone, glasses and water are in reach.',
  'org-underbed-bins': 'Under-bed bins use dead space for off-season clothes and extra bedding.',
  'org-cart-cream': 'A rolling cart is a snack station, skincare shelf or coffee bar that moves where you need it.',
  'bed-topper-lucid': 'Dorm mattresses are firm; a 3" topper is the biggest sleep upgrade per dollar.',
  'bed-sheet-slate': 'Twin XL deep-pocket sheets actually fit Miller Hall mattresses.',
  'bed-duvet-sage': 'The comforter is the biggest block of color in the room, so it sets the whole vibe.',
  'bed-throw-rust': 'A chunky throw adds texture and warmth at the foot of the bed.',
  'app-keurig-mini': 'Fits on the cart or desk for coffee before 8am classes.',
  'app-fridge-black': 'Under Bentley’s 3.2 cu ft limit, placed by the door so the room stays open.',
  'app-microwave-700w': 'Meets Bentley’s 700W microwave limit, so it won’t trip the breaker.',
  'plant-monstera-fake': 'Greenery by the window makes the room feel less institutional, zero watering.',
  'lamp-sunset': 'A sunset lamp washes the wall in warm light for evenings.',
  'rug-boho-sage': 'A rug warms up the floor and defines the open middle of the room.',
  'rug-tech-dark': 'A dark geometric rug grounds the room and hides wear.',
  'rug-jute-stripe': 'A light jute rug keeps the room bright and breezy.'
};

const CATEGORY_KEYWORDS = [
  [['wall', 'poster', 'art', 'decor'], ['poster-art-print', 'poster-gallery-set', 'poster-pennant', 'light-fairy-curtain', 'mirror-arch-white']],
  [['rug', 'floor'], ['__rug__', 'rug-boho-sage', 'rug-jute-stripe', 'rug-tech-dark']],
  [['lamp', 'light', 'lighting'], ['lamp-sunset', 'light-fairy-curtain', 'lamp-bar-screen']],
  [['storage', 'organiz', 'space'], ['org-underbed-bins', 'org-cart-cream', 'org-bedside-shelf']],
  [['bedding', 'bed', 'sleep', 'comfort'], ['bed-topper-lucid', 'bed-duvet-sage', 'bed-sheet-slate', 'bed-throw-rust']],
  [['cozy', 'warm', 'vibe'], ['light-fairy-curtain', 'bed-throw-rust', '__rug__', 'lamp-sunset']],
  [['kitchen', 'food', 'snack', 'appliance', 'coffee'], ['app-keurig-mini', 'app-microwave-700w', 'app-fridge-black']]
];

const inRoom = (dormState, id) => dormState.roomItems.some(i => i.catalogId === id);
const fmt = n => `$${Number(n).toFixed(2)}`;

// What's missing from the room, in priority order, as product ids
function pickRoomSuggestions(dormState) {
  const items = dormState.roomItems;
  const has = pred => items.some(pred);
  const wallIds = ['poster-art-print', 'poster-gallery-set', 'poster-pennant', 'light-fairy-curtain', 'mirror-arch-white'];
  const candidates = [];
  if (!has(i => i.type === 'rug')) candidates.push(themeRug(dormState.selectedThemeId));
  if (!has(i => wallIds.includes(i.catalogId))) candidates.push(dormState.selectedThemeId === 'cozy-boho-terracotta' ? 'poster-gallery-set' : 'poster-art-print');
  if (!has(i => i.catalogId === 'light-fairy-curtain')) candidates.push('light-fairy-curtain');
  if (!has(i => ['org-underbed-bins', 'org-cart-cream'].includes(i.catalogId))) candidates.push('org-underbed-bins');
  if (!has(i => i.catalogId === 'bed-topper-lucid')) candidates.push('bed-topper-lucid');
  ['bed-throw-rust', 'org-bedside-shelf', 'lamp-bar-screen', 'poster-pennant', 'plant-monstera-fake', 'mirror-arch-white'].forEach(id => candidates.push(id));

  const budget = dormState.remainingBudget ?? Infinity;
  const picks = [];
  let total = 0;
  for (const id of candidates) {
    const p = productById(id);
    if (!p || picks.includes(id) || inRoom(dormState, id)) continue;
    if (total + p.price > budget) continue;
    picks.push(id);
    total += p.price;
    if (picks.length === 4) break;
  }
  return { picks, total };
}

export function processUserChatCommand(userMessage, dormState) {
  const query = userMessage.toLowerCase().trim();
  const wantsSuggestions = /suggest|recommend|ideas?\b|what should i (add|get|buy)|what'?s missing|what else|inspire/.test(query);

  // 0. SUGGESTIONS (category-specific first, then "what's missing")
  if (wantsSuggestions) {
    for (const [keys, ids] of CATEGORY_KEYWORDS) {
      if (keys.some(k => query.includes(k))) {
        const resolved = [...new Set(ids.map(id => (id === '__rug__' ? themeRug(dormState.selectedThemeId) : id)))];
        const picks = resolved.filter(id => !inRoom(dormState, id) && productById(id)).slice(0, 3);
        if (picks.length === 0) {
          return { reply: "You already have everything I'd suggest in that category. Ask me *\"what should I add?\"* for other ideas.", action: null, canUndo: false };
        }
        return {
          reply: `✨ **A few picks for your room:** tap **Add to room** and it lands in 3D and on your buy list.`,
          suggestions: picks,
          action: null,
          canUndo: false
        };
      }
    }
    const { picks, total } = pickRoomSuggestions(dormState);
    if (picks.length === 0) {
      return { reply: "Your room is looking complete within your budget! 🎉 Try *\"suggest wall decor\"* or raise your budget for more ideas.", action: null, canUndo: false };
    }
    return {
      reply: `✨ **Here's what would finish your room** (${fmt(total)} total, ${fmt(dormState.remainingBudget ?? 0)} left in your budget). Tap **Add to room** to place one in 3D and add it to your buy list.`,
      suggestions: picks,
      action: null,
      canUndo: false
    };
  }

  // 1. ADD PRODUCTS TO ROOM (any catalog product by keyword)
  if (/\b(add|put|buy|place|need|get me|hang)\b/.test(query)) {
    let productId = null;
    if (query.includes('rug')) productId = themeRug(dormState.selectedThemeId);
    else {
      const hit = ADD_KEYWORDS.find(([keys]) => keys.some(k => query.includes(k)));
      if (hit) productId = hit[1];
    }
    const product = productId && productById(productId);
    if (product) {
      dormState.addItemToRoom(product);
      return {
        reply: `**Added ${product.title}** (${fmt(product.price)}) to your room and buy list.\n\n• ${RATIONALE[product.id] || 'Placed in a sensible spot; drag it anywhere you like.'}`,
        suggestions: [product.id],
        action: `Added ${product.title.split(' ').slice(0, 4).join(' ')}`,
        canUndo: true
      };
    }
  }

  // 2. LAYOUT & POSITIONING COMMANDS
  if (query.includes('loft') || query.includes('lift bed') || /\b(floor space|more space|save space|maximize)\b/.test(query)) {
    dormState.applyLayoutPreset('lofted');
    return {
      reply: "🛏️⬆️ **Lofted Bed Layout Applied**!\n\n• **Space Gained**: Your bed is raised and the desk + chair slide underneath, freeing the whole east wall of your 10×12 single for a reading chair, mirror or extra storage.",
      action: 'Applied Lofted Bed Layout',
      canUndo: true
    };
  }

  if (query.includes('window desk') || (query.includes('desk') && query.includes('window')) || /\bwindow view\b/.test(query)) {
    dormState.applyLayoutPreset('window-desks');
    return {
      reply: "🪟 **Desk Moved Under the Window**!\n\n• **Design Rationale**: Maximizes natural daytime reading light overlooking the Bentley campus green, keeping study energy high and reducing eye strain.",
      action: 'Desk Moved to Window',
      canUndo: true
    };
  }

  if (query.includes('reset') || query.includes('default') || query.includes('original')) {
    dormState.applyLayoutPreset('default');
    return {
      reply: "🔄 **Reset to Bentley Miller Hall Default Layout**.\n\nBed along the west wall with its head by the window, desk and chair on the east wall, fridge by the door.",
      action: 'Reset to Default Layout',
      canUndo: true
    };
  }

  // 3. COLOR & THEME CUSTOMIZATION
  if (query.includes('theme') || query.includes('vibe') || query.includes('aesthetic') || query.includes('color')) {
    if (query.includes('tech') || query.includes('lofi') || query.includes('gaming') || query.includes('dark')) {
      dormState.setSelectedThemeId('modern-tech-lofi');
      return {
        reply: "💻 **Switched Theme to Modern Tech & Lo-Fi Lounge**!\n\n• Bedding updated to deep slate & charcoal.\n• Rug swapped to geometric weave.\n• Shaders adjusted for ambient monitor lightbars.",
        action: 'Switched Theme to Modern Tech',
        canUndo: true
      };
    }
    if (query.includes('coastal') || query.includes('blue') || query.includes('nautical')) {
      dormState.setSelectedThemeId('coastal-breeze-neutral');
      return {
        reply: "🌊 **Switched Theme to New England Coastal Breeze**!\n\n• Crisp nautical blues and natural woven jute textures.\n• Gives a breezy, spacious East Coast collegiate aesthetic.",
        action: 'Switched Theme to Coastal Breeze',
        canUndo: true
      };
    }
    if (query.includes('boho') || query.includes('terracotta') || query.includes('warm')) {
      dormState.setSelectedThemeId('cozy-boho-terracotta');
      return {
        reply: "🏺 **Switched Theme to Warm Bohemian & Terracotta**!\n\n• Rich amber throws and earthy pottery accents.\n• High coziness rating for evening study sessions.",
        action: 'Switched Theme to Warm Boho',
        canUndo: true
      };
    }
    if (query.includes('sage') || query.includes('minimalist') || query.includes('japandi')) {
      dormState.setSelectedThemeId('warm-sage-minimalist');
      return {
        reply: "🍵 **Switched Theme to Warm Sage & Japandi Minimalist**!\n\n• Calming eucalyptus greens and bouclé textures.\n• Optimal for reducing stress during midterms and finals.",
        action: 'Switched Theme to Warm Sage',
        canUndo: true
      };
    }
  }

  // 4. BENTLEY RULES & POLICIES
  if (query.includes('candle') || query.includes('flame') || query.includes('incense') || query.includes('fire')) {
    return {
      reply: "⚠️ **Bentley Housing Safety Alert**: Candles, wax warmers, open flames, and incense are **strictly banned** in Nathan R. Miller Hall. Waltham fire inspectors will confiscate them during room checks.\n\n👉 **Stylist Fix**: Use our LED Sunset Projection Lamp or dimmable fairy string lights instead for warm ambient mood!",
      action: null,
      canUndo: false
    };
  }

  if (query.includes('microwave') && (query.includes('rule') || query.includes('limit') || query.includes('watt') || query.includes('power'))) {
    return {
      reply: "⚡ **Bentley University Microwave Policy**: In Miller Hall, microwaves must be **700 Watts or less**. The Toshiba model in your shopping list is rated 700W Eco, meaning you won't trip the circuit breaker during popcorn night!",
      action: null,
      canUndo: false
    };
  }

  if (query.includes('bed size') || query.includes('mattress') || query.includes('sheet')) {
    return {
      reply: "📏 **Bed Dimensions**: Miller Hall beds are **Twin XL** (38 inches wide × 80 inches long). Standard Twin sheets will not fit. Look for 'Twin XL Deep Pocket' sheets and 38\"×80\" mattress toppers.",
      action: null,
      canUndo: false
    };
  }

  // 5. BUDGET BREAKDOWN
  if (query.includes('budget') || query.includes('cost') || query.includes('spent') || query.includes('split') || query.includes('price')) {
    const total = dormState.totalSpent ?? dormState.shoppingList.reduce((acc, item) => acc + item.price, 0);
    const remaining = dormState.totalBudget - total;
    return {
      reply: `💰 **Budget Status Breakdown**:\n\n• **Your Budget**: $${dormState.totalBudget}\n• **Still to Buy**: $${total.toFixed(2)}\n• **Remaining Cushion**: $${remaining.toFixed(2)} ${remaining >= 0 ? 'under budget ✅' : 'over budget ⚠️'}`,
      action: null,
      canUndo: false
    };
  }

  // 6. ROOMMATE MEDIATION / CONFLICT ADVICE
  if (query.includes('roommate') || query.includes('color rule') || query.includes('combine') || query.includes('mix')) {
    return {
      reply: "🎨 **Stylist Tip, the 60-30-10 Rule**:\n\n1. 60% neutral base (walls, rug, big furniture).\n2. 30% your main color (bedding, curtains).\n3. 10% accents (plants, lamp, wall art).\n\nPlanning with a roommate comes in a later version; for now your single is all yours.",
      action: null,
      canUndo: false
    };
  }

  // 7. REMOVAL
  if (query.includes('remove') || query.includes('delete') || query.includes('take out')) {
    if (query.includes('plant')) {
      const plantItem = dormState.roomItems.find(i => i.type === 'plant');
      if (plantItem) {
        dormState.removeItem(plantItem.id);
        return { reply: "Removed the potted plant from the room scene. 🌿", action: 'Removed Plant', canUndo: true };
      }
    }
    if (query.includes('fridge')) {
      const fridgeItem = dormState.roomItems.find(i => i.type === 'fridge');
      if (fridgeItem) {
        dormState.removeItem(fridgeItem.id);
        return { reply: "Removed the mini-fridge from the room. 🧊", action: 'Removed Mini Fridge', canUndo: true };
      }
    }
    if (query.includes('cart')) {
      const cartItem = dormState.roomItems.find(i => i.type === 'cart');
      if (cartItem) {
        dormState.removeItem(cartItem.id);
        return { reply: "Removed the 3-tier rolling cart from the room. 🛒", action: 'Removed Cart', canUndo: true };
      }
    }
    if (query.includes('lamp') || query.includes('sunset')) {
      const lampItem = dormState.roomItems.find(i => i.type === 'lamp');
      if (lampItem) {
        dormState.removeItem(lampItem.id);
        return { reply: "Removed the sunset lamp. 💡", action: 'Removed Lamp', canUndo: true };
      }
    }
  }

  // DEFAULT
  return {
    reply: `I'm on it! For your 10×12 Miller Hall single, here are some commands you can try:\n• *"Loft the bed to save floor space"*\n• *"Move my desk by the window"*\n• *"What should I add?"*\n• *"Add a poster"* or *"Add a rug"*\n• *"Switch theme to Modern Tech"* or *"Warm Boho"*\n• *"What's my budget status?"*\n• *"What are Bentley microwave rules?"*`,
    action: null,
    canUndo: false
  };
}

// aiStylistService.js - Intelligent NLP Rule Engine & Assistant for DormCraft
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { DESIGN_THEMES } from '../data/themesData';

export function processUserChatCommand(userMessage, dormState) {
  const query = userMessage.toLowerCase().trim();

  // 1. ADD PRODUCTS TO ROOM
  if (query.includes('add') || query.includes('put in') || query.includes('buy') || query.includes('place') || query.includes('need')) {
    if (query.includes('fridge') || query.includes('refrigerator')) {
      const fridge = CATALOG_PRODUCTS.find(p => p.id === 'app-fridge-black');
      dormState.addItemToRoom(fridge);
      return {
        reply: "🧊 **Added Midea 3.1 Cu. Ft. Mini Refrigerator** along the north wall!\n\n• **Design Rationale**: Placing the fridge adjacent to the window keeps cooking/snack odors near ventilation and preserves central walking flow.\n• **Bentley Housing Check**: Fully compliant with Bentley's 3.2 cu. ft maximum policy.",
        action: 'Added Mini Fridge to 3D Room',
        canUndo: true,
        category: 'Appliances'
      };
    }
    if (query.includes('plant') || query.includes('monstera') || query.includes('greenery')) {
      const plant = CATALOG_PRODUCTS.find(p => p.id === 'plant-monstera-fake');
      dormState.addItemToRoom(plant);
      return {
        reply: "🌿 **Added 3ft Potted Monstera** in the northeast corner!\n\n• **Design Rationale**: Miller Hall dorm rooms can feel institutional with plain drywall. Living (or faux) greenery adds depth, color contrast, and reduces academic stress.",
        action: 'Added Potted Plant to 3D Room',
        canUndo: true,
        category: 'Decor'
      };
    }
    if (query.includes('cart') || query.includes('utility cart') || query.includes('shelf')) {
      const cart = CATALOG_PRODUCTS.find(p => p.id === 'org-cart-cream');
      dormState.addItemToRoom(cart);
      return {
        reply: "🛒 **Added 3-Tier Rolling Utility Cart**!\n\n• **Design Rationale**: Highly versatile for tight college rooms. Use it as a mobile Keurig coffee station, skincare cart, or late-night study snack organizer.",
        action: 'Added Utility Cart to 3D Room',
        canUndo: true,
        category: 'Storage'
      };
    }
    if (query.includes('lamp') || query.includes('sunset') || query.includes('light')) {
      const lamp = CATALOG_PRODUCTS.find(p => p.id === 'lamp-sunset');
      dormState.addItemToRoom(lamp);
      return {
        reply: "🌅 **Added 16-Color Sunset Projection Lamp** onto Desk A!\n\n• **Design Rationale**: Overhead dorm fluorescent lighting is notoriously harsh. Warm golden amber projection completely transforms evening room ambiance for relaxing after business classes.",
        action: 'Added Sunset Lamp to 3D Room',
        canUndo: true,
        category: 'Lighting'
      };
    }
    if (query.includes('mirror') || query.includes('full length')) {
      const mirror = CATALOG_PRODUCTS.find(p => p.id === 'mirror-arch-white');
      dormState.addItemToRoom(mirror);
      return {
        reply: "🪞 **Added 64\" Arch Full-Length Mirror** next to the wardrobe!\n\n• **Design Rationale**: Reflects the north window daylight, creating the visual illusion that your 12×16 room is 30% wider.",
        action: 'Added Full-Length Mirror',
        canUndo: true,
        category: 'Decor'
      };
    }
    if (query.includes('microwave')) {
      const mw = CATALOG_PRODUCTS.find(p => p.id === 'app-microwave-700w');
      dormState.addItemToRoom(mw);
      return {
        reply: "🍿 **Added Toshiba 700W Eco Microwave**!\n\n• **Bentley Compliance Alert**: Passed! Bentley strictly limits microwaves to 700W to prevent circuit tripping in Miller & Slade Halls.",
        action: 'Added Microwave',
        canUndo: true,
        category: 'Appliances'
      };
    }
  }

  // 2. LAYOUT & POSITIONING COMMANDS
  if (query.includes('loft') || query.includes('lift bed') || query.includes('space') || query.includes('maximize')) {
    dormState.applyLayoutPreset('lofted');
    return {
      reply: "🛏️⬆️ **Lofted Bed Layout Applied**!\n\n• **Space Gained**: Elevated Bed A and Bed B so your study desks slide directly underneath. In Miller Hall's 192 sq ft footprint, this unlocks **45+ square feet of open central floor space** for a lounge rug or yoga mat!",
      action: 'Applied Lofted Beds Preset',
      canUndo: true
    };
  }

  if (query.includes('window desk') || query.includes('desk by window') || query.includes('desks near window') || query.includes('view')) {
    dormState.applyLayoutPreset('window-desks');
    return {
      reply: "🪟 **Desks Repositioned Under North Window**!\n\n• **Design Rationale**: Maximizes natural daytime reading light overlooking the Bentley campus green, keeping study energy high and reducing eye strain.",
      action: 'Desks Moved to Window',
      canUndo: true
    };
  }

  if (query.includes('reset') || query.includes('default') || query.includes('original')) {
    dormState.applyLayoutPreset('default');
    return {
      reply: "🔄 **Reset to Bentley Miller Hall Default Layout**.\n\nBeds placed along opposite walls (Bed A West, Bed B East) with personal desks situated toward the doorway.",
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

  // 5. BUDGET & ROOMMATE EXPENSE BREAKDOWN
  if (query.includes('budget') || query.includes('cost') || query.includes('spent') || query.includes('split') || query.includes('price')) {
    const total = dormState.shoppingList.reduce((acc, item) => acc + item.price, 0);
    const remaining = dormState.totalBudget - total;
    const perPerson = total / Math.max(1, dormState.roommates.length);
    return {
      reply: `💰 **Budget Status Breakdown**:\n\n• **Total Shared Target**: $${dormState.totalBudget}\n• **Total Shopping Cart**: $${total.toFixed(2)}\n• **Cost per Roommate**: $${perPerson.toFixed(2)}\n• **Remaining Cushion**: $${remaining.toFixed(2)} ${remaining >= 0 ? 'under budget ✅' : 'over budget ⚠️'}`,
      action: null,
      canUndo: false
    };
  }

  // 6. ROOMMATE MEDIATION / CONFLICT ADVICE
  if (query.includes('roommate') || query.includes('disagree') || query.includes('compromise') || query.includes('split')) {
    return {
      reply: "🤝 **Stylist Roommate Advice**: Aesthetic disagreements are common in college! The easiest solution is the **60-30-10 Rule**:\n\n1. Pick a neutral base color you both agree on (e.g. Cream/Oatmeal) for 60% of the room (walls, rug).\n2. Allocate 30% to Bed A (Alex's side) and Bed B (Jordan's side) for personal bedding tastes.\n3. Share the remaining 10% in accent decor (plants, sunset lamp).",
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
    reply: `I'm on it! For your 12×16 Miller Hall room, here are some commands you can try:\n• *"Loft the beds to save floor space"*\n• *"Move desks by the window"*\n• *"Add a mini fridge near the north wall"*\n• *"Switch theme to Modern Tech"* or *"Warm Boho"*\n• *"What is our budget status?"*\n• *"What are Bentley microwave rules?"*`,
    action: null,
    canUndo: false
  };
}

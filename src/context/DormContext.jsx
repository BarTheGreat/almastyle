// DormContext.jsx - Central State Management for AlmaStyle
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { UNIVERSITIES, MILLER_SAMPLE_ROOMS } from '../data/dormData';
import { DESIGN_THEMES } from '../data/themesData';
import { CATALOG_PRODUCTS, PRE_OWNED_OPTIONS } from '../data/catalogData';
import { readShareLink } from '../utils/shareLink';
import { clampToRoom, LAYOUT_PRESETS, SLOT_BY_TYPE, softSnapFloor, softSnapWall, placeOnWall, findWallSlot, wallAlong, isSurface, isTabletop, placeOnSurface, carryRiders, settleItems, surfaceUnder, surfaceTop, findSurfaceSpot, ridersOf, rehomeOrphanAppliances, getPlacementIssues, getFootprint, ROOM_BOUNDS, floorHomeFor, resolveSurfaceCollisions } from '../utils/roomPhysics';

const DormContext = createContext(null);

export function DormProvider({ children }) {
  // Wizard navigation: 1: Room, 2: Roommates, 3: Style, 4: Inventory & Budget, 5: Shopping, 6: 3D Studio
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: University & Room selection
  const [universityId, setUniversityId] = useState('bentley');
  const [hallId, setHallId] = useState('miller');
  const [roomNumber, setRoomNumber] = useState('Miller 204');
  const [roomTypeId, setRoomTypeId] = useState('single'); // MVP: solo student in a single room

  // Step 2: Roommates & Living setup
  const [isAlone, setIsAlone] = useState(true);
  const [roommates, setRoommates] = useState([
    {
      id: 'user-1',
      name: 'Alex',
      email: 'alex@bentley.edu',
      bed: 'Bed A',
      role: 'Design & Budget Lead',
      avatar: '👨‍🎓',
      budget: 750,
      color: '#6366F1'
    }
  ]);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);

  // Step 3: Design Inspiration & Roommate Alignment
  const [selectedThemeId, setSelectedThemeId] = useState('basic-room');
  const [roommateVotes, setRoommateVotes] = useState({
    'user-1': {
      'warm-sage-minimalist': 'love',
      'modern-tech-lofi': 'like',
      'coastal-breeze-neutral': 'neutral',
      'cozy-boho-terracotta': 'like',
      'dark-academia-classic': 'neutral'
    }
  });

  // Step 4: Existing Pre-owned Inventory & Shared Budget
  const [preOwnedItems, setPreOwnedItems] = useState([
    { id: 'pre-microwave', name: 'Microwave (700W)', brings: true, ownerId: 'user-1', catalogMatchId: 'app-microwave-700w' },
    { id: 'pre-sheets-a', name: 'Twin XL Bedding', brings: true, ownerId: 'user-1', catalogMatchId: 'bed-duvet-sage' },
    { id: 'pre-lamp', name: 'Desk Task Lamp', brings: true, ownerId: 'user-1', catalogMatchId: 'lamp-sunset' }
  ]);
  const [totalBudget, setTotalBudget] = useState(800);

  // Step 5: Smart Shopping List
  const [shoppingList, setShoppingList] = useState([
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'app-fridge-black'),
      claimedBy: 'user-1',
      inRoom: true
    },
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'bed-topper-lucid'),
      claimedBy: 'user-1',
      inRoom: true
    },
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'rug-boho-sage'),
      claimedBy: 'user-1',
      inRoom: true
    },
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'org-cart-cream'),
      claimedBy: 'user-1',
      inRoom: true
    },
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'plant-monstera-fake'),
      claimedBy: 'user-1',
      inRoom: true
    }
  ]);

  // Step 6: 3D Room Items (Miller single: 10ft W x 12ft L x 8.5ft H)
  const [roomItems, setRoomItems] = useState(() => [
    // University provided furniture
    {
      id: 'bed-a',
      catalogId: 'univ-bed',
      name: 'Twin XL Bed',
      type: 'bed',
      category: 'Furniture',
      x: -4.3,
      y: 0,
      z: -3.8,
      rotY: 0,
      width: 3.2,
      depth: 6.8,
      height: 2.8,
      color: '#728670',
      frameColor: '#8D5B4C',
      movable: true,
      deletable: false,
      owner: 'Alex',
      isPreOwned: false
    },
    {
      id: 'desk-a',
      catalogId: 'univ-desk',
      name: 'Study Desk',
      type: 'desk',
      category: 'Furniture',
      x: -4.1,
      y: 0,
      z: 2.5,
      rotY: 0,
      width: 3.5,
      depth: 2.0,
      height: 2.5,
      color: '#A27B5C',
      movable: true,
      deletable: false,
      isPreOwned: false
    },
    {
      id: 'chair-a',
      catalogId: 'univ-chair',
      name: 'Desk Chair',
      type: 'chair',
      category: 'Furniture',
      x: -2.7,
      y: 0,
      z: 2.5,
      rotY: Math.PI / 2,
      width: 1.8,
      depth: 1.8,
      height: 2.8,
      color: '#334155',
      movable: true,
      deletable: false,
      isPreOwned: false
    },
    {
      id: 'dresser-a',
      catalogId: 'univ-dresser',
      name: '3-Drawer Dresser',
      type: 'dresser',
      category: 'Furniture',
      x: -4.3,
      y: 0,
      z: 5.5,
      rotY: 0,
      width: 2.6,
      depth: 1.7,
      height: 2.6,
      color: '#A27B5C',
      movable: true,
      deletable: false,
      isPreOwned: false
    },
    // Placed decor & shopping items
    {
      id: 'item-rug',
      catalogId: 'rug-boho-sage',
      name: 'Sage Washable Area Rug (5x7)',
      type: 'rug',
      category: 'Decor',
      x: 0,
      y: 0.01,
      z: -0.5,
      rotY: 0,
      width: 5.0,
      depth: 7.0,
      height: 0.05,
      color: '#A5B69F',
      movable: true,
      deletable: true,
      isPreOwned: false
    },
    {
      id: 'item-fridge',
      catalogId: 'app-fridge-black',
      name: 'Midea 3.1 Cu. Ft. Mini Fridge',
      type: 'fridge',
      category: 'Appliances',
      x: -2.6,
      y: 0,
      z: -6.8,
      rotY: 0,
      width: 1.6,
      depth: 1.6,
      height: 2.8,
      color: '#1E293B',
      movable: true,
      deletable: true,
      isPreOwned: false
    },
    {
      id: 'item-microwave',
      catalogId: 'app-microwave-700w',
      name: 'Toshiba 700W Eco Microwave',
      type: 'microwave',
      category: 'Appliances',
      x: -2.6,
      y: 2.8, // sitting safely on top of the mini-fridge!
      z: -6.8,
      rotY: 0,
      width: 1.6,
      depth: 1.3,
      height: 1.0,
      color: '#334155',
      movable: true,
      deletable: true,
      isPreOwned: true,
      broughtBy: 'You ($0)'
    },
    {
      id: 'item-cart',
      catalogId: 'org-cart-cream',
      name: '3-Tier Rolling Utility Cart',
      type: 'cart',
      category: 'Storage',
      x: 2.4,
      y: 0,
      z: 4.8, // placed in open corner between desk B and closet
      rotY: 0,
      width: 1.5,
      depth: 1.1,
      height: 2.5,
      color: '#F1F5F9',
      movable: true,
      deletable: true,
      isPreOwned: false
    },
    {
      id: 'item-plant',
      catalogId: 'plant-monstera-fake',
      name: 'Potted Monstera Plant',
      type: 'plant',
      category: 'Decor',
      x: 2.2, // in the sunlight corner right of window, NOT under bed B!
      y: 0,
      z: -6.6,
      rotY: 0.4,
      width: 1.2,
      depth: 1.2,
      height: 2.8,
      color: '#15803D',
      movable: true,
      deletable: true,
      isPreOwned: false
    },
    {
      id: 'item-sunset-lamp',
      catalogId: 'desk-lamp-led',
      name: 'LED Desk Lamp',
      type: 'lamp',
      category: 'Lighting',
      x: -4.0,
      y: 2.5, // sits properly on top of Desk A
      z: 2.0,
      rotY: 0,
      width: 0.5,
      depth: 0.5,
      height: 0.9,
      color: '#F59E0B',
      movable: true,
      deletable: true,
      isPreOwned: true,
      broughtBy: 'You ($0)'
    }
  ].map(item => ({ ...item, ...LAYOUT_PRESETS.default[item.id] })));

  const [selectedItemId, setSelectedItemId] = useState(null);

  // Buy list: items marked "Got it" (bought) and the full-screen shopping list
  const [purchasedItemIds, setPurchasedItemIds] = useState(() => new Set());
  const togglePurchased = id =>
    setPurchasedItemIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const [buyListOpen, setBuyListOpen] = useState(false);
  
  // 3D View modes: '3d-dollhouse' | '2d-floorplan' | 'walkthrough'
  const [viewMode, setViewMode] = useState('3d-dollhouse');
  const [cameraPreset, setCameraPreset] = useState('dollhouse'); // 'dollhouse' | 'topdown' | 'bed-a' | 'bed-b' | 'window' | 'door'

  // Atmosphere Lighting Mode: 'daylight' vs 'cozy-evening'
  const [atmosphereMode, setAtmosphereMode] = useState('daylight');

  // Architectural Clearance Overlays (door swings, closet paths, under-bed loft)
  const [showClearanceZones, setShowClearanceZones] = useState(true);

  // Export & Move-In Modal
  const [exportModalOpen, setExportModalOpen] = useState(false);

  // History stack for AI Undo / Revert actions
  const [actionHistory, setActionHistory] = useState([]);

  // Chatbot State
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Hey! 👋 I’m your AlmaStyle stylist. Your 10ft × 12ft Miller Hall single is loaded with the furniture your school provides. Tell me what you love (“I like Star Wars”, “make it cozy”) and I’ll design the room for you.',
      time: 'Just now',
      actionExecuted: null
    }
  ]);

  const starterDecorRef = useRef(null);
  // The stylist agent changes colors without bringing back the starter decor
  const keepDecorOnceRef = useRef(false);
  const applyStyleColors = themeId => {
    keepDecorOnceRef.current = true;
    setSelectedThemeId(themeId);
  };

  // Sync theme bedding / rug colors when theme changes
  useEffect(() => {
    const currentTheme = DESIGN_THEMES.find(t => t.id === selectedThemeId);
    if (!currentTheme) return;

    // Read the agent's "keep decor" flag once, outside the updater (React may run updaters twice in dev)
    const keepDecor = keepDecorOnceRef.current;
    keepDecorOnceRef.current = false;

    setRoomItems(prev => {
      // "Basic Room" starts from just the school furniture + what you own; other styles get the starter decor
      if (!starterDecorRef.current) starterDecorRef.current = prev.filter(i => i.deletable && !i.isPreOwned);
      const starterIds = new Set(starterDecorRef.current.map(i => i.id));
      let next = currentTheme.isBasic && !keepDecor
        ? prev.filter(i => !starterIds.has(i.id))
        : currentTheme.keepDecor || keepDecor
          ? prev
          : [...prev, ...starterDecorRef.current.filter(d => !prev.some(i => i.id === d.id))];
      return rehomeOrphanAppliances(next).map(item => {
        if (item.id === 'bed-a') {
          return { ...item, color: currentTheme.palette.beddingA };
        }
        if (item.id === 'bed-b') {
          return { ...item, color: currentTheme.palette.beddingB };
        }
        if (item.type === 'rug') {
          return { ...item, color: currentTheme.palette.rugColor };
        }
        return item;
      });
    });
  }, [selectedThemeId]);

  // Items ticked in "What do you already own?" show as "You have" in the studio (matched by item type)
  const skipOwnedSyncRef = useRef(false);
  useEffect(() => {
    // A shared link already says which items are owned; matching by type again would mark new lamps as owned too
    if (skipOwnedSyncRef.current) { skipOwnedSyncRef.current = false; return; }
    const OWNED_TYPE_BY_OPTION = {
      'pre-fridge': 'fridge',
      'pre-microwave': 'microwave',
      'pre-keurig': 'coffee',
      'pre-mirror': 'mirror',
      'pre-lamp': 'lamp'
    };
    const ownedTypes = new Set(preOwnedItems.map(p => OWNED_TYPE_BY_OPTION[p.id]).filter(Boolean));
    setRoomItems(prev =>
      prev.map(item => {
        if (!item.deletable) return item;
        const owned = ownedTypes.has(item.type);
        if (owned === !!item.isPreOwned) return item;
        return { ...item, isPreOwned: owned, broughtBy: owned ? 'You ($0)' : undefined };
      })
    );
  }, [preOwnedItems]);

  // Opened from a shared link: put that exact room in the studio (runs once, after the effects above)
  useEffect(() => {
    const shared = readShareLink();
    if (!shared) return;
    if (UNIVERSITIES.some(u => u.id === shared.universityId)) setUniversityId(shared.universityId);
    setHallId(shared.hallId);
    setRoomNumber(shared.roomNumber);
    setTotalBudget(shared.totalBudget);
    skipOwnedSyncRef.current = true;
    setPreOwnedItems(PRE_OWNED_OPTIONS.filter(o => shared.ownedIds.includes(o.id)).map(o => ({ id: o.id, name: o.name, brings: true, ownerId: 'user-1' })));
    if (shared.selectedThemeId !== selectedThemeId) {
      keepDecorOnceRef.current = true; // the link already says what's in the room
      setSelectedThemeId(shared.selectedThemeId);
    }
    if (LAYOUT_PRESETS[shared.activeLayout]) {
      activeLayoutRef.current = shared.activeLayout;
      setActiveLayout(shared.activeLayout);
    }
    setRoomItems(shared.items);
    setCurrentStep(6);
  }, []);

  // Record action for undo
  const recordHistory = (description) => {
    setActionHistory(prev => [
      ...prev,
      {
        description,
        roomItemsState: JSON.parse(JSON.stringify(roomItems)),
        shoppingListState: JSON.parse(JSON.stringify(shoppingList)),
        timestamp: Date.now()
      }
    ]);
  };

  const undoLastAction = () => {
    if (actionHistory.length === 0) return;
    const last = actionHistory[actionHistory.length - 1];
    setRoomItems(last.roomItemsState);
    setShoppingList(last.shoppingListState);
    setActionHistory(prev => prev.slice(0, -1));

    setChatMessages(prev => [
      ...prev,
      {
        id: Date.now(),
        sender: 'ai',
        text: `↩️ Undid action: **${last.description}**. Room layout and items restored!`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionExecuted: null
      }
    ]);
  };

  // Layout the room was last arranged with — its spots are the "prime" positions items softly snap to
  const activeLayoutRef = useRef('default');
  const [activeLayout, setActiveLayout] = useState('default');

  // Move item freely inside the walls, with a soft magnetic pull near prime spots / walls.
  // Overlaps are allowed and flagged in the 3D view, never blocked.
  const moveItem = (itemId, dx, dz, absolute = false) => {
    setRoomItems(prev => {
      const currentItem = prev.find(i => i.id === itemId);
      if (!currentItem || !currentItem.movable) return prev;

      if (currentItem.mount === 'wall') {
        // Arrow nudges slide wall items along their wall
        const isNS = currentItem.wall === 'north' || currentItem.wall === 'south';
        const along = wallAlong(currentItem) + (isNS ? dx : dz);
        const snap = softSnapWall(currentItem, currentItem.wall, along, currentItem.y, prev);
        const placed = placeOnWall(currentItem, currentItem.wall, snap.along, snap.y);
        return prev.map(item => (item.id === itemId ? { ...item, ...placed } : item));
      }

      const targetX = absolute ? dx : currentItem.x + dx;
      const targetZ = absolute ? dz : currentItem.z + dz;

      // Small items hop onto a desk/dresser/fridge top when dragged over one, and back to the floor off the edge
      if (isTabletop(currentItem)) {
        const onTop = placeOnSurface(currentItem, targetX, targetZ, prev);
        if (onTop.surfaceId) {
          return prev.map(item => (item.id === itemId ? { ...item, x: onTop.x, z: onTop.z, y: onTop.y } : item));
        }
      }

      const snapped = softSnapFloor(currentItem, targetX, targetZ, prev, activeLayoutRef.current);
      const pos = clampToRoom({ ...currentItem, rotY: snapped.rotY }, snapped.x, snapped.z);
      const moved = { ...currentItem, x: pos.x, z: pos.z, rotY: snapped.rotY, ...(isTabletop(currentItem) ? { y: 0 } : {}) };
      const next = prev.map(item => (item.id === itemId ? moved : item));

      // Anything sitting on a moved desk/dresser comes along with it
      return isSurface(currentItem) ? carryRiders(next, currentItem, moved) : next;
    });
  };

  // Slide a wall-mounted item to a spot on any wall (used by 3D drag)
  const moveWallItem = (itemId, wall, along, y) => {
    setRoomItems(prev => {
      const currentItem = prev.find(i => i.id === itemId);
      if (!currentItem || !currentItem.movable || currentItem.mount !== 'wall') return prev;
      const snap = softSnapWall(currentItem, wall, along, y, prev);
      const placed = placeOnWall(currentItem, wall, snap.along, snap.y);
      return prev.map(item => (item.id === itemId ? { ...item, ...placed } : item));
    });
  };

  const rotateItem = (itemId, angle = Math.PI / 2) => {
    setRoomItems(prev => {
      const currentItem = prev.find(i => i.id === itemId);
      if (!currentItem || !currentItem.movable) return prev;
      const rotated = { ...currentItem, rotY: ((currentItem.rotY || 0) + angle) % (Math.PI * 2) };
      const next = prev.map(item => (item.id === itemId ? rotated : item));
      return isSurface(currentItem) ? carryRiders(next, currentItem, rotated) : next;
    });
  };

  // Never leave small items floating: if what they sat on moved or was removed, they settle down
  useEffect(() => {
    setRoomItems(prev => settleItems(prev));
  }, [roomItems]);

  const removeItem = itemId => {
    const itemToRemove = roomItems.find(i => i.id === itemId);
    if (!itemToRemove || !itemToRemove.deletable) return;
    recordHistory(`Removed ${itemToRemove.name}`);
    setRoomItems(prev => prev.filter(i => i.id !== itemId));
    if (selectedItemId === itemId) setSelectedItemId(null);
  };

  // Remove several items as one change (one undo step), e.g. when the stylist switches themes
  const removeItems = (itemIds, description = 'Packed away the previous design') => {
    const ids = new Set(itemIds.filter(id => roomItems.some(i => i.id === id && i.deletable)));
    if (!ids.size) return;
    recordHistory(description);
    setRoomItems(prev => prev.filter(i => !ids.has(i.id)));
    if (ids.has(selectedItemId)) setSelectedItemId(null);
  };

  // Bed linens attach to the bed instead of standing on the floor as their own object
  const BED_ATTACHED_TYPES = ['bedding', 'topper', 'throw'];
  const addCounterRef = useRef(0);

  // Add a product to the room and return the new item's id.
  // `placement` ({ x, y, z, rotY } for floor/tabletop, or { wall, along | wallU, y | heightFt } for wall items)
  // overrides the automatic spot. Spots are computed from the latest state inside the updater, so several
  // adds fired in quick succession each land in their own free spot.
  const findFreeFloorSpot = (item, others) => {
    const { halfX, halfZ } = getFootprint(item, 0, 0);
    const candidates = [];
    for (let x = ROOM_BOUNDS.minX + halfX + 0.05; x <= ROOM_BOUNDS.maxX - halfX - 0.05; x += 0.5) {
      for (let z = ROOM_BOUNDS.minZ + halfZ + 0.05; z <= ROOM_BOUNDS.maxZ - halfZ - 0.05; z += 0.5) {
        const wallGap = Math.min(x - halfX - ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX - x - halfX, z - halfZ - ROOM_BOUNDS.minZ, ROOM_BOUNDS.maxZ - z - halfZ);
        candidates.push({ x, z, score: wallGap * 2 + Math.hypot(x - item.x, z - item.z) * 0.3 });
      }
    }
    candidates.sort((a, b) => a.score - b.score);
    const free = candidates.find(c => getPlacementIssues({ ...item, x: c.x, z: c.z }, others).conflicts.length === 0);
    return free ? { x: Number(free.x.toFixed(2)), z: Number(free.z.toFixed(2)) } : {};
  };

  const addItemToRoom = (product, placement) => {
    recordHistory(`Added ${product.title?.split(' ').slice(0, 3).join(' ')}`);

    const pType = product.threeD?.type || 'box';
    addCounterRef.current += 1;
    const newId = `item-${Date.now()}-${addCounterRef.current}`;

    setRoomItems(prev => {
      // Realistic starting spot per product type; anything else lands in the open middle of the room
      const slot = SLOT_BY_TYPE[pType] || { x: 0, y: 0, z: 1.5, rotY: 0 };
      let newItem = {
        id: newId,
        catalogId: product.id,
        name: product.title,
        type: pType,
        category: product.category,
        x: slot.x,
        y: slot.y,
        z: slot.z,
        rotY: slot.rotY,
        width: product.threeD?.width || (product.dimensions?.wInches ? product.dimensions.wInches / 12 : 1.8),
        depth: product.threeD?.depth || (product.dimensions?.dInches ? product.dimensions.dInches / 12 : 1.8),
        height: product.threeD?.height || (product.dimensions?.hInches ? product.dimensions.hInches / 12 : 1.8),
        color: product.threeD?.color || '#3B82F6',
        movable: true,
        deletable: true,
        isPreOwned: false
      };
      if (product.threeD?.surface) newItem.surface = true;

      if (BED_ATTACHED_TYPES.includes(pType)) {
        // Sheets, comforters, toppers and throws dress the bed (RoomCanvas3D recolors it); not moved on their own
        const bed = prev.find(i => i.type === 'bed');
        newItem = { ...newItem, attachedTo: bed?.id, x: bed?.x ?? 0, z: bed?.z ?? 0, y: bed?.y ?? 0, movable: false };
      } else if (product.threeD?.mount === 'wall') {
        newItem = { ...newItem, mount: 'wall' };
        if (placement?.wall) {
          const along = placement.along ?? placement.wallU ?? 0;
          const y = placement.y ?? placement.heightFt ?? 4;
          newItem = { ...newItem, ...placeOnWall(newItem, placement.wall, along, y) };
        } else {
          // Posters, string lights, mirrors go on the first free wall spot
          newItem = findWallSlot(newItem, prev);
        }
      } else if (placement && Number.isFinite(placement.x) && Number.isFinite(placement.z)) {
        newItem = { ...newItem, x: placement.x, z: placement.z, y: placement.y ?? newItem.y ?? 0, rotY: placement.rotY ?? newItem.rotY };
      } else if (isTabletop(newItem)) {
        // Tabletop products: keep their slot if it's on a real, free surface spot; else a free spot on the desk, then dresser
        const slotSurface = (slot.y || 0) > 0.05 ? surfaceUnder(newItem, slot.x, slot.z, prev) : null;
        const slotFree = slotSurface && findSurfaceSpot(newItem, slotSurface, prev);
        const slotOk =
          slotSurface && Math.abs(surfaceTop(slotSurface) - slot.y) <= 0.2 &&
          !prev.some(o => o.id !== slotSurface.id && isTabletop(o) && Math.hypot(o.x - slot.x, o.z - slot.z) < 0.6);
        if (!slotOk) {
          const spot = ['desk', 'dresser']
            .map(type => prev.find(i => i.type === type))
            .filter(Boolean)
            .map(surface => findSurfaceSpot(newItem, surface, prev))
            .find(Boolean) || slotFree;
          newItem = spot ? { ...newItem, ...spot } : { ...newItem, y: 0 };
        }
      } else if (pType !== 'rug') {
        // Floor items without a type slot (bins, trunk, bean bag…) start from their own home spot;
        // if that spot is taken, or there is no home, use the nearest free spot along a wall, never mid-room
        const hasSlot = !!SLOT_BY_TYPE[pType];
        const home = hasSlot ? null : floorHomeFor(newItem, prev);
        if (home) newItem = { ...newItem, ...home };
        if ((!hasSlot && !home) || getPlacementIssues(newItem, prev).conflicts.length > 0) {
          newItem = { ...newItem, ...findFreeFloorSpot(newItem, prev) };
        }
      }
      return resolveSurfaceCollisions([...prev, newItem]);
    });
    setSelectedItemId(newId);
    return newId;
  };

  // Layout presets (positions live in roomPhysics LAYOUT_PRESETS). Switching layouts starts from the
  // default arrangement so items a preset doesn't mention go back to their realistic home spots.
  const applyLayoutPreset = presetName => {
    recordHistory(`Applied ${presetName} layout`);
    activeLayoutRef.current = LAYOUT_PRESETS[presetName] ? presetName : 'default';
    setActiveLayout(activeLayoutRef.current);
    const preset = LAYOUT_PRESETS[presetName] || LAYOUT_PRESETS.default;
    setRoomItems(prev => {
      let next = prev.map(item => ({ ...item, ...LAYOUT_PRESETS.default[item.id], ...preset[item.id] }));
      // Items the preset doesn't place (e.g. things you added on the desk) ride along with their surface
      prev.filter(isSurface).forEach(before => {
        const after = next.find(i => i.id === before.id);
        const ridersPrev = ridersOf(before, prev).filter(r => !LAYOUT_PRESETS.default[r.id] && !preset[r.id]);
        if (!after || !ridersPrev.length) return;
        const moved = carryRiders(prev, before, after);
        const ids = new Set(ridersPrev.map(r => r.id));
        next = next.map(i => (ids.has(i.id) ? moved.find(m => m.id === i.id) || i : i));
      });
      return resolveSurfaceCollisions(rehomeOrphanAppliances(settleItems(next)));
    });
  };

  // Shopping list helpers
  const toggleShoppingItem = product => {
    const existing = shoppingList.find(p => p.id === product.id);
    if (existing) {
      setShoppingList(prev => prev.filter(p => p.id !== product.id));
      setRoomItems(prev => prev.filter(i => i.catalogId !== product.id));
    } else {
      setShoppingList(prev => [...prev, { ...product, claimedBy: 'user-1', inRoom: true }]);
      addItemToRoom(product);
    }
  };

  const updateShoppingClaim = (productId, claimedBy) => {
    setShoppingList(prev =>
      prev.map(item => (item.id === productId ? { ...item, claimedBy } : item))
    );
  };

  const activeUniversity = UNIVERSITIES.find(u => u.id === universityId) || UNIVERSITIES[0];
  const activeHall = activeUniversity.halls?.find(h => h.id === hallId) || activeUniversity.halls?.[0];
  const activeRoomType = activeHall?.roomTypes?.find(r => r.id === roomTypeId) || activeHall?.roomTypes?.[0];

  // Spend = what's still to be bought for the room in the studio (owned items cost $0),
  // so the header, buy list and export all show the same number
  const totalSpent = roomItems
    .filter(i => i.deletable && !i.isPreOwned)
    .reduce((acc, i) => acc + (CATALOG_PRODUCTS.find(p => p.id === i.catalogId)?.price || 0), 0);
  const remainingBudget = totalBudget - totalSpent;

  return (
    <DormContext.Provider
      value={{
        currentStep,
        setCurrentStep,
        // University & Room
        universityId,
        setUniversityId,
        hallId,
        setHallId,
        roomNumber,
        setRoomNumber,
        roomTypeId,
        setRoomTypeId,
        activeUniversity,
        activeHall,
        activeRoomType,
        // Roommates
        isAlone,
        setIsAlone,
        roommates,
        setRoommates,
        inviteModalOpen,
        setInviteModalOpen,
        // Design & Themes
        selectedThemeId,
        applyStyleColors,
        setSelectedThemeId,
        roommateVotes,
        setRoommateVotes,
        // Inventory & Budget
        preOwnedItems,
        setPreOwnedItems,
        totalBudget,
        setTotalBudget,
        totalSpent,
        remainingBudget,
        // Shopping List
        shoppingList,
        setShoppingList,
        toggleShoppingItem,
        updateShoppingClaim,
        // 3D Room Items & Interactivity
        roomItems,
        setRoomItems,
        selectedItemId,
        setSelectedItemId,
        moveItem,
        moveWallItem,
        activeLayoutRef,
        activeLayout,
        rotateItem,
        removeItem,
        removeItems,
        addItemToRoom,
        applyLayoutPreset,
        viewMode,
        setViewMode,
        cameraPreset,
        setCameraPreset,
        atmosphereMode,
        setAtmosphereMode,
        showClearanceZones,
        setShowClearanceZones,
        exportModalOpen,
        setExportModalOpen,
        purchasedItemIds,
        togglePurchased,
        buyListOpen,
        setBuyListOpen,
        actionHistory,
        undoLastAction,
        recordHistory,
        // Chatbot
        chatMessages,
        setChatMessages
      }}
    >
      {children}
    </DormContext.Provider>
  );
}

export function useDorm() {
  const context = useContext(DormContext);
  if (!context) {
    throw new Error('useDorm must be used within a DormProvider');
  }
  return context;
}

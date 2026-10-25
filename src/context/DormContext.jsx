// DormContext.jsx - Central State Management for DormCraft
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { UNIVERSITIES, MILLER_SAMPLE_ROOMS } from '../data/dormData';
import { DESIGN_THEMES } from '../data/themesData';
import { CATALOG_PRODUCTS, PRE_OWNED_OPTIONS } from '../data/catalogData';
import { clampToRoom, LAYOUT_PRESETS, SLOT_BY_TYPE, softSnapFloor, softSnapWall, placeOnWall, findWallSlot, wallAlong } from '../utils/roomPhysics';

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
      catalogId: 'lamp-sunset',
      name: 'Sunset Ambient Lamp',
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
      text: 'Hey Alex! 👋 I’m your AI Dorm Stylist. Your 10ft × 12ft Miller Hall single is loaded with university furniture and a starter layout. Ask me to arrange, add, or check anything.',
      time: 'Just now',
      actionExecuted: null
    }
  ]);

  const starterDecorRef = useRef(null);

  // Sync theme bedding / rug colors when theme changes
  useEffect(() => {
    const currentTheme = DESIGN_THEMES.find(t => t.id === selectedThemeId);
    if (!currentTheme) return;

    setRoomItems(prev => {
      // "Basic Room" starts from just the school furniture + what you own; other styles get the starter decor
      if (!starterDecorRef.current) starterDecorRef.current = prev.filter(i => i.deletable && !i.isPreOwned);
      const starterIds = new Set(starterDecorRef.current.map(i => i.id));
      let next = currentTheme.isBasic
        ? prev.filter(i => !starterIds.has(i.id))
        : [...prev, ...starterDecorRef.current.filter(d => !prev.some(i => i.id === d.id))];
      return next.map(item => {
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
  useEffect(() => {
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
      const snapped = softSnapFloor(currentItem, targetX, targetZ, prev, activeLayoutRef.current);
      const pos = clampToRoom({ ...currentItem, rotY: snapped.rotY }, snapped.x, snapped.z);

      return prev.map(item => (item.id === itemId ? { ...item, x: pos.x, z: pos.z, rotY: snapped.rotY } : item));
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
    setRoomItems(prev =>
      prev.map(item => {
        if (item.id !== itemId || !item.movable) return item;
        return { ...item, rotY: (item.rotY + angle) % (Math.PI * 2) };
      })
    );
  };

  const removeItem = itemId => {
    const itemToRemove = roomItems.find(i => i.id === itemId);
    if (!itemToRemove || !itemToRemove.deletable) return;
    recordHistory(`Removed ${itemToRemove.name}`);
    setRoomItems(prev => prev.filter(i => i.id !== itemId));
    if (selectedItemId === itemId) setSelectedItemId(null);
  };

  const addItemToRoom = product => {
    recordHistory(`Added ${product.title?.split(' ').slice(0, 3).join(' ')}`);

    // Realistic starting spot per product type; anything else lands in the open middle of the room
    const pType = product.threeD?.type || 'box';
    const slot = SLOT_BY_TYPE[pType] || { x: 0, y: 0, z: 1.5, rotY: 0 };

    let newItem = {
      id: `item-${Date.now()}`,
      catalogId: product.id,
      name: product.title.split(' ').slice(0, 4).join(' '),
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

    // Wall-mounted products (posters, string lights, mirrors) go on the first free wall spot
    if (product.threeD?.mount === 'wall') {
      newItem = findWallSlot({ ...newItem, mount: 'wall' }, roomItems);
    }

    setRoomItems(prev => [...prev, newItem]);
    setSelectedItemId(newItem.id);
  };

  // Layout presets (positions live in roomPhysics LAYOUT_PRESETS). Switching layouts starts from the
  // default arrangement so items a preset doesn't mention go back to their realistic home spots.
  const applyLayoutPreset = presetName => {
    recordHistory(`Applied ${presetName} layout`);
    activeLayoutRef.current = LAYOUT_PRESETS[presetName] ? presetName : 'default';
    const preset = LAYOUT_PRESETS[presetName] || LAYOUT_PRESETS.default;
    setRoomItems(prev =>
      prev.map(item => ({ ...item, ...LAYOUT_PRESETS.default[item.id], ...preset[item.id] }))
    );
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
        rotateItem,
        removeItem,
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

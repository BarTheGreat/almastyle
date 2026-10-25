// DormContext.jsx - Central State Management for DormCraft
import React, { createContext, useContext, useState, useEffect } from 'react';
import { UNIVERSITIES, MILLER_SAMPLE_ROOMS } from '../data/dormData';
import { DESIGN_THEMES } from '../data/themesData';
import { CATALOG_PRODUCTS, PRE_OWNED_OPTIONS } from '../data/catalogData';
import { validateDormPlacement, REALISTIC_DORM_SLOTS } from '../utils/roomPhysics';

const DormContext = createContext(null);

export function DormProvider({ children }) {
  // Wizard navigation: 1: Room, 2: Roommates, 3: Style, 4: Inventory & Budget, 5: Shopping, 6: 3D Studio
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: University & Room selection
  const [universityId, setUniversityId] = useState('bentley');
  const [hallId, setHallId] = useState('miller');
  const [roomNumber, setRoomNumber] = useState('Miller 204');
  const [roomTypeId, setRoomTypeId] = useState('double');

  // Step 2: Roommates & Living setup
  const [isAlone, setIsAlone] = useState(false);
  const [roommates, setRoommates] = useState([
    {
      id: 'user-1',
      name: 'Alex (You)',
      email: 'alex@bentley.edu',
      bed: 'Bed A',
      role: 'Design & Budget Lead',
      avatar: '👨‍🎓',
      budget: 750,
      color: '#6366F1'
    },
    {
      id: 'user-2',
      name: 'Jordan Miller',
      email: 'jmiller@bentley.edu',
      bed: 'Bed B',
      role: 'Appliances & Tech Lead',
      avatar: '👩‍💻',
      budget: 750,
      color: '#EC4899'
    }
  ]);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);

  // Step 3: Design Inspiration & Roommate Alignment
  const [selectedThemeId, setSelectedThemeId] = useState('warm-sage-minimalist');
  const [roommateVotes, setRoommateVotes] = useState({
    'user-1': {
      'warm-sage-minimalist': 'love',
      'modern-tech-lofi': 'like',
      'coastal-breeze-neutral': 'neutral',
      'cozy-boho-terracotta': 'like',
      'dark-academia-classic': 'neutral'
    },
    'user-2': {
      'warm-sage-minimalist': 'love',
      'modern-tech-lofi': 'neutral',
      'coastal-breeze-neutral': 'like',
      'cozy-boho-terracotta': 'love',
      'dark-academia-classic': 'pass'
    }
  });

  // Step 4: Existing Pre-owned Inventory & Shared Budget
  const [preOwnedItems, setPreOwnedItems] = useState([
    { id: 'pre-microwave', name: 'Microwave (700W)', brings: true, ownerId: 'user-2', catalogMatchId: 'app-microwave-700w' },
    { id: 'pre-sheets-a', name: 'Twin XL Bedding (Alex)', brings: true, ownerId: 'user-1', catalogMatchId: 'bed-duvet-sage' },
    { id: 'pre-lamp', name: 'Desk Task Lamp', brings: true, ownerId: 'user-1', catalogMatchId: 'lamp-sunset' }
  ]);
  const [totalBudget, setTotalBudget] = useState(1500);

  // Step 5: Smart Shopping List
  const [shoppingList, setShoppingList] = useState([
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'app-fridge-black'),
      claimedBy: 'split',
      inRoom: true
    },
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'bed-topper-lucid'),
      claimedBy: 'user-1',
      inRoom: true
    },
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'rug-boho-sage'),
      claimedBy: 'split',
      inRoom: true
    },
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'org-cart-cream'),
      claimedBy: 'user-2',
      inRoom: true
    },
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'lamp-sunset'),
      claimedBy: 'user-1',
      inRoom: true
    },
    {
      ...CATALOG_PRODUCTS.find(p => p.id === 'plant-monstera-fake'),
      claimedBy: 'split',
      inRoom: true
    }
  ]);

  // Step 6: 3D Room Items (Room is 12ft W x 16ft L x 8.5ft H)
  const [roomItems, setRoomItems] = useState([
    // University provided furniture
    {
      id: 'bed-a',
      catalogId: 'univ-bed',
      name: 'Twin XL Bed (Bed A - Alex)',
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
      owner: 'Alex (You)',
      isPreOwned: false
    },
    {
      id: 'bed-b',
      catalogId: 'univ-bed',
      name: 'Twin XL Bed (Bed B - Jordan)',
      type: 'bed',
      category: 'Furniture',
      x: 4.3,
      y: 0,
      z: -3.8,
      rotY: 0,
      width: 3.2,
      depth: 6.8,
      height: 2.8,
      color: '#C8B6A6',
      frameColor: '#8D5B4C',
      movable: true,
      deletable: false,
      owner: 'Jordan Miller',
      isPreOwned: false
    },
    {
      id: 'desk-a',
      catalogId: 'univ-desk',
      name: 'Study Desk A (Alex)',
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
      id: 'desk-b',
      catalogId: 'univ-desk',
      name: 'Study Desk B (Jordan)',
      type: 'desk',
      category: 'Furniture',
      x: 4.1,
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
      name: 'Desk Chair A',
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
      id: 'chair-b',
      catalogId: 'univ-chair',
      name: 'Desk Chair B',
      type: 'chair',
      category: 'Furniture',
      x: 2.7,
      y: 0,
      z: 2.5,
      rotY: -Math.PI / 2,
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
      name: '3-Drawer Dresser A',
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
    {
      id: 'dresser-b',
      catalogId: 'univ-dresser',
      name: '3-Drawer Dresser B',
      type: 'dresser',
      category: 'Furniture',
      x: 4.3,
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
      broughtBy: 'Jordan Miller ($0)'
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
      broughtBy: 'Alex (You) ($0)'
    }
  ]);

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
      text: 'Hey Alex & Jordan! 👋 I’m your AI Dorm Stylist for Bentley Miller Hall. I have loaded your 12ft × 16ft room layout and matched your Warm Sage & Japandi aesthetic. What would you like to arrange, check, or style?',
      time: 'Just now',
      actionExecuted: null
    }
  ]);

  // Sync theme bedding / rug colors when theme changes
  useEffect(() => {
    const currentTheme = DESIGN_THEMES.find(t => t.id === selectedThemeId);
    if (!currentTheme) return;

    setRoomItems(prev =>
      prev.map(item => {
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
      })
    );
  }, [selectedThemeId]);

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

  // Move item with 0.5-foot (6-inch) snap, collision avoidance & boundary clamping
  const moveItem = (itemId, dx, dz, absolute = false) => {
    setRoomItems(prev => {
      const currentItem = prev.find(i => i.id === itemId);
      if (!currentItem || !currentItem.movable) return prev;

      const targetX = absolute ? dx : currentItem.x + dx;
      const targetZ = absolute ? dz : currentItem.z + dz;

      // Validate realistic dorm physics (never plants under beds, no blocking door swing)
      const valid = validateDormPlacement(currentItem, targetX, targetZ, prev);

      return prev.map(item => {
        if (item.id !== itemId) return item;
        return { ...item, x: valid.x, z: valid.z };
      });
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

    // Intelligent realistic initial placement slots
    let initX = 0;
    let initZ = 0;
    let initY = 0;

    const pType = product.threeD?.type || 'box';
    if (pType === 'fridge') {
      initX = REALISTIC_DORM_SLOTS.applianceNook.x;
      initZ = REALISTIC_DORM_SLOTS.applianceNook.z;
    } else if (pType === 'microwave') {
      initX = REALISTIC_DORM_SLOTS.applianceNook.x;
      initZ = REALISTIC_DORM_SLOTS.applianceNook.z;
      initY = 2.8; // stacked on fridge
    } else if (pType === 'plant') {
      initX = REALISTIC_DORM_SLOTS.plantSunlightCorner.x;
      initZ = REALISTIC_DORM_SLOTS.plantSunlightCorner.z;
    } else if (pType === 'cart') {
      initX = REALISTIC_DORM_SLOTS.utilityCartSlot.x;
      initZ = REALISTIC_DORM_SLOTS.utilityCartSlot.z;
    } else if (pType === 'lamp' || pType === 'lightbar') {
      initX = -4.0;
      initY = 2.5; // desk surface
      initZ = 2.0;
    } else if (pType === 'rug') {
      initX = REALISTIC_DORM_SLOTS.rugCenter.x;
      initY = 0.015;
      initZ = REALISTIC_DORM_SLOTS.rugCenter.z;
    } else {
      const valid = validateDormPlacement({ width: 1.5, depth: 1.5 }, 0, 0, roomItems);
      initX = valid.x;
      initZ = valid.z;
    }

    const newItem = {
      id: `item-${Date.now()}`,
      catalogId: product.id,
      name: product.title.split(' ').slice(0, 4).join(' '),
      type: pType,
      category: product.category,
      x: initX,
      y: initY,
      z: initZ,
      rotY: 0,
      width: product.threeD?.width || (product.dimensions?.wInches ? product.dimensions.wInches / 12 : 1.8),
      depth: product.threeD?.depth || (product.dimensions?.dInches ? product.dimensions.dInches / 12 : 1.8),
      height: product.threeD?.height || (product.dimensions?.hInches ? product.dimensions.hInches / 12 : 1.8),
      color: product.threeD?.color || '#3B82F6',
      movable: true,
      deletable: true,
      isPreOwned: false
    };

    setRoomItems(prev => [...prev, newItem]);
    setSelectedItemId(newItem.id);
  };

  // Layout presets
  const applyLayoutPreset = presetName => {
    recordHistory(`Applied ${presetName} layout`);
    if (presetName === 'lofted') {
      // Beds lofted with desks underneath
      setRoomItems(prev =>
        prev.map(item => {
          if (item.id === 'bed-a') return { ...item, x: -4.3, z: -3.8, y: 4.8, isLofted: true };
          if (item.id === 'bed-b') return { ...item, x: 4.3, z: -3.8, y: 4.8, isLofted: true };
          if (item.id === 'desk-a') return { ...item, x: -4.3, z: -3.8, y: 0 };
          if (item.id === 'desk-b') return { ...item, x: 4.3, z: -3.8, y: 0 };
          return item;
        })
      );
    } else if (presetName === 'window-desks') {
      // Both desks overlooking the north window
      setRoomItems(prev =>
        prev.map(item => {
          if (item.id === 'desk-a') return { ...item, x: -2.0, z: -6.8, rotY: 0, y: 0 };
          if (item.id === 'desk-b') return { ...item, x: 2.0, z: -6.8, rotY: 0, y: 0 };
          if (item.id === 'chair-a') return { ...item, x: -2.0, z: -5.0, rotY: 0 };
          if (item.id === 'chair-b') return { ...item, x: 2.0, z: -5.0, rotY: 0 };
          if (item.id === 'bed-a') return { ...item, x: -4.3, z: 0.5, y: 0 };
          if (item.id === 'bed-b') return { ...item, x: 4.3, z: 0.5, y: 0 };
          return item;
        })
      );
    } else {
      // Standard Miller Hall arrangement
      setRoomItems(prev =>
        prev.map(item => {
          if (item.id === 'bed-a') return { ...item, x: -4.3, z: -3.8, y: 0, isLofted: false };
          if (item.id === 'bed-b') return { ...item, x: 4.3, z: -3.8, y: 0, isLofted: false };
          if (item.id === 'desk-a') return { ...item, x: -4.1, z: 2.5, rotY: 0, y: 0 };
          if (item.id === 'desk-b') return { ...item, x: 4.1, z: 2.5, rotY: 0, y: 0 };
          if (item.id === 'chair-a') return { ...item, x: -2.7, z: 2.5, rotY: Math.PI / 2 };
          if (item.id === 'chair-b') return { ...item, x: 2.7, z: 2.5, rotY: -Math.PI / 2 };
          return item;
        })
      );
    }
  };

  // Shopping list helpers
  const toggleShoppingItem = product => {
    const existing = shoppingList.find(p => p.id === product.id);
    if (existing) {
      setShoppingList(prev => prev.filter(p => p.id !== product.id));
      setRoomItems(prev => prev.filter(i => i.catalogId !== product.id));
    } else {
      setShoppingList(prev => [...prev, { ...product, claimedBy: 'split', inRoom: true }]);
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

  const totalSpent = shoppingList.reduce((acc, item) => acc + item.price, 0);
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

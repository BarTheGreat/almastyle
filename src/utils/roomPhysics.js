// roomPhysics.js - Realistic College Dorm Layouts & Placement Checks for Bentley Miller Hall
//
// Coordinates: X runs west (-6) to east (+6), Z runs north/window (-8) to south/door (+8), in feet.
// Facing conventions used by RoomCanvas3D at rotY = 0:
//   bed     headboard toward -Z
//   desk    back (laptop screen) toward -Z, you sit on the +Z side
//   chair   backrest toward +Z, so you face -Z
//   dresser / fridge / microwave  front toward +Z
// So a desk against the west wall uses rotY = PI/2, against the east wall rotY = -PI/2.

const HALF_PI = Math.PI / 2;

// Room Dimensions (Miller Hall Single — the MVP room)
export const ROOM_BOUNDS = {
  width: 10.0, // X: -5.0 to +5.0
  length: 12.0, // Z: -6.0 (window) to +6.0 (door)
  height: 8.5,
  minX: -5.0,
  maxX: 5.0,
  minZ: -6.0,
  maxZ: 6.0
};

// Doorway on the south wall (hinge at minX) and the built-in closet on the east wall.
// RoomCanvas3D draws these from the same numbers.
export const DOOR = { minX: -4.2, maxX: -1.4 };
export const CLOSET = { minX: 3.0, maxX: 5.0, minZ: 2.6, maxZ: 5.8 };

// Fixed Architectural Obstacles in Miller Hall (match the geometry drawn in RoomCanvas3D)
export const FIXED_ZONES = [
  { id: 'radiator', name: 'the window radiator', minX: -1.6, maxX: 1.6, minZ: -6.0, maxZ: -5.0, height: 1.5 },
  { id: 'closets', name: 'the built-in closet', ...CLOSET, height: 7.0 },
  { id: 'door-swing', name: 'the door swing', minX: DOOR.minX, maxX: DOOR.maxX, minZ: 6.0 - (DOOR.maxX - DOOR.minX), maxZ: 6.0, height: 7.0 }
];

// Realistic slots for newly added products
export const REALISTIC_DORM_SLOTS = {
  // Fridge against the south wall beside the door, door facing into the room
  applianceNook: { x: -0.4, y: 0, z: 5.15, rotY: Math.PI },
  // In front of the window, clear of the bed and radiator
  plantSunlightCorner: { x: -0.5, y: 0, z: -4.1, rotY: 0.4 },
  // South wall next to the fridge
  utilityCartSlot: { x: 1.2, y: 0, z: 5.4, rotY: Math.PI },
  // Back corner of the desk top
  deskLampSpot: { x: 4.5, y: 2.58, z: -2.3, rotY: 0 },
  // Center Floor Rug
  rugCenter: { x: 0.4, y: 0.015, z: 0, rotY: 0 }
};

// Positions per layout preset, keyed by room item id.
// Default: bed along the west wall with its head by the window, desk on the east wall by the window
// with the chair pulled up, dresser along the east wall, fridge + cart by the door, middle left open.
export const LAYOUT_PRESETS = {
  default: {
    'bed-a': { x: -3.35, y: 0, z: -2.55, rotY: 0, isLofted: false },
    'desk-a': { x: 3.95, y: 0, z: -3.6, rotY: -HALF_PI },
    'chair-a': { x: 2.2, y: 0, z: -3.6, rotY: -HALF_PI },
    'dresser-a': { x: 4.1, y: 0, z: 0.35, rotY: -HALF_PI },
    'item-rug': { x: 0.4, y: 0.01, z: 0, rotY: 0 },
    'item-fridge': { x: -0.4, y: 0, z: 5.15, rotY: Math.PI },
    'item-microwave': { x: -0.4, y: 2.8, z: 5.15, rotY: Math.PI },
    'item-cart': { x: 1.2, y: 0, z: 5.4, rotY: Math.PI },
    'item-plant': { x: -0.5, y: 0, z: -4.1, rotY: 0.4 },
    'item-sunset-lamp': { x: 4.5, y: 2.58, z: -2.3, rotY: 0 }
  },
  // Lofted: bed raised with the desk + chair tucked underneath, frees the east wall
  lofted: {
    'bed-a': { x: -3.35, y: 4.8, z: -2.55, rotY: 0, isLofted: true },
    'desk-a': { x: -4.0, y: 0, z: -2.55, rotY: HALF_PI },
    'chair-a': { x: -2.3, y: 0, z: -2.55, rotY: HALF_PI },
    'item-sunset-lamp': { x: -4.5, y: 2.58, z: -1.3, rotY: 0 }
  },
  // Window desk: desk centered under the window facing out, plant moves to the free corner
  'window-desks': {
    'desk-a': { x: 0, y: 0, z: -4.0, rotY: 0 },
    'chair-a': { x: 0, y: 0, z: -2.3, rotY: 0 },
    'item-plant': { x: 3.9, y: 0, z: -5.2, rotY: 0.4 },
    'item-sunset-lamp': { x: 1.3, y: 2.58, z: -4.5, rotY: 0 }
  }
};

// Axis-aligned floor footprint of an item, accounting for its rotation
export function getFootprint(item, x = item.x, z = item.z) {
  const rot = item.rotY || 0;
  const c = Math.abs(Math.cos(rot));
  const s = Math.abs(Math.sin(rot));
  const w = item.width || 1.5;
  const d = item.depth || 1.5;
  const halfX = (c * w + s * d) / 2;
  const halfZ = (s * w + c * d) / 2;
  return { minX: x - halfX, maxX: x + halfX, minZ: z - halfZ, maxZ: z + halfZ, halfX, halfZ };
}

// Keep an item inside the walls. No snapping and no shoving: the user decides where things go.
export function clampToRoom(item, targetX, targetZ) {
  const { halfX, halfZ } = getFootprint(item, 0, 0);
  const x = Math.max(ROOM_BOUNDS.minX + halfX, Math.min(ROOM_BOUNDS.maxX - halfX, targetX));
  const z = Math.max(ROOM_BOUNDS.minZ + halfZ, Math.min(ROOM_BOUNDS.maxZ - halfZ, targetZ));
  return { x: Number(x.toFixed(2)), z: Number(z.toFixed(2)) };
}

const EPS = 0.05;
const overlaps2D = (a, b) =>
  a.minX < b.maxX - EPS && a.maxX > b.minX + EPS && a.minZ < b.maxZ - EPS && a.maxZ > b.minZ + EPS;

// Pairs that are fine to overlap in real life
const BED_ATTACHED = ['bedding', 'topper', 'throw'];
const isExpectedOverlap = (a, b) => {
  const types = [a.type, b.type];
  if (types.some(t => BED_ATTACHED.includes(t))) return true; // linens dress the bed, they aren't a separate object
  if (types.includes('rug')) return true; // furniture stands on rugs
  if (types.includes('chair') && types.includes('desk')) return true; // chairs tuck under desks
  if ((a.underBed && b.type === 'bed') || (b.underBed && a.type === 'bed')) return true; // under-bed storage
  return false;
};

// Home spots for floor products that have no type slot (bins, trunk, bean bag, hamper…).
// Returns the target the free-spot search starts from, plus flags for under-bed storage.
export function floorHomeFor(item, allItems) {
  const bed = allItems.find(i => i.type === 'bed');
  const bfp = bed ? getFootprint(bed) : null;
  const { halfZ } = getFootprint(item, 0, 0);
  switch (item.catalogId) {
    case 'org-underbed-bins':
      // Slides under the bed (toward the foot); a lofted bed has a desk under it, so the search moves it
      return bed ? { x: bed.x, z: bed.z + 1.4, rotY: 0, underBed: true } : null;
    case 'hp-trunk':
    case 'storage-ottoman':
      // Across the foot of the bed
      return bfp ? { x: bed.x, z: Number((bfp.maxZ + halfZ + 0.1).toFixed(2)), rotY: 0 } : null;
    case 'bean-bag':
      // An open corner: the north-east corner by the window is usually free
      return { x: ROOM_BOUNDS.maxX - 1.6, z: ROOM_BOUNDS.minZ + 1.6, rotY: 0 };
    case 'ts-vinyl-crate':
      // Same open corner as the bean bag; the search nudges it if that's taken
      return { x: ROOM_BOUNDS.maxX - 1.4, z: ROOM_BOUNDS.minZ + 1.4, rotY: 0 };
    case 'sw-r2d2-bin':
    case 'laundry-hamper':
      // By the closet, near the door
      return { x: CLOSET.minX - 0.8, z: CLOSET.maxZ - 0.8, rotY: 0 };
    default:
      return null;
  }
}

// Describe how an item sits relative to everything else.
// Returns { restingOn: [names], conflicts: [names] } — conflicts are shown as warnings, never blocked.
export function getPlacementIssues(item, allItems) {
  if (item.mount === 'wall') return getWallIssues(item, allItems);
  if (BED_ATTACHED.includes(item.type)) return { restingOn: [], conflicts: [] };
  const fp = getFootprint(item);
  const bottom = item.y || 0;
  const top = bottom + (item.height || 1.5);
  const restingOn = [];
  const conflicts = [];

  allItems.forEach(other => {
    if (other.id === item.id || other.mount === 'wall' || isExpectedOverlap(item, other)) return;
    if (!overlaps2D(fp, getFootprint(other))) return;

    const oBottom = other.y || 0;
    const oTop = oBottom + (other.height || 1.5);
    if (Math.abs(bottom - oTop) <= 0.15) {
      restingOn.push(other.name); // e.g. microwave on the fridge, lamp on the desk
    } else if (bottom < oTop - 0.15 && top > oBottom + 0.15) {
      conflicts.push(other.name);
    }
  });

  FIXED_ZONES.forEach(zone => {
    if (item.type === 'rug') return; // flat rugs can run under the door swing
    if (bottom < zone.height && overlaps2D(fp, zone)) conflicts.push(zone.name);
  });

  return { restingOn, conflicts };
}

// ------------------------------------------------------------------
// WALL-MOUNTED ITEMS (posters, string lights, mirrors)
// A wall item stores `mount: 'wall'`, `wall` ('north'|'south'|'east'|'west'),
// x/z flush against that wall, y = bottom edge height, and faces into the room.
// "along" is the coordinate that runs along the wall: x for north/south, z for east/west.
// ------------------------------------------------------------------
export const WALLS = ['north', 'south', 'east', 'west'];

export const WALL_FACING = {
  north: 0, // wall at -Z, faces +Z
  south: Math.PI,
  west: HALF_PI,
  east: -HALF_PI
};

// Things already on the walls that wall items should not cover
export const WALL_ZONES = [
  { wall: 'north', name: 'the window', min: -2.45, max: 2.45, yMin: 2.6, yMax: 7.0 },
  { wall: 'south', name: 'the door', min: DOOR.minX - 0.1, max: DOOR.maxX + 0.1, yMin: 0, yMax: 7.1 },
  { wall: 'west', name: 'the Bentley poster', min: -1.8, max: 1.8, yMin: 3.7, yMax: 6.3 },
  { wall: 'east', name: 'the closet', min: CLOSET.minZ, max: CLOSET.maxZ, yMin: 0, yMax: 7.0 }
];

const wallLength = wall => (wall === 'north' || wall === 'south' ? ROOM_BOUNDS.width : ROOM_BOUNDS.length);

export const wallAlong = item => (item.wall === 'north' || item.wall === 'south' ? item.x : item.z);

// Snap an item flush onto a wall at the given along/height, clamped inside the wall surface
export function placeOnWall(item, wall, along, y) {
  const half = (item.width || 1.5) / 2;
  const limit = wallLength(wall) / 2 - half - 0.05;
  const a = Math.max(-limit, Math.min(limit, along));
  const h = Math.max(0.5, Math.min(ROOM_BOUNDS.height - 0.5 - (item.height || 1), y));
  const inset = (item.depth || 0.1) / 2 + 0.02;
  const pos = {
    north: { x: a, z: ROOM_BOUNDS.minZ + inset },
    south: { x: a, z: ROOM_BOUNDS.maxZ - inset },
    west: { x: ROOM_BOUNDS.minX + inset, z: a },
    east: { x: ROOM_BOUNDS.maxX - inset, z: a }
  }[wall];
  return { wall, x: Number(pos.x.toFixed(2)), z: Number(pos.z.toFixed(2)), y: Number(h.toFixed(2)), rotY: WALL_FACING[wall] };
}

const wallRect = (item, along = wallAlong(item), y = item.y || 0) => ({
  min: along - (item.width || 1.5) / 2,
  max: along + (item.width || 1.5) / 2,
  yMin: y,
  yMax: y + (item.height || 1)
});
const rectsOverlap = (a, b) => a.min < b.max - EPS && a.max > b.min + EPS && a.yMin < b.yMax - EPS && a.yMax > b.yMin + EPS;

// Wall-item conflicts: other wall items on the same wall, plus the window / door / closet
export function getWallIssues(item, allItems) {
  const r = wallRect(item);
  const conflicts = [];
  allItems.forEach(other => {
    if (other.id === item.id || other.mount !== 'wall' || other.wall !== item.wall) return;
    if (rectsOverlap(r, wallRect(other))) conflicts.push(other.name);
  });
  WALL_ZONES.forEach(z => {
    if (z.wall === item.wall && rectsOverlap(r, z)) conflicts.push(z.name);
  });
  return { restingOn: [], conflicts };
}

// Preferred spots per wall-item type; the first free one wins.
// North and west walls come first because they stay visible from the default dollhouse camera.
const WALL_SLOTS = {
  fairylights: [['west', -2.55, 6.0], ['west', 3.0, 6.0], ['north', 3.7, 6.0]],
  mirror: [['west', 3.6, 0.6], ['south', 1.4, 0.6], ['north', 3.7, 0.6]],
  default: [['north', 3.7, 4.0], ['west', 3.6, 4.2], ['north', -3.7, 4.0], ['west', -4.4, 4.4], ['east', -3.6, 4.3], ['east', 0.35, 4.2], ['south', 1.0, 4.6]]
};

// Wall spans hidden behind furniture: a lofted bed covers the whole wall it stands against
// (nothing hung there is visible), a regular bed covers the wall up to just above its top.
function furnitureWallBlocks(allItems) {
  const blocks = [];
  allItems
    .filter(i => i.type === 'bed')
    .forEach(bed => {
      const fp = getFootprint(bed);
      const lofted = bed.isLofted || (bed.y || 0) > 3;
      const yMax = lofted ? ROOM_BOUNDS.height : (bed.y || 0) + (bed.height || 2.8) + 0.3;
      if (fp.minX - ROOM_BOUNDS.minX < 0.3) blocks.push({ wall: 'west', min: fp.minZ - 0.2, max: fp.maxZ + 0.2, yMin: 0, yMax });
      if (ROOM_BOUNDS.maxX - fp.maxX < 0.3) blocks.push({ wall: 'east', min: fp.minZ - 0.2, max: fp.maxZ + 0.2, yMin: 0, yMax });
      if (fp.minZ - ROOM_BOUNDS.minZ < 0.3) blocks.push({ wall: 'north', min: fp.minX - 0.2, max: fp.maxX + 0.2, yMin: 0, yMax });
    });
  return blocks;
}

// Heights (bottom edge, ft) to try per kind of wall item: string lights hang high, art at eye level
const WALL_HEIGHTS = {
  fairylights: [6.0, 5.6, 5.2],
  mirror: [0.6],
  default: [4.2, 4.6, 3.8, 5.0]
};
// North and west stay visible from the default dollhouse camera; south/east only as a last resort
const WALL_ORDER = ['north', 'west', 'south', 'east'];

export function findWallSlot(item, allItems) {
  const blocks = furnitureWallBlocks(allItems);
  const isFree = placed =>
    getWallIssues(placed, allItems).conflicts.length === 0 &&
    !blocks.some(b => b.wall === placed.wall && rectsOverlap(wallRect(placed), b));

  // 1. Hand-picked spots first (they look best), when free and visible
  const slots = WALL_SLOTS[item.type] || WALL_SLOTS.default;
  for (const [wall, along, y] of slots) {
    if (wall === 'east' || wall === 'south') continue;
    const placed = { ...item, ...placeOnWall(item, wall, along, y) };
    if (isFree(placed)) return placed;
  }

  // 2. Scan the visible walls (centre-out) at sensible heights for any free span
  const heights = WALL_HEIGHTS[item.type] || WALL_HEIGHTS.default;
  for (const wall of WALL_ORDER) {
    const half = wallLength(wall) / 2;
    const alongs = [];
    for (let a = 0; a <= half; a += 0.5) alongs.push(a, -a);
    for (const y of heights) {
      for (const along of alongs) {
        const placed = { ...item, ...placeOnWall(item, wall, along, y) };
        if (isFree(placed)) return placed;
      }
    }
  }

  const [wall, along, y] = slots[0];
  return { ...item, ...placeOnWall(item, wall, along, y) };
}

// ------------------------------------------------------------------
// SOFT MAGNETIC SNAPPING
// Free movement everywhere, but within a small radius of a "prime" spot the item is eased toward it
// (smoothstep weight), and fully locks in the last ~0.12 ft. No grid rounding.
// ------------------------------------------------------------------
export const SLOT_BY_TYPE = {
  fridge: REALISTIC_DORM_SLOTS.applianceNook,
  microwave: { ...REALISTIC_DORM_SLOTS.applianceNook, y: 2.8 },
  plant: REALISTIC_DORM_SLOTS.plantSunlightCorner,
  cart: REALISTIC_DORM_SLOTS.utilityCartSlot,
  lamp: REALISTIC_DORM_SLOTS.deskLampSpot,
  lightbar: REALISTIC_DORM_SLOTS.deskLampSpot,
  rug: REALISTIC_DORM_SLOTS.rugCenter
};

const SNAP_RADIUS = 0.45;
const SNAP_LOCK = 0.12;
const WALL_SNAP = 0.5;
const WALL_GAP = 0.05;
const smooth = t => t * t * (3 - 2 * t);
const pull = (from, to, dist, radius, lock) => {
  if (dist <= lock) return to;
  const w = smooth(1 - (dist - lock) / (radius - lock));
  return from + (to - from) * w;
};

// Prime spots for a floor item: its layout home, its type slot, and (chairs) pulled up to a desk
export function getSnapTargets(item, allItems, layoutName = 'default') {
  const targets = [];
  const home = LAYOUT_PRESETS[layoutName]?.[item.id] || LAYOUT_PRESETS.default[item.id] || SLOT_BY_TYPE[item.type];
  if (home && Math.abs((home.y || 0) - (item.y || 0)) < 0.3) targets.push({ x: home.x, z: home.z, rotY: home.rotY ?? item.rotY });
  if (item.type === 'chair') {
    allItems
      .filter(d => d.type === 'desk')
      .forEach(desk => {
        const r = desk.rotY || 0;
        const off = (desk.depth || 2) / 2 + 0.75;
        targets.push({ x: desk.x + Math.sin(r) * off, z: desk.z + Math.cos(r) * off, rotY: r });
      });
  }
  return targets;
}

export function nearestSnapTarget(item, x, z, allItems, layoutName) {
  let best = null;
  getSnapTargets(item, allItems, layoutName).forEach(t => {
    const d = Math.hypot(t.x - x, t.z - z);
    if (!best || d < best.dist) best = { ...t, dist: d };
  });
  return best;
}

export function softSnapFloor(item, x, z, allItems, layoutName) {
  let rotY = item.rotY || 0;
  const t = nearestSnapTarget(item, x, z, allItems, layoutName);
  if (t && t.dist < SNAP_RADIUS) {
    x = pull(x, t.x, t.dist, SNAP_RADIUS, SNAP_LOCK);
    z = pull(z, t.z, t.dist, SNAP_RADIUS, SNAP_LOCK);
    if (t.dist <= SNAP_LOCK) rotY = t.rotY;
  }
  // Wall-flush: an edge close to a wall eases to sit just off it (rugs stay free)
  if (item.type !== 'rug') {
    const fp = getFootprint({ ...item, rotY }, x, z);
    const gaps = [
      [fp.minX - ROOM_BOUNDS.minX, -1, 'x'],
      [ROOM_BOUNDS.maxX - fp.maxX, 1, 'x'],
      [fp.minZ - ROOM_BOUNDS.minZ, -1, 'z'],
      [ROOM_BOUNDS.maxZ - fp.maxZ, 1, 'z']
    ];
    gaps.forEach(([gap, dir, axis]) => {
      if (gap > WALL_GAP && gap < WALL_SNAP) {
        const shift = pull(0, gap - WALL_GAP, gap - WALL_GAP, WALL_SNAP - WALL_GAP, SNAP_LOCK) * dir;
        if (axis === 'x') x += shift;
        else z += shift;
      }
    });
  }
  return { x, z, rotY };
}

// Wall items: ease to eye level (center ~5 ft) and to center over desk/bed/dresser against that wall
export function softSnapWall(item, wall, along, y, allItems) {
  const h = item.height || 1;
  const eye = 5 - h / 2;
  const dy = Math.abs(y - eye);
  if (item.type !== 'fairylights' && item.type !== 'mirror' && dy < SNAP_RADIUS) y = pull(y, eye, dy, SNAP_RADIUS, SNAP_LOCK);
  const wallPos = { north: ROOM_BOUNDS.minZ, south: ROOM_BOUNDS.maxZ, west: ROOM_BOUNDS.minX, east: ROOM_BOUNDS.maxX }[wall];
  const isNS = wall === 'north' || wall === 'south';
  let best = null;
  allItems
    .filter(f => f.mount !== 'wall' && ['desk', 'bed', 'dresser'].includes(f.type))
    .forEach(f => {
      const fp = getFootprint(f);
      const distToWall = isNS ? Math.min(Math.abs(fp.minZ - wallPos), Math.abs(fp.maxZ - wallPos)) : Math.min(Math.abs(fp.minX - wallPos), Math.abs(fp.maxX - wallPos));
      if (distToWall > 0.6) return;
      const c = isNS ? f.x : f.z;
      const d = Math.abs(c - along);
      if (!best || d < best.d) best = { c, d };
    });
  if (best && best.d < SNAP_RADIUS) along = pull(along, best.c, best.d, SNAP_RADIUS, SNAP_LOCK);
  return { along, y };
}

// ------------------------------------------------------------------
// SURFACES (tabletop placement)
// Small items (lamps, coffee makers, decor, figures, books...) can sit on top of desks, dressers,
// fridges and carts. Items resting on a surface move/rotate with it, and nothing is left floating:
// if the surface under an item goes away it settles onto whatever is below, else the floor.
// ------------------------------------------------------------------
const SURFACE_TYPES = ['desk', 'dresser', 'fridge', 'cart'];
const TABLETOP_TYPES = ['lamp', 'lightbar', 'coffee', 'microwave', 'decor', 'figure', 'books', 'laptop'];
const NEVER_TABLETOP = ['bed', 'desk', 'dresser', 'chair', 'rug', 'fridge', 'cart', 'plant', 'box', 'bedding', 'topper', 'throw'];

export const isSurface = item => item && item.mount !== 'wall' && SURFACE_TYPES.includes(item.type);

export function isTabletop(item) {
  if (!item || item.mount === 'wall') return false;
  if (item.surface === true) return true;
  if (TABLETOP_TYPES.includes(item.type)) return true;
  if (NEVER_TABLETOP.includes(item.type)) return false;
  return (item.width || 1.8) <= 1.6 && (item.depth || 1.8) <= 1.6 && (item.height || 1.8) <= 1.5;
}

// Height of a surface's top (the desk mesh's top board sits slightly above its nominal height)
export const surfaceTop = s => (s.y || 0) + (s.height || 0) + (s.type === 'desk' ? 0.08 : 0);

const containsPoint = (fp, x, z) => x >= fp.minX && x <= fp.maxX && z >= fp.minZ && z <= fp.maxZ;

// Highest surface whose footprint contains (x, z), ignoring the item itself and anything resting on it
export function surfaceUnder(item, x, z, allItems) {
  const riders = new Set(ridersOf(item, allItems).map(r => r.id));
  let best = null;
  allItems.forEach(s => {
    if (s.id === item.id || riders.has(s.id) || !isSurface(s)) return;
    if (!containsPoint(getFootprint(s), x, z)) return;
    if (!best || surfaceTop(s) > surfaceTop(best)) best = s;
  });
  return best;
}

// Items currently sitting on `surface` (center inside its footprint, bottom at its top)
export function ridersOf(surface, allItems) {
  if (!isSurface(surface)) return [];
  const fp = getFootprint(surface);
  const top = surfaceTop(surface);
  return allItems.filter(
    i => i.id !== surface.id && isTabletop(i) && Math.abs((i.y || 0) - top) <= 0.2 && containsPoint(fp, i.x, i.z)
  );
}

// Where a tabletop item lands when dragged to (x, z): on a surface (kept inside its edges) or the floor
export function placeOnSurface(item, x, z, allItems) {
  if (!isTabletop(item)) return { x, z, y: item.y || 0, surfaceId: null };
  const s = surfaceUnder(item, x, z, allItems);
  if (!s) return { x, z, y: 0, surfaceId: null };
  const sfp = getFootprint(s);
  const { halfX, halfZ } = getFootprint(item, 0, 0);
  const keepIn = (v, min, max, half) => (max - min <= half * 2 ? (min + max) / 2 : Math.max(min + half, Math.min(max - half, v)));
  return {
    x: keepIn(x, sfp.minX, sfp.maxX, halfX),
    z: keepIn(z, sfp.minZ, sfp.maxZ, halfZ),
    y: Number(surfaceTop(s).toFixed(2)),
    surfaceId: s.id
  };
}

// Move everything resting on a surface from its `before` pose to its `after` pose (keeps relative offset)
export function carryRiders(items, before, after) {
  const riders = new Set(ridersOf(before, items).map(r => r.id));
  if (!riders.size) return items;
  const dRot = (after.rotY || 0) - (before.rotY || 0);
  const cos = Math.cos(dRot);
  const sin = Math.sin(dRot);
  const dTop = surfaceTop(after) - surfaceTop(before);
  return items.map(i => {
    if (!riders.has(i.id)) return i;
    const ox = i.x - before.x;
    const oz = i.z - before.z;
    // three.js rotation about +Y: x' = x cos + z sin, z' = -x sin + z cos
    return {
      ...i,
      x: Number((after.x + ox * cos + oz * sin).toFixed(2)),
      z: Number((after.z - ox * sin + oz * cos).toFixed(2)),
      y: Number(((i.y || 0) + dTop).toFixed(2)),
      rotY: (i.rotY || 0) + dRot
    };
  });
}

// Drop any tabletop item that's floating (no surface under it at its height) onto what's below, or the floor.
// Returns the same array when nothing changes, so it's safe to run after every update.
export function settleItems(items) {
  let changed = false;
  const next = items.map(i => {
    if (!isTabletop(i)) return i;
    if ((i.y || 0) <= 0.05) {
      // A small item buried inside a surface (e.g. the fridge came back under the microwave) pops onto its top
      const s = surfaceUnder(i, i.x, i.z, items);
      if (!s || surfaceTop(s) <= 0.2) return i;
      changed = true;
      return { ...i, y: Number(surfaceTop(s).toFixed(2)) };
    }
    const supported = items.some(
      s => s.id !== i.id && isSurface(s) && Math.abs(surfaceTop(s) - i.y) <= 0.2 && containsPoint(getFootprint(s), i.x, i.z)
    );
    if (supported) return i;
    const s = surfaceUnder(i, i.x, i.z, items);
    const y = s && surfaceTop(s) < i.y ? Number(surfaceTop(s).toFixed(2)) : 0;
    changed = true;
    return { ...i, y };
  });
  return changed ? next : items;
}

// A free spot on a surface top for a new tabletop item (avoids other items already on it)
export function findSurfaceSpot(item, surface, allItems) {
  const sfp = getFootprint(surface);
  const { halfX, halfZ } = getFootprint(item, 0, 0);
  // Riders already on the surface, plus a chair tucked under a desk (its back pokes up past the edge)
  const others = [
    ...ridersOf(surface, allItems),
    ...allItems.filter(i => i.type === 'chair' && i.id !== item.id)
  ].map(r => getFootprint(r));
  const steps = 9;
  const candidates = [];
  for (let a = 0; a < steps; a++) {
    for (let b = 0; b < steps; b++) {
      const x = sfp.minX + halfX + ((sfp.maxX - sfp.minX - halfX * 2) * a) / (steps - 1);
      const z = sfp.minZ + halfZ + ((sfp.maxZ - sfp.minZ - halfZ * 2) * b) / (steps - 1);
      if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
      candidates.push({ x, z, d: Math.hypot(x - surface.x, z - surface.z) });
    }
  }
  // Desks: prefer the back corners (the laptop sits in the middle, you sit at the front).
  // Other surfaces: prefer the middle.
  const r = surface.rotY || 0;
  const backX = -Math.sin(r);
  const backZ = -Math.cos(r);
  const score = c => (surface.type === 'desk' ? (c.x - surface.x) * backX + (c.z - surface.z) * backZ + c.d * 0.5 : -c.d);
  candidates.sort((p, q) => score(q) - score(p));
  const free = candidates.find(c => !others.some(o => overlaps2D(getFootprint(item, c.x, c.z), o)));
  if (!free) return null;
  return { x: Number(free.x.toFixed(2)), z: Number(free.z.toFixed(2)), y: Number(surfaceTop(surface).toFixed(2)) };
}

// Small appliances that normally sit on the fridge (microwave, coffee maker) move onto the dresser,
// then the desk, when nothing is under them — e.g. in a Basic Room with no fridge.
export function rehomeOrphanAppliances(items) {
  let next = items;
  items.forEach(item => {
    if (!['microwave', 'coffee'].includes(item.type)) return;
    const current = next.find(i => i.id === item.id);
    if ((current.y || 0) > 0.05 && surfaceUnder(current, current.x, current.z, next)) return;
    for (const type of ['dresser', 'desk']) {
      const surface = next.find(i => i.type === type);
      const spot = surface && findSurfaceSpot(current, surface, next);
      if (spot) {
        next = next.map(i => (i.id === item.id ? { ...i, ...spot } : i));
        return;
      }
    }
  });
  return next;
}

// After a layout change, two things on the same desk/dresser can end up on the same spot
// (a preset puts one there and another rides along). Move the later one to a free spot on that surface.
export function resolveSurfaceCollisions(items) {
  let next = items;
  next.filter(isSurface).forEach(surface => {
    const riders = ridersOf(surface, next);
    riders.forEach((rider, idx) => {
      const current = next.find(i => i.id === rider.id);
      const clashes = riders.slice(0, idx).some(o => {
        const other = next.find(i => i.id === o.id);
        return other && overlaps2D(getFootprint(current), getFootprint(other));
      });
      if (!clashes) return;
      const others = next.filter(i => i.id !== current.id);
      // Another free spot on the same surface, else on any other surface (desk full -> dresser)
      const spot =
        findSurfaceSpot(current, surface, others) ||
        others.filter(s => isSurface(s) && s.id !== surface.id).map(s => findSurfaceSpot(current, s, others)).find(Boolean);
      if (spot) next = next.map(i => (i.id === current.id ? { ...i, ...spot } : i));
    });
  });
  return next;
}

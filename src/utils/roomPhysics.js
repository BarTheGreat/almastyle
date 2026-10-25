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

// Room Dimensions (Miller Hall Standard Double)
export const ROOM_BOUNDS = {
  width: 12.0, // X: -6.0 to +6.0
  length: 16.0, // Z: -8.0 to +8.0
  height: 8.5,
  minX: -6.0,
  maxX: 6.0,
  minZ: -8.0,
  maxZ: 8.0
};

// Fixed Architectural Obstacles in Miller Hall (match the geometry drawn in RoomCanvas3D)
export const FIXED_ZONES = [
  { id: 'radiator', name: 'the window radiator', minX: -2.3, maxX: 2.3, minZ: -8.0, maxZ: -6.9, height: 1.5 },
  { id: 'closets', name: 'the built-in closet', minX: 4.0, maxX: 6.0, minZ: 4.2, maxZ: 7.4, height: 7.0 },
  { id: 'door-swing', name: 'the door swing', minX: -5.0, maxX: -2.0, minZ: 5.2, maxZ: 8.0, height: 7.0 }
];

// Realistic slots for newly added products
export const REALISTIC_DORM_SLOTS = {
  // Fridge against the south wall, between the door swing and Dresser B, door facing into the room
  applianceNook: { x: -1.1, y: 0, z: 7.15, rotY: Math.PI },
  // Window corner beside the head of Bed B, clear of the radiator
  plantSunlightCorner: { x: 1.4, y: 0, z: -6.0, rotY: 0.4 },
  // East wall gap between Desk B and the closet
  utilityCartSlot: { x: 5.4, y: 0, z: 3.3, rotY: HALF_PI },
  // Back corner of Desk A's top
  deskLampSpot: { x: -5.5, y: 2.58, z: 1.9, rotY: 0 },
  // Center Floor Rug
  rugCenter: { x: 0, y: 0.015, z: -0.5, rotY: 0 }
};

// Positions per layout preset, keyed by room item id.
// Default: beds head-to-window on each side wall, desks face the side walls with chairs pulled up,
// dressers and fridge along walls, the middle of the room left open.
export const LAYOUT_PRESETS = {
  default: {
    'bed-a': { x: -4.3, y: 0, z: -4.55, rotY: 0, isLofted: false },
    'bed-b': { x: 4.3, y: 0, z: -4.55, rotY: 0, isLofted: false },
    'desk-a': { x: -4.9, y: 0, z: 0.65, rotY: HALF_PI },
    'desk-b': { x: 4.9, y: 0, z: 0.65, rotY: -HALF_PI },
    'chair-a': { x: -3.25, y: 0, z: 0.65, rotY: HALF_PI },
    'chair-b': { x: 3.25, y: 0, z: 0.65, rotY: -HALF_PI },
    'dresser-a': { x: -5.1, y: 0, z: 3.75, rotY: HALF_PI },
    'dresser-b': { x: 1.4, y: 0, z: 7.1, rotY: Math.PI },
    'item-rug': { x: 0, y: 0.01, z: -0.5, rotY: 0 },
    'item-fridge': { x: -1.1, y: 0, z: 7.15, rotY: Math.PI },
    'item-microwave': { x: -1.1, y: 2.8, z: 7.15, rotY: Math.PI },
    'item-cart': { x: 5.4, y: 0, z: 3.3, rotY: HALF_PI },
    'item-plant': { x: 1.4, y: 0, z: -6.0, rotY: 0.4 },
    'item-sunset-lamp': { x: -5.5, y: 2.58, z: 1.9, rotY: 0 }
  },
  // Lofted: beds raised, desks + chairs tucked underneath, frees the middle of the room
  lofted: {
    'bed-a': { x: -4.3, y: 4.8, z: -4.55, rotY: 0, isLofted: true },
    'bed-b': { x: 4.3, y: 4.8, z: -4.55, rotY: 0, isLofted: true },
    'desk-a': { x: -4.9, y: 0, z: -4.55, rotY: HALF_PI },
    'desk-b': { x: 4.9, y: 0, z: -4.55, rotY: -HALF_PI },
    'chair-a': { x: -3.25, y: 0, z: -4.55, rotY: HALF_PI },
    'chair-b': { x: 3.25, y: 0, z: -4.55, rotY: -HALF_PI },
    'item-sunset-lamp': { x: -5.5, y: 2.58, z: -3.3, rotY: 0 }
  },
  // Window desks: both desks side by side facing the north window, beds slide south
  'window-desks': {
    'bed-a': { x: -4.3, y: 0, z: -1.0, rotY: 0, isLofted: false },
    'bed-b': { x: 4.3, y: 0, z: -1.0, rotY: 0, isLofted: false },
    'desk-a': { x: -2.0, y: 0, z: -5.8, rotY: 0 },
    'desk-b': { x: 2.0, y: 0, z: -5.8, rotY: 0 },
    'chair-a': { x: -1.8, y: 0, z: -4.1, rotY: 0 },
    'chair-b': { x: 1.8, y: 0, z: -4.1, rotY: 0 },
    'item-plant': { x: 5.2, y: 0, z: -6.9, rotY: 0.4 },
    'item-sunset-lamp': { x: -3.3, y: 2.58, z: -6.4, rotY: 0 }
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
const isExpectedOverlap = (a, b) => {
  const types = [a.type, b.type];
  if (types.includes('rug')) return true; // furniture stands on rugs
  if (types.includes('chair') && types.includes('desk')) return true; // chairs tuck under desks
  return false;
};

// Describe how an item sits relative to everything else.
// Returns { restingOn: [names], conflicts: [names] } — conflicts are shown as warnings, never blocked.
export function getPlacementIssues(item, allItems) {
  const fp = getFootprint(item);
  const bottom = item.y || 0;
  const top = bottom + (item.height || 1.5);
  const restingOn = [];
  const conflicts = [];

  allItems.forEach(other => {
    if (other.id === item.id || isExpectedOverlap(item, other)) return;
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
    if (bottom < zone.height && overlaps2D(fp, zone)) conflicts.push(zone.name);
  });

  return { restingOn, conflicts };
}

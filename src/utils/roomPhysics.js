// roomPhysics.js - Realistic College Dorm Layout & Collision Engine for Bentley Miller Hall

// Room Dimensions (Miller Hall Standard Double)
export const ROOM_BOUNDS = {
  width: 12.0, // X: -6.0 to +6.0
  length: 16.0, // Z: -8.0 to +8.0
  height: 8.5,
  minX: -5.4,
  maxX: 5.4,
  minZ: -7.2,
  maxZ: 7.2
};

// Fixed Architectural Obstacles in Miller Hall
export const FIXED_ZONES = [
  // North Window Radiator (under north window)
  { id: 'radiator', name: 'Window Radiator', minX: -2.3, maxX: 2.3, minZ: -8.0, maxZ: -6.9, height: 1.5 },
  // East Built-in Closets
  { id: 'closets', name: 'Built-in Wardrobes', minX: 4.0, maxX: 6.0, minZ: 4.2, maxZ: 7.4, height: 7.0 },
  // South Entrance Doorway & Swing Arc (Must remain 100% clear!)
  { id: 'door-swing', name: 'Door Swing Zone', minX: -4.5, maxX: -1.5, minZ: 5.5, maxZ: 8.0, height: 7.0 }
];

// Realistic Pre-calculated Dorm Furniture Slots
export const REALISTIC_DORM_SLOTS = {
  // Bed A: Standard West Wall placement
  bedA: { x: -4.3, y: 0, z: -3.8, rotY: 0, width: 3.2, depth: 6.8 },
  // Bed B: Standard East Wall placement
  bedB: { x: 4.3, y: 0, z: -3.8, rotY: 0, width: 3.2, depth: 6.8 },
  // Desk A: Next to Bed A
  deskA: { x: -4.1, y: 0, z: 2.2, rotY: 0, width: 3.5, depth: 2.0 },
  // Desk B: Next to Bed B
  deskB: { x: 4.1, y: 0, z: 2.2, rotY: 0, width: 3.5, depth: 2.0 },
  // Appliance Nook (Floor space next to North window, left of radiator)
  applianceNook: { x: -2.8, y: 0, z: -6.8 },
  // Sunlight Corner for Plants (Northeast window corner, in front of East wall, unblocked)
  plantSunlightCorner: { x: 2.5, y: 0, z: -6.6 },
  // Rolling Cart Slot (Tucked between desk and closet)
  utilityCartSlot: { x: 2.6, y: 0, z: 4.8 },
  // Center Floor Rug
  rugCenter: { x: 0, y: 0.015, z: -0.5 }
};

// Check if an item at (x, z) overlaps with invalid areas or under-bed zones
export function validateDormPlacement(item, targetX, targetZ, allItems) {
  // 1. Clamp to room boundary
  const halfW = (item.width || 1.5) / 2;
  const halfD = (item.depth || 1.5) / 2;

  let x = Math.max(ROOM_BOUNDS.minX + halfW, Math.min(ROOM_BOUNDS.maxX - halfW, targetX));
  let z = Math.max(ROOM_BOUNDS.minZ + halfD, Math.min(ROOM_BOUNDS.maxZ - halfD, targetZ));

  // Snap to 0.5 ft (6 inches)
  x = Math.round(x * 2) / 2;
  z = Math.round(z * 2) / 2;

  // 2. Realistic Rule: Plants, Floor Lamps, and Chairs cannot be placed UNDER beds!
  const isUnderbedPermitted = item.type === 'box' || item.type === 'dresser' || item.type === 'bin';
  
  const beds = allItems.filter(i => i.type === 'bed' && !i.isLofted);
  for (const bed of beds) {
    const bedMinX = bed.x - bed.width / 2;
    const bedMaxX = bed.x + bed.width / 2;
    const bedMinZ = bed.z - bed.depth / 2;
    const bedMaxZ = bed.z + bed.depth / 2;

    const itemMinX = x - halfW;
    const itemMaxX = x + halfW;
    const itemMinZ = z - halfD;
    const itemMaxZ = z + halfD;

    // Check overlap
    const overlapsBed = itemMinX < bedMaxX && itemMaxX > bedMinX && itemMinZ < bedMaxZ && itemMaxZ > bedMinZ;

    if (overlapsBed && !isUnderbedPermitted) {
      // Reposition outside bed to nearest valid aisle
      if (bed.x < 0) {
        x = Number((bedMaxX + halfW + 0.3).toFixed(1)); // push into center aisle
      } else {
        x = Number((bedMinX - halfW - 0.3).toFixed(1));
      }
    }
  }

  // 3. Do not block the entrance door swing
  const doorZone = FIXED_ZONES.find(fz => fz.id === 'door-swing');
  if (doorZone) {
    if (x > doorZone.minX && x < doorZone.maxX && z > doorZone.minZ) {
      z = doorZone.minZ - halfD - 0.2; // Push north away from door swing
    }
  }

  return { x: Number(x.toFixed(2)), z: Number(z.toFixed(2)) };
}

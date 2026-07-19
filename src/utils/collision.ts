import { FurnitureItem, FurnitureType } from '../types';

export interface Point2D {
  x: number;
  z: number;
}

// Bounding box dimensions for each furniture type
export const FURNITURE_SIZES: Record<FurnitureType, { w: number; d: number }> = {
  sofa: { w: 2.0, d: 0.8 },
  chair: { w: 0.7, d: 0.7 },
  table: { w: 1.5, d: 0.9 },
  bed: { w: 1.6, d: 2.0 },
  desk: { w: 1.4, d: 0.7 },
  bookshelf: { w: 1.0, d: 0.4 },
  plant: { w: 0.5, d: 0.5 },
  lamp: { w: 0.4, d: 0.4 },
  custom: { w: 1.0, d: 1.0 },
};

/**
 * Calculates the four 2D corners of a furniture item top-down (X and Z coordinates),
 * rotated around the Y-axis.
 */
export function getFurnitureCorners(item: FurnitureItem): Point2D[] {
  const defaultSize = FURNITURE_SIZES[item.type];
  const halfW = (item.customWidth !== undefined ? item.customWidth : defaultSize.w) / 2;
  const halfD = (item.customDepth !== undefined ? item.customDepth : defaultSize.d) / 2;
  const cos = Math.cos(item.rotation);
  const sin = Math.sin(item.rotation);
  const cx = item.position[0];
  const cz = item.position[2];

  // Corners relative to center
  const localCorners = [
    { x: -halfW, z: -halfD },
    { x: halfW, z: -halfD },
    { x: halfW, z: halfD },
    { x: -halfW, z: halfD },
  ];

  // Apply rotation and translation
  return localCorners.map((p) => ({
    x: cx + p.x * cos - p.z * sin,
    z: cz + p.x * sin + p.z * cos,
  }));
}

/**
 * Returns perpendicular normal axes for Separating Axis Theorem (SAT).
 */
function getAxes(corners: Point2D[]): Point2D[] {
  const axes: Point2D[] = [];
  for (let i = 0; i < 4; i++) {
    const p1 = corners[i];
    const p2 = corners[(i + 1) % 4];
    // Edge vector
    const edgeX = p2.x - p1.x;
    const edgeZ = p2.z - p1.z;
    // Normal perpendicular vector (normalized)
    const len = Math.hypot(edgeX, edgeZ) || 1;
    axes.push({ x: -edgeZ / len, z: edgeX / len });
  }
  return axes;
}

/**
 * Projects corners onto a 2D axis and returns the min/max range.
 */
function projectCorners(corners: Point2D[], axis: Point2D) {
  let min = corners[0].x * axis.x + corners[0].z * axis.z;
  let max = min;
  for (let i = 1; i < 4; i++) {
    const val = corners[i].x * axis.x + corners[i].z * axis.z;
    if (val < min) min = val;
    if (val > max) max = val;
  }
  return { min, max };
}

/**
 * Checks if two Oriented Bounding Boxes (defined by 4 corners) overlap using Separating Axis Theorem.
 */
export function checkOBBOverlap(cornersA: Point2D[], cornersB: Point2D[]): boolean {
  const axes = [...getAxes(cornersA), ...getAxes(cornersB)];
  for (const axis of axes) {
    const projA = projectCorners(cornersA, axis);
    const projB = projectCorners(cornersB, axis);
    // If there is any separating gap on any axis, they do NOT overlap
    if (projA.max < projB.min || projB.max < projA.min) {
      return false;
    }
  }
  return true;
}

/**
 * Evaluates whether a target item (with a tentative new configuration) collides with any other placed furniture.
 */
export function checkCollisionWithOthers(
  targetItem: FurnitureItem,
  allFurniture: FurnitureItem[]
): boolean {
  const targetCorners = getFurnitureCorners(targetItem);

  for (const other of allFurniture) {
    if (other.id === targetItem.id) continue;
    const otherCorners = getFurnitureCorners(other);
    if (checkOBBOverlap(targetCorners, otherCorners)) {
      return true;
    }
  }
  return false;
}

/**
 * Finds the nearest non-overlapping position for a newly spawned furniture item using a spiral search.
 */
export function getSafeSpawnPosition(
  type: FurnitureType,
  allFurniture: FurnitureItem[],
  roomWidth: number,
  roomDepth: number,
  customWidth?: number,
  customDepth?: number
): [number, number, number] {
  const defaultSize = FURNITURE_SIZES[type];
  const w = customWidth !== undefined ? customWidth : defaultSize.w;
  const d = customDepth !== undefined ? customDepth : defaultSize.d;
  // Keep the bounding box fully inside room boundaries
  const limitX = Math.max(0.1, roomWidth / 2 - Math.max(w, d) / 2);
  const limitZ = Math.max(0.1, roomDepth / 2 - Math.max(w, d) / 2);

  let bestX = 0;
  let bestZ = 0;

  // Spiral search parameters
  let angle = 0;
  let radius = 0.0;
  const maxSearchSteps = 150;

  for (let step = 0; step < maxSearchSteps; step++) {
    const testX = parseFloat((Math.cos(angle) * radius).toFixed(2));
    const testZ = parseFloat((Math.sin(angle) * radius).toFixed(2));

    const clampedX = Math.max(-limitX, Math.min(limitX, testX));
    const clampedZ = Math.max(-limitZ, Math.min(limitZ, testZ));

    const testItem: FurnitureItem = {
      id: 'spawn-temp',
      name: 'Temp',
      type,
      position: [clampedX, 0, clampedZ],
      rotation: 0,
      color: '#000',
      customWidth,
      customDepth,
    };

    if (!checkCollisionWithOthers(testItem, allFurniture)) {
      return [clampedX, 0, clampedZ];
    }

    // Advance search spiral
    angle += 0.45;
    radius += 0.12;
  }

  // Fallback to a random offset if spiral was completely blocked
  return [
    parseFloat(((Math.random() - 0.5) * limitX * 0.8).toFixed(2)),
    0,
    parseFloat(((Math.random() - 0.5) * limitZ * 0.8).toFixed(2))
  ];
}

/**
 * Evaluates the proposed movement or rotation update of a furniture item,
 * and slides/clamps it safely to the maximum allowable boundary on contact.
 */
export function resolveMovementCollision(
  id: string,
  proposedUpdates: Partial<FurnitureItem>,
  allFurniture: FurnitureItem[],
  roomWidth: number,
  roomDepth: number
): Partial<FurnitureItem> {
  const item = allFurniture.find((f) => f.id === id);
  if (!item) return proposedUpdates;

  const defaultSize = FURNITURE_SIZES[item.type];
  const w = item.customWidth !== undefined ? item.customWidth : defaultSize.w;
  const d = item.customDepth !== undefined ? item.customDepth : defaultSize.d;
  const limitX = Math.max(0.1, roomWidth / 2 - w / 2);
  const limitZ = Math.max(0.1, roomDepth / 2 - d / 2);

  // Merge the proposed updates to see the final target state
  const targetItem: FurnitureItem = {
    ...item,
    ...proposedUpdates,
    // Ensure position is updated correctly as a merged array
    position: proposedUpdates.position ? [...proposedUpdates.position] : [...item.position],
  };

  // Keep inside room walls
  targetItem.position[0] = Math.max(-limitX, Math.min(limitX, targetItem.position[0]));
  targetItem.position[2] = Math.max(-limitZ, Math.min(limitZ, targetItem.position[2]));

  // If there's no collision with this merged target state, accept it fully
  if (!checkCollisionWithOthers(targetItem, allFurniture)) {
    return {
      position: targetItem.position,
      rotation: targetItem.rotation,
      color: targetItem.color,
      name: targetItem.name,
    };
  }

  // Otherwise, if collision exists, we must resolve it.
  // We'll test rotation first, then slide the position.
  let resolvedRotation = item.rotation;
  if (proposedUpdates.rotation !== undefined && proposedUpdates.rotation !== item.rotation) {
    // Check if the rotation is safe when position is unchanged
    const rotationTest: FurnitureItem = {
      ...item,
      rotation: proposedUpdates.rotation,
    };
    if (!checkCollisionWithOthers(rotationTest, allFurniture)) {
      resolvedRotation = proposedUpdates.rotation;
    }
  }

  let resolvedPosition = [...item.position] as [number, number, number];
  if (proposedUpdates.position !== undefined) {
    const proposedPos = proposedUpdates.position;
    const startPos = item.position;

    // Use binary search (interpolation) to find the absolute closest position along the movement vector that is safe
    let low = 0.0;
    let high = 1.0;
    
    // We run 8 steps of binary division for sub-millimeter precision
    for (let step = 0; step < 8; step++) {
      const mid = (low + high) / 2;
      const testX = startPos[0] + (proposedPos[0] - startPos[0]) * mid;
      const testZ = startPos[2] + (proposedPos[2] - startPos[2]) * mid;

      const testItem: FurnitureItem = {
        ...item,
        rotation: resolvedRotation,
        position: [testX, startPos[1], testZ],
      };

      if (!checkCollisionWithOthers(testItem, allFurniture)) {
        // Safe position found! Try to push closer to proposed pos
        low = mid;
        resolvedPosition = [testX, startPos[1], testZ];
      } else {
        // Collided, step back
        high = mid;
      }
    }
  }

  return {
    position: resolvedPosition,
    rotation: resolvedRotation,
    color: targetItem.color,
    name: targetItem.name,
  };
}

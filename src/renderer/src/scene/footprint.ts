import type { SceneNode, Vec2 } from '@shared/document'

/**
 * Local-space ground outline (XZ pairs, counter-clockwise, not closed).
 * Shared by the 2D schematic renderer, dimension annotations and
 * connection anchoring.
 */
export function getFootprintOutline(node: SceneNode): Vec2[] {
  if (node.type === 'polygon') return node.footprint

  const { width, depth } = node.dimensions
  if (node.shape === 'cylinder' || node.shape === 'tank') {
    const r = Math.min(width, depth) / 2
    const pts: Vec2[] = []
    const SEGMENTS = 48
    for (let i = 0; i < SEGMENTS; i++) {
      const a = (i / SEGMENTS) * Math.PI * 2
      pts.push({ x: Math.cos(a) * r, z: Math.sin(a) * r })
    }
    return pts
  }

  const hw = width / 2
  const hd = depth / 2
  return [
    { x: -hw, z: -hd },
    { x: hw, z: -hd },
    { x: hw, z: hd },
    { x: -hw, z: hd }
  ]
}

/** Half-extents of the node's local axis-aligned bounding box on the ground. */
export function getHalfExtents(node: SceneNode): { hw: number; hd: number } {
  if (node.type === 'parametric') {
    return { hw: node.dimensions.width / 2, hd: node.dimensions.depth / 2 }
  }
  let hw = 0
  let hd = 0
  for (const p of node.footprint) {
    hw = Math.max(hw, Math.abs(p.x))
    hd = Math.max(hd, Math.abs(p.z))
  }
  return { hw, hd }
}

export function getNodeHeight(node: SceneNode): number {
  return node.type === 'parametric' ? node.dimensions.height : node.height
}

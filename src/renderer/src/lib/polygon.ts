import type { Vec2 } from '@shared/document'

/**
 * Shoelace area in the shape space used for extrusion (x, -z).
 * Positive = counter-clockwise winding for THREE.Shape.
 */
export function signedArea(pts: Vec2[]): number {
  let area = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % pts.length]
    area += a.x * -b.z - b.x * -a.z
  }
  return area / 2
}

/** Area-weighted centroid; falls back to vertex average for degenerate polygons. */
export function centroid(pts: Vec2[]): Vec2 {
  const area = signedArea(pts)
  if (Math.abs(area) < 1e-9) {
    const avg = pts.reduce((acc, p) => ({ x: acc.x + p.x, z: acc.z + p.z }), { x: 0, z: 0 })
    return { x: avg.x / pts.length, z: avg.z / pts.length }
  }
  let cx = 0
  let cz = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % pts.length]
    const cross = a.x * -b.z - b.x * -a.z
    cx += (a.x + b.x) * cross
    cz += (-a.z + -b.z) * cross
  }
  cx /= 6 * area
  cz /= 6 * area
  return { x: cx, z: -cz }
}

/** Ensures the winding extrudes with outward-facing side normals. */
export function ensureCCW(pts: Vec2[]): Vec2[] {
  return signedArea(pts) < 0 ? [...pts].reverse() : pts
}

export function edgeLength(a: Vec2, b: Vec2): number {
  return Math.hypot(b.x - a.x, b.z - a.z)
}

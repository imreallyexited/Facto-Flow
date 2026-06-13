import type { SceneNode, Vec2 } from '@shared/document'
import { getHalfExtents } from './footprint'

/** Ground-plane AABB half extents of a node, accounting for its yaw. */
export function worldHalfExtents(node: SceneNode): { hw: number; hd: number } {
  const { hw, hd } = getHalfExtents(node)
  const c = Math.abs(Math.cos(node.transform.rotationY))
  const s = Math.abs(Math.sin(node.transform.rotationY))
  return { hw: hw * c + hd * s, hd: hw * s + hd * c }
}

/**
 * Walks from `center` toward `towards` and stops at the AABB perimeter —
 * the point where a connection arrow should attach.
 */
export function clipToPerimeter(
  center: Vec2,
  halfExtents: { hw: number; hd: number },
  towards: Vec2
): Vec2 {
  const dx = towards.x - center.x
  const dz = towards.z - center.z
  if (dx === 0 && dz === 0) return { ...center }
  let t = 1
  if (dx !== 0) t = Math.min(t, halfExtents.hw / Math.abs(dx))
  if (dz !== 0) t = Math.min(t, halfExtents.hd / Math.abs(dz))
  return { x: center.x + dx * t, z: center.z + dz * t }
}

export interface ArrowEndpoints {
  a: Vec2
  b: Vec2
}

/** Small clearance so arrows don't touch the machines they connect. */
const ARROW_GAP = 0.3

/** Both arrow endpoints for a connection between two nodes ('auto' anchoring). */
export function getArrowEndpoints(from: SceneNode, to: SceneNode): ArrowEndpoints {
  const ca = { x: from.transform.position.x, z: from.transform.position.z }
  const cb = { x: to.transform.position.x, z: to.transform.position.z }
  const a = clipToPerimeter(ca, worldHalfExtents(from), cb)
  const b = clipToPerimeter(cb, worldHalfExtents(to), ca)

  // Pull both ends inward along the segment so a gap is left at each machine.
  const dx = b.x - a.x
  const dz = b.z - a.z
  const len = Math.hypot(dx, dz)
  if (len < 0.0001) return { a, b }
  const gap = Math.min(ARROW_GAP, (len - 0.05) / 2)
  if (gap <= 0) return { a, b }
  const ux = dx / len
  const uz = dz / len
  return {
    a: { x: a.x + ux * gap, z: a.z + uz * gap },
    b: { x: b.x - ux * gap, z: b.z - uz * gap }
  }
}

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

/** Both arrow endpoints for a connection between two nodes ('auto' anchoring). */
export function getArrowEndpoints(from: SceneNode, to: SceneNode): ArrowEndpoints {
  const ca = { x: from.transform.position.x, z: from.transform.position.z }
  const cb = { x: to.transform.position.x, z: to.transform.position.z }
  return {
    a: clipToPerimeter(ca, worldHalfExtents(from), cb),
    b: clipToPerimeter(cb, worldHalfExtents(to), ca)
  }
}

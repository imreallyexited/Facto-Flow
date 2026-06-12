import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'

/**
 * Mutable, non-reactive view-center (where the user is currently looking on
 * the ground plane). Used to place new shapes in view without re-rendering.
 */
export const viewCenter = new THREE.Vector3()

export function ViewCenterTracker(): null {
  const get = useThree((s) => s.get)
  if (import.meta.env.DEV) {
    ;(window as unknown as Record<string, unknown>).__three = get
  }
  useFrame(({ camera, controls }) => {
    const target = (controls as { target?: THREE.Vector3 } | null)?.target
    if (target) {
      viewCenter.set(target.x, 0, target.z)
    } else {
      viewCenter.set(camera.position.x, 0, camera.position.z)
    }
  })
  return null
}

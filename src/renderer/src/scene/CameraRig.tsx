import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { MapControls, OrbitControls, OrthographicCamera, PerspectiveCamera } from '@react-three/drei'
import { useUiStore } from '../store/uiStore'

/**
 * Both cameras stay mounted so each keeps its pose across mode switches;
 * only `makeDefault` and the matching controls follow the active mode.
 */
export function CameraRig(): React.JSX.Element {
  const viewMode = useUiStore((s) => s.viewMode)
  const resetNonce = useUiStore((s) => s.cameraResetNonce)
  const perspRef = useRef<THREE.PerspectiveCamera>(null)
  const orthoRef = useRef<THREE.OrthographicCamera>(null)
  const controls = useThree((s) => s.controls) as unknown as {
    target?: THREE.Vector3
    update?: () => void
  } | null

  useEffect(() => {
    if (resetNonce === 0) return
    perspRef.current?.position.set(16, 14, 16)
    perspRef.current?.lookAt(0, 0, 0)
    const ortho = orthoRef.current
    if (ortho) {
      ortho.position.set(0, 200, 0)
      ortho.zoom = 40
      ortho.updateProjectionMatrix()
    }
    if (controls?.target) {
      controls.target.set(0, 0, 0)
      controls.update?.()
    }
  }, [resetNonce])

  const is2d = viewMode === '2d'

  return (
    <>
      <PerspectiveCamera
        ref={perspRef}
        makeDefault={!is2d}
        position={[16, 14, 16]}
        fov={50}
        near={0.1}
        far={2000}
      />
      <OrthographicCamera
        ref={orthoRef}
        makeDefault={is2d}
        position={[0, 200, 0]}
        up={[0, 0, -1]}
        zoom={40}
        near={0.1}
        far={1000}
      />
      {is2d ? (
        <MapControls
          key="controls-2d"
          makeDefault
          enableRotate={false}
          zoomToCursor
          dampingFactor={0.18}
        />
      ) : (
        <OrbitControls
          key="controls-3d"
          makeDefault
          maxPolarAngle={1.45}
          minDistance={2}
          maxDistance={300}
          dampingFactor={0.12}
          target={[0, 0, 0]}
        />
      )}
    </>
  )
}

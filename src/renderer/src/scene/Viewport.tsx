import { Canvas } from '@react-three/fiber'
import { Grid } from '@react-three/drei'
import { CameraRig } from './CameraRig'
import { useUiStore } from '../store/uiStore'

const COLORS = {
  bg3d: '#22262c',
  bg2d: '#fafafa',
  grid3dCell: '#343a42',
  grid3dSection: '#454d58',
  grid2dCell: '#dde0e5',
  grid2dSection: '#c2c7cf'
}

export function Viewport(): React.JSX.Element {
  const is2d = useUiStore((s) => s.viewMode === '2d')

  return (
    <Canvas flat={is2d} dpr={[1, 2]}>
      <color attach="background" args={[is2d ? COLORS.bg2d : COLORS.bg3d]} />
      <CameraRig />
      <ambientLight intensity={0.9} />
      <directionalLight position={[12, 24, 8]} intensity={1.6} />
      <hemisphereLight intensity={0.35} groundColor="#404550" />
      <Grid
        position={[0, -0.002, 0]}
        infiniteGrid
        cellSize={0.5}
        sectionSize={2.5}
        cellThickness={0.6}
        sectionThickness={1.1}
        cellColor={is2d ? COLORS.grid2dCell : COLORS.grid3dCell}
        sectionColor={is2d ? COLORS.grid2dSection : COLORS.grid3dSection}
        fadeDistance={is2d ? 400 : 120}
        fadeStrength={is2d ? 0 : 1}
        followCamera={false}
      />
      {/* M1 smoke-test box — replaced by store-driven nodes in M2 */}
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[4, 2, 3]} />
        <meshStandardMaterial color="#4f8ef7" />
      </mesh>
    </Canvas>
  )
}

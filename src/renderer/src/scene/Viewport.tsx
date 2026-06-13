import { Canvas } from '@react-three/fiber'
import { Grid } from '@react-three/drei'
import { CameraRig } from './CameraRig'
import { FrameInvalidator } from './FrameInvalidator'
import { ConnectDraftLayer } from './ConnectDraftLayer'
import { ConnectionsLayer } from './ConnectionArrow'
import { DimensionLayer } from './DimensionLayer'
import { NodeView } from './NodeView'
import { PolygonDraftLayer } from './PolygonDraftLayer'
import { ViewCenterTracker } from './viewCenter'
import { useUiStore } from '../store/uiStore'
import { useDocumentStore } from '../store/documentStore'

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
  const nodes = useDocumentStore((s) => s.nodes)
  const gridSize = useDocumentStore((s) => s.settings.gridSize)

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop="demand"
      onPointerMissed={(e) => {
        if (e.type === 'pointerdown' || e.type === 'click') {
          useUiStore.getState().clearSelection()
        }
      }}
    >
      <color attach="background" args={[is2d ? COLORS.bg2d : COLORS.bg3d]} />
      <CameraRig />
      <FrameInvalidator />
      <ViewCenterTracker />
      <ambientLight intensity={0.9} />
      <directionalLight position={[12, 24, 8]} intensity={1.6} />
      <hemisphereLight intensity={0.35} groundColor="#404550" />
      <Grid
        position={[0, -0.002, 0]}
        infiniteGrid
        cellSize={gridSize}
        sectionSize={gridSize * 5}
        cellThickness={0.6}
        sectionThickness={1.1}
        cellColor={is2d ? COLORS.grid2dCell : COLORS.grid3dCell}
        sectionColor={is2d ? COLORS.grid2dSection : COLORS.grid3dSection}
        fadeDistance={is2d ? 400 : 120}
        fadeStrength={is2d ? 0 : 1}
        followCamera={false}
      />
      {nodes.map((node) => (
        <NodeView key={node.id} node={node} />
      ))}
      <ConnectionsLayer />
      <PolygonDraftLayer />
      <ConnectDraftLayer />
      <DimensionLayer />
    </Canvas>
  )
}

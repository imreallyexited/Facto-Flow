import type { SceneNode, ShapeKind } from '@shared/document'
import { SHAPE_DEFS, createParametricNode, getShapeDef } from '../scene/shapeCatalog'
import { worldHalfExtents } from '../scene/connectionGeometry'
import { viewCenter } from '../scene/viewCenter'
import { useDocumentStore } from '../store/documentStore'
import { useUiStore } from '../store/uiStore'

type Half = { hw: number; hd: number }

/** True if an axis-aligned footprint at (x,z) would overlap any existing node. */
function overlapsAny(x: number, z: number, half: Half, nodes: SceneNode[], margin: number): boolean {
  return nodes.some((n) => {
    const c = n.transform.position
    const nh = worldHalfExtents(n)
    return (
      Math.abs(x - c.x) < half.hw + nh.hw + margin && Math.abs(z - c.z) < half.hd + nh.hd + margin
    )
  })
}

function placeShape(kind: ShapeKind): void {
  const doc = useDocumentStore.getState()
  const { gridSize, snapEnabled } = doc.settings
  const snap = (v: number): number => (snapEnabled ? Math.round(v / gridSize) * gridSize : v)

  const def = getShapeDef(kind)
  const half: Half = { hw: def.dimensions.width / 2, hd: def.dimensions.depth / 2 }
  const margin = gridSize
  const step = Math.max(gridSize, 0.5)
  const baseX = snap(viewCenter.x)
  const baseZ = snap(viewCenter.z)

  // Spiral outward over grid rings until a spot clear of every existing shape is found,
  // so a new shape never spawns hidden inside another one.
  let x = baseX
  let z = baseZ
  outer: for (let r = 0; r <= 80; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue
        const cx = snap(baseX + dx * step)
        const cz = snap(baseZ + dz * step)
        if (!overlapsAny(cx, cz, half, doc.nodes, margin)) {
          x = cx
          z = cz
          break outer
        }
      }
    }
  }

  const count = doc.nodes.filter((n) => n.type === 'parametric' && n.shape === kind).length
  const node = createParametricNode(kind, { x, y: 0, z }, count + 1)
  doc.addNode(node)
  useUiStore.getState().setSelection([node.id])
  useUiStore.getState().setActiveTool('select')
}

function ShapeIcon({ kind, color }: { kind: ShapeKind; color: string }): React.JSX.Element {
  switch (kind) {
    case 'cylinder':
      return <span className="shape-icon" style={{ background: color, borderRadius: '50%' }} />
    case 'tank':
      return (
        <span
          className="shape-icon"
          style={{ background: color, borderRadius: '40% 40% 20% 20%' }}
        />
      )
    case 'conveyor':
      return (
        <span className="shape-icon shape-icon-wide" style={{ background: color }} />
      )
    case 'box':
    default:
      return <span className="shape-icon" style={{ background: color }} />
  }
}

export function PalettePanel(): React.JSX.Element {
  return (
    <div className="panel palette-panel">
      <div className="panel-title">Shapes</div>
      <div className="palette-list">
        {SHAPE_DEFS.map((def) => (
          <button
            key={def.kind}
            className="palette-item"
            title={`Place a ${def.label.toLowerCase()} (${def.dimensions.width}×${def.dimensions.depth}×${def.dimensions.height} m)`}
            onClick={() => placeShape(def.kind)}
          >
            <ShapeIcon kind={def.kind} color={getShapeDef(def.kind).color} />
            <span>{def.label}</span>
          </button>
        ))}
      </div>
      <div className="panel-hint">
        Click a shape to place it at the view center. Use <b>Draw Shape</b> for custom footprints.
      </div>
    </div>
  )
}

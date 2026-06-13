import type { ShapeKind } from '@shared/document'
import { SHAPE_DEFS, createParametricNode, getShapeDef } from '../scene/shapeCatalog'
import { viewCenter } from '../scene/viewCenter'
import { useDocumentStore } from '../store/documentStore'
import { useUiStore } from '../store/uiStore'

function placeShape(kind: ShapeKind): void {
  const doc = useDocumentStore.getState()
  const { gridSize, snapEnabled } = doc.settings
  const snap = (v: number): number => (snapEnabled ? Math.round(v / gridSize) * gridSize : v)

  let x = snap(viewCenter.x)
  const z = snap(viewCenter.z)
  const occupied = new Set(
    doc.nodes.map((n) => `${n.transform.position.x}|${n.transform.position.z}`)
  )
  while (occupied.has(`${x}|${z}`)) x += gridSize * 4

  const count = doc.nodes.filter(
    (n) => n.type === 'parametric' && n.shape === kind
  ).length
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

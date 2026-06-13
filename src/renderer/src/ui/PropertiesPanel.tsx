import type { Connection, ExtrudedPolygonNode, ParametricNode, SceneNode } from '@shared/document'
import { useDocumentStore } from '../store/documentStore'
import { useUiStore } from '../store/uiStore'
import { deleteSelected, duplicateSelected } from '../store/actions'
import { ColorField, NumberField, TextField } from './fields'

const RAD2DEG = 180 / Math.PI
const DEG2RAD = Math.PI / 180

function normalizeDeg(deg: number): number {
  const d = deg % 360
  return d < 0 ? d + 360 : d
}

function NodeProperties({ node }: { node: SceneNode }): React.JSX.Element {
  const doc = useDocumentStore.getState()
  const { position, rotationY } = node.transform

  return (
    <>
      <div className="prop-section">
        <TextField
          label="Name"
          value={node.name}
          onCommit={(name) => doc.updateNode(node.id, (n) => ({ ...n, name }))}
        />
        <ColorField
          label="Color"
          value={node.color}
          onCommit={(color) => doc.updateNode(node.id, (n) => ({ ...n, color }))}
        />
      </div>

      <div className="prop-section">
        <div className="prop-section-title">Position</div>
        <NumberField
          label="X"
          value={position.x}
          suffix="m"
          onCommit={(x) => doc.moveNode(node.id, { ...position, x })}
        />
        <NumberField
          label="Z"
          value={position.z}
          suffix="m"
          onCommit={(z) => doc.moveNode(node.id, { ...position, z })}
        />
        <NumberField
          label="Rotation"
          value={normalizeDeg(rotationY * RAD2DEG)}
          suffix="°"
          step={15}
          onCommit={(deg) => doc.rotateNode(node.id, deg * DEG2RAD)}
        />
      </div>

      {node.type === 'parametric' ? (
        <ParametricDims node={node} />
      ) : (
        <PolygonDims node={node} />
      )}

      <div className="prop-section">
        <label className="prop-row prop-row-check">
          <span className="prop-label">Locked</span>
          <input
            type="checkbox"
            checked={!!node.locked}
            onChange={(e) =>
              doc.updateNode(node.id, (n) => ({ ...n, locked: e.target.checked }))
            }
          />
        </label>
      </div>

      <div className="prop-actions">
        <button className="btn" onClick={duplicateSelected} title="Ctrl+D">
          Duplicate
        </button>
        <button className="btn btn-danger" onClick={deleteSelected} title="Del">
          Delete
        </button>
      </div>
    </>
  )
}

function ParametricDims({ node }: { node: ParametricNode }): React.JSX.Element {
  const doc = useDocumentStore.getState()
  const patch = (dims: Partial<ParametricNode['dimensions']>): void =>
    doc.updateNode(node.id, (n) =>
      n.type === 'parametric' ? { ...n, dimensions: { ...n.dimensions, ...dims } } : n
    )

  return (
    <div className="prop-section">
      <div className="prop-section-title">Dimensions</div>
      <NumberField
        label="Width"
        value={node.dimensions.width}
        min={0.1}
        suffix="m"
        onCommit={(width) => patch({ width })}
      />
      <NumberField
        label="Depth"
        value={node.dimensions.depth}
        min={0.1}
        suffix="m"
        onCommit={(depth) => patch({ depth })}
      />
      <NumberField
        label="Height"
        value={node.dimensions.height}
        min={0.1}
        suffix="m"
        onCommit={(height) => patch({ height })}
      />
    </div>
  )
}

function PolygonDims({ node }: { node: ExtrudedPolygonNode }): React.JSX.Element {
  const doc = useDocumentStore.getState()
  return (
    <div className="prop-section">
      <div className="prop-section-title">Dimensions</div>
      <NumberField
        label="Height"
        value={node.height}
        min={0.1}
        suffix="m"
        onCommit={(height) =>
          doc.updateNode(node.id, (n) => (n.type === 'polygon' ? { ...n, height } : n))
        }
      />
      <div className="panel-hint">{node.footprint.length} corner points</div>
    </div>
  )
}

function ConnectionProperties({ connection }: { connection: Connection }): React.JSX.Element {
  const doc = useDocumentStore.getState()
  const fromName = useDocumentStore(
    (s) => s.nodes.find((n) => n.id === connection.from.nodeId)?.name ?? '?'
  )
  const toName = useDocumentStore(
    (s) => s.nodes.find((n) => n.id === connection.to.nodeId)?.name ?? '?'
  )

  return (
    <>
      <div className="prop-section">
        <div className="panel-hint conn-route">
          {fromName} <span className="conn-arrow">→</span> {toName}
        </div>
        <TextField
          label="Label"
          value={connection.label ?? ''}
          onCommit={(label) => doc.updateConnection(connection.id, { label })}
        />
        <TextField
          label="Info"
          value={connection.sublabel ?? ''}
          onCommit={(sublabel) => doc.updateConnection(connection.id, { sublabel })}
        />
        <ColorField
          label="Color"
          value={connection.color ?? '#475059'}
          onCommit={(color) => doc.updateConnection(connection.id, { color })}
        />
        <label className="prop-row">
          <span className="prop-label">Style</span>
          <select
            className="prop-input"
            value={connection.style ?? 'solid'}
            onChange={(e) =>
              doc.updateConnection(connection.id, {
                style: e.target.value as Connection['style']
              })
            }
          >
            <option value="solid">Solid</option>
            <option value="dashed">Dashed</option>
          </select>
        </label>
      </div>
      <div className="prop-actions">
        <button
          className="btn"
          title="Swap flow direction"
          onClick={() =>
            doc.updateConnection(connection.id, { from: connection.to, to: connection.from })
          }
        >
          ⇄ Reverse
        </button>
        <button className="btn btn-danger" onClick={deleteSelected} title="Del">
          Delete
        </button>
      </div>
    </>
  )
}

export function PropertiesPanel(): React.JSX.Element {
  const selectedIds = useUiStore((s) => s.selectedIds)
  const node = useDocumentStore((s) =>
    selectedIds.length === 1 ? s.nodes.find((n) => n.id === selectedIds[0]) : undefined
  )
  const connection = useDocumentStore((s) =>
    selectedIds.length === 1 && !node
      ? s.connections.find((c) => c.id === selectedIds[0])
      : undefined
  )

  return (
    <div className="panel properties-panel">
      <div className="panel-title">Properties</div>
      {node ? (
        <NodeProperties key={node.id} node={node} />
      ) : connection ? (
        <ConnectionProperties key={connection.id} connection={connection} />
      ) : selectedIds.length > 1 ? (
        <div className="panel-hint">{selectedIds.length} objects selected</div>
      ) : (
        <div className="panel-hint">Select an object to edit its properties</div>
      )}
    </div>
  )
}

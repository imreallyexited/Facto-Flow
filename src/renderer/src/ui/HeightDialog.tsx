import { useEffect, useRef, useState } from 'react'
import { nanoid } from 'nanoid'
import type { ExtrudedPolygonNode } from '@shared/document'
import { centroid, ensureCCW } from '../lib/polygon'
import { useDocumentStore } from '../store/documentStore'
import { useUiStore } from '../store/uiStore'

const DEFAULT_HEIGHT = 3
const POLYGON_COLOR = '#64748b'

/** Shown after a footprint is closed; commits the extruded node on confirm. */
export function HeightDialog(): React.JSX.Element | null {
  const pending = useUiStore((s) => s.pendingPolygon)
  const [text, setText] = useState(String(DEFAULT_HEIGHT))
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (pending) {
      setText(String(DEFAULT_HEIGHT))
      // Focus after the dialog mounts.
      requestAnimationFrame(() => inputRef.current?.select())
    }
  }, [pending])

  if (!pending) return null

  const cancel = (): void => {
    useUiStore.getState().setPendingPolygon(null)
    useUiStore.getState().setActiveTool('select')
  }

  const confirm = (): void => {
    const height = parseFloat(text.replace(',', '.'))
    if (Number.isNaN(height) || height <= 0) {
      inputRef.current?.select()
      return
    }
    const doc = useDocumentStore.getState()
    const ui = useUiStore.getState()
    const ccw = ensureCCW(pending)
    const center = centroid(ccw)
    const footprint = ccw.map((p) => ({ x: p.x - center.x, z: p.z - center.z }))
    const count = doc.nodes.filter((n) => n.type === 'polygon').length
    const node: ExtrudedPolygonNode = {
      id: nanoid(),
      type: 'polygon',
      name: `Shape ${count + 1}`,
      color: POLYGON_COLOR,
      transform: { position: { x: center.x, y: 0, z: center.z }, rotationY: 0 },
      footprint,
      height
    }
    doc.addNode(node)
    ui.setPendingPolygon(null)
    ui.setActiveTool('select')
    ui.setSelection([node.id])
  }

  return (
    <div className="dialog-backdrop">
      <div className="dialog">
        <div className="dialog-title">Shape height</div>
        <label className="prop-row">
          <span className="prop-label">Height</span>
          <span className="prop-input-wrap">
            <input
              ref={inputRef}
              type="number"
              className="prop-input"
              value={text}
              min={0.1}
              step={0.5}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') confirm()
                if (e.key === 'Escape') cancel()
              }}
            />
            <span className="prop-suffix">m</span>
          </span>
        </label>
        <div className="dialog-actions">
          <button className="btn" onClick={cancel}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={confirm}>
            Create
          </button>
        </div>
      </div>
    </div>
  )
}

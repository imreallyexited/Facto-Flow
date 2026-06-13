import { useState } from 'react'
import { Line } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import type { Vec2 } from '@shared/document'
import { useUiStore } from '../store/uiStore'
import { useDocumentStore } from '../store/documentStore'

const DRAFT_COLOR = '#2f6fe0'
const CLOSE_THRESHOLD = 0.35 // meters
const LINE_Y = 0.02

function snapPoint(x: number, z: number, altKey: boolean): Vec2 {
  const { gridSize, snapEnabled } = useDocumentStore.getState().settings
  if (!snapEnabled || altKey) return { x, z }
  return {
    x: Math.round(x / gridSize) * gridSize,
    z: Math.round(z / gridSize) * gridSize
  }
}

/** Click-to-place polygon footprint drawing, active while the draw tool is on. */
export function PolygonDraftLayer(): React.JSX.Element | null {
  const active = useUiStore((s) => s.activeTool === 'draw-polygon')
  const draft = useUiStore((s) => s.draftPolygon)
  const [cursor, setCursor] = useState<Vec2 | null>(null)

  if (!active) return null

  const nearStart =
    draft && draft.length >= 3 && cursor
      ? Math.hypot(cursor.x - draft[0].x, cursor.z - draft[0].z) < CLOSE_THRESHOLD
      : false

  const onPointerDown = (e: ThreeEvent<PointerEvent>): void => {
    if (e.button !== 0) return
    e.stopPropagation()
    const ui = useUiStore.getState()
    const raw = snapPoint(e.point.x, e.point.z, e.nativeEvent.altKey)
    const pts = ui.draftPolygon ?? []
    if (
      pts.length >= 3 &&
      Math.hypot(e.point.x - pts[0].x, e.point.z - pts[0].z) < CLOSE_THRESHOLD
    ) {
      ui.closeDraftPolygon()
      setCursor(null)
      return
    }
    // Ignore duplicate clicks on the same spot.
    const last = pts[pts.length - 1]
    if (last && last.x === raw.x && last.z === raw.z) return
    ui.pushDraftVertex(raw)
  }

  const onPointerMove = (e: ThreeEvent<PointerEvent>): void => {
    setCursor(snapPoint(e.point.x, e.point.z, e.nativeEvent.altKey))
  }

  const linePoints: [number, number, number][] = (draft ?? []).map((p) => [p.x, LINE_Y, p.z])
  const rubber =
    cursor && draft && draft.length > 0
      ? ([
          [draft[draft.length - 1].x, LINE_Y, draft[draft.length - 1].z],
          nearStart
            ? [draft[0].x, LINE_Y, draft[0].z]
            : [cursor.x, LINE_Y, cursor.z]
        ] as [number, number, number][])
      : null

  return (
    <group>
      {/* Invisible ground catcher for the draw tool */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.001, 0]}
        visible={false}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
      >
        <planeGeometry args={[4000, 4000]} />
      </mesh>

      {linePoints.length >= 2 && (
        <Line points={linePoints} color={DRAFT_COLOR} lineWidth={2} />
      )}
      {rubber && (
        <Line points={rubber} color={DRAFT_COLOR} lineWidth={1.5} dashed dashSize={0.25} gapSize={0.15} />
      )}

      {(draft ?? []).map((p, i) => (
        <mesh key={i} position={[p.x, LINE_Y, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[i === 0 && nearStart ? 0.22 : 0.12, 24]} />
          <meshBasicMaterial color={i === 0 && nearStart ? '#1db954' : DRAFT_COLOR} />
        </mesh>
      ))}
      {cursor && (!draft || draft.length === 0) && (
        <mesh position={[cursor.x, LINE_Y, cursor.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.1, 24]} />
          <meshBasicMaterial color={DRAFT_COLOR} transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  )
}

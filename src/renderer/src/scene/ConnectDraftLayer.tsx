import { useState } from 'react'
import { Line } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import type { Vec2 } from '@shared/document'
import { useDocumentStore } from '../store/documentStore'
import { useUiStore } from '../store/uiStore'

const DRAFT_COLOR = '#2f6fe0'
const LINE_Y = 0.04

/** Ghost arrow that follows the cursor while the connect tool waits for a target. */
export function ConnectDraftLayer(): React.JSX.Element | null {
  const fromId = useUiStore((s) => (s.activeTool === 'connect' ? s.connectFromId : null))
  const fromNode = useDocumentStore((s) =>
    fromId ? s.nodes.find((n) => n.id === fromId) : undefined
  )
  const [cursor, setCursor] = useState<Vec2 | null>(null)

  if (!fromNode) return null

  const onPointerMove = (e: ThreeEvent<PointerEvent>): void => {
    setCursor({ x: e.point.x, z: e.point.z })
  }

  const p = fromNode.transform.position

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.002, 0]}
        visible={false}
        onPointerMove={onPointerMove}
      >
        <planeGeometry args={[4000, 4000]} />
      </mesh>
      {cursor && (
        <Line
          points={[
            [p.x, LINE_Y, p.z],
            [cursor.x, LINE_Y, cursor.z]
          ]}
          color={DRAFT_COLOR}
          lineWidth={2}
          dashed
          dashSize={0.3}
          gapSize={0.18}
        />
      )}
    </group>
  )
}

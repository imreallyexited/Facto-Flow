import { useState } from 'react'
import { useCursor } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import type { SceneNode } from '@shared/document'
import { useUiStore } from '../store/uiStore'
import { ParametricMesh } from './ParametricMesh'
import { PolygonMesh } from './PolygonMesh'

interface Props {
  node: SceneNode
}

export function NodeView({ node }: Props): React.JSX.Element {
  const selected = useUiStore((s) => s.selectedIds.includes(node.id))
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)

  const { position, rotationY } = node.transform

  const onPointerDown = (e: ThreeEvent<PointerEvent>): void => {
    const ui = useUiStore.getState()
    if (ui.activeTool !== 'select') return
    e.stopPropagation()
    ui.setSelection([node.id])
  }

  return (
    <group
      position={[position.x, position.y, position.z]}
      rotation={[0, rotationY, 0]}
      onPointerDown={onPointerDown}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
    >
      {node.type === 'parametric' ? (
        <ParametricMesh node={node} selected={selected} />
      ) : (
        <PolygonMesh node={node} selected={selected} />
      )}
    </group>
  )
}

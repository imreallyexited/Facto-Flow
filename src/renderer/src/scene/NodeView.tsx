import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { useCursor } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import { nanoid } from 'nanoid'
import type { Connection, SceneNode } from '@shared/document'
import { useUiStore } from '../store/uiStore'
import { useDocumentStore, pauseHistory, resumeHistory } from '../store/documentStore'
import { ParametricMesh } from './ParametricMesh'
import { PolygonMesh } from './PolygonMesh'
import { FlatNode2D } from './FlatNode2D'

interface Props {
  node: SceneNode
}

const GROUND = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const raycaster = new THREE.Raycaster()
const ndc = new THREE.Vector2()
const hit = new THREE.Vector3()

export function NodeView({ node }: Props): React.JSX.Element {
  const selected = useUiStore(
    (s) => s.selectedIds.includes(node.id) || s.connectFromId === node.id
  )
  const is2d = useUiStore((s) => s.viewMode === '2d')
  const [hovered, setHovered] = useState(false)
  useCursor(hovered && useUiStore.getState().activeTool === 'select')
  const get = useThree((s) => s.get)
  const gl = useThree((s) => s.gl)
  const cleanupRef = useRef<(() => void) | null>(null)

  // Safety: never leave a drag dangling if the node unmounts mid-drag.
  useEffect(() => () => cleanupRef.current?.(), [])

  const { position, rotationY } = node.transform

  const groundHit = (clientX: number, clientY: number): THREE.Vector3 | null => {
    const rect = gl.domElement.getBoundingClientRect()
    ndc.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -(((clientY - rect.top) / rect.height) * 2 - 1)
    )
    raycaster.setFromCamera(ndc, get().camera)
    return raycaster.ray.intersectPlane(GROUND, hit) ? hit : null
  }

  const onPointerDown = (e: ThreeEvent<PointerEvent>): void => {
    const ui = useUiStore.getState()
    if (import.meta.env.DEV) {
      console.log('[NodeView] pointerdown', node.name, 'tool=', ui.activeTool, 'button=', e.button)
    }
    if (e.button !== 0) return

    if (ui.activeTool === 'connect') {
      e.stopPropagation()
      if (!ui.connectFromId) {
        ui.setConnectFromId(node.id)
      } else if (ui.connectFromId !== node.id) {
        const connection: Connection = {
          id: nanoid(),
          from: { nodeId: ui.connectFromId, side: 'auto' },
          to: { nodeId: node.id, side: 'auto' }
        }
        useDocumentStore.getState().addConnection(connection)
        ui.setConnectFromId(null)
        ui.setActiveTool('select')
        ui.setSelection([connection.id])
      }
      return
    }

    if (ui.activeTool !== 'select') return
    e.stopPropagation()
    ui.setSelection([node.id])
    if (node.locked) return

    const start = groundHit(e.nativeEvent.clientX, e.nativeEvent.clientY)
    if (!start) return
    const startPos = node.transform.position
    const grabOffsetX = start.x - startPos.x
    const grabOffsetZ = start.z - startPos.z
    const pointerId = e.pointerId
    let moved = false

    const controls = get().controls as unknown as { enabled: boolean } | null
    if (controls) controls.enabled = false

    const onMove = (ev: PointerEvent): void => {
      if (ev.pointerId !== pointerId) return
      const p = groundHit(ev.clientX, ev.clientY)
      if (!p) return
      const doc = useDocumentStore.getState()
      const { gridSize, snapEnabled } = doc.settings
      const useSnap = snapEnabled && !ev.altKey
      let x = p.x - grabOffsetX
      let z = p.z - grabOffsetZ
      if (useSnap) {
        x = Math.round(x / gridSize) * gridSize
        z = Math.round(z / gridSize) * gridSize
      }
      const current = doc.nodes.find((n) => n.id === node.id)
      if (!current) return
      const pos = current.transform.position
      if (x === pos.x && z === pos.z) return
      if (!moved) {
        moved = true
        // First move is recorded (captures the pre-drag state); the rest of
        // the drag is paused so the whole gesture is one undo step.
        doc.moveNode(node.id, { x, y: pos.y, z })
        pauseHistory()
      } else {
        doc.moveNode(node.id, { x, y: pos.y, z })
      }
    }

    const cleanup = (): void => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      if (moved) resumeHistory()
      if (controls) controls.enabled = true
      cleanupRef.current = null
    }

    const onUp = (ev: PointerEvent): void => {
      if (ev.pointerId !== pointerId) return
      cleanup()
    }

    cleanupRef.current = cleanup
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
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
      {is2d ? (
        <FlatNode2D node={node} selected={selected} />
      ) : node.type === 'parametric' ? (
        <ParametricMesh node={node} selected={selected} />
      ) : (
        <PolygonMesh node={node} selected={selected} />
      )}
    </group>
  )
}

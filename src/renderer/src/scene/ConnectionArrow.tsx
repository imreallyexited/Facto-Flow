import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Billboard, Line, Text } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import type { Connection, SceneNode } from '@shared/document'
import interWoff from '@fontsource/inter/files/inter-latin-400-normal.woff?url'
import { useDocumentStore } from '../store/documentStore'
import { useUiStore } from '../store/uiStore'
import { getArrowEndpoints } from './connectionGeometry'
import { getNodeHeight } from './footprint'

const COLOR_2D = '#475059'
const COLOR_3D = '#8f9aa8'
const SELECT_COLOR = '#2f6fe0'
const LINE_Y = 0.03
const HEAD_LEN = 0.42
const HEAD_HALF = 0.17
const CONE_LEN = 0.5

interface Props {
  connection: Connection
}

export function ConnectionArrow({ connection }: Props): React.JSX.Element | null {
  const from = useDocumentStore((s) => s.nodes.find((n) => n.id === connection.from.nodeId))
  const to = useDocumentStore((s) => s.nodes.find((n) => n.id === connection.to.nodeId))
  const selected = useUiStore((s) => s.selectedIds.includes(connection.id))
  const is2d = useUiStore((s) => s.viewMode === '2d')

  if (!from || !to) return null

  const props: ArrowProps = { connection, fromNode: from, toNode: to, selected }
  return is2d ? <Arrow2D {...props} /> : <Arrow3D {...props} />
}

interface ArrowProps {
  connection: Connection
  fromNode: SceneNode
  toNode: SceneNode
  selected: boolean
}

function useSelectHandler(connectionId: string): (e: ThreeEvent<PointerEvent>) => void {
  return (e) => {
    const ui = useUiStore.getState()
    if (ui.activeTool !== 'select' || e.button !== 0) return
    e.stopPropagation()
    ui.setSelection([connectionId])
  }
}

function ArrowLabel({
  connection,
  position,
  billboard,
  color,
  outline
}: {
  connection: Connection
  position: [number, number, number]
  billboard: boolean
  color: string
  outline: string
}): React.JSX.Element | null {
  if (!connection.label && !connection.sublabel) return null
  const textBlock = (
    <>
      {connection.label && (
        <Text
          rotation={billboard ? undefined : [-Math.PI / 2, 0, 0]}
          position={billboard ? [0, 0.05, 0] : [0, 0, -0.05]}
          fontSize={0.34}
          color={color}
          anchorX="center"
          anchorY="bottom"
          font={interWoff}
          outlineWidth={0.045}
          outlineColor={outline}
        >
          {connection.label}
        </Text>
      )}
      {connection.sublabel && (
        <Text
          rotation={billboard ? undefined : [-Math.PI / 2, 0, 0]}
          position={billboard ? [0, -0.05, 0] : [0, 0, 0.05]}
          fontSize={0.26}
          color={color}
          anchorX="center"
          anchorY="top"
          font={interWoff}
          outlineWidth={0.04}
          outlineColor={outline}
        >
          {connection.sublabel}
        </Text>
      )}
    </>
  )
  return (
    <group position={position}>
      {billboard ? <Billboard>{textBlock}</Billboard> : textBlock}
    </group>
  )
}

function Arrow2D({ connection, fromNode, toNode, selected }: ArrowProps): React.JSX.Element | null {
  const onPointerDown = useSelectHandler(connection.id)

  const headGeometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-HEAD_LEN, 0, HEAD_HALF),
      new THREE.Vector3(-HEAD_LEN, 0, -HEAD_HALF)
    ])
    g.setIndex([0, 1, 2])
    g.computeVertexNormals()
    return g
  }, [])
  useEffect(() => () => headGeometry.dispose(), [headGeometry])

  const { a, b } = getArrowEndpoints(fromNode, toNode)
  const dx = b.x - a.x
  const dz = b.z - a.z
  const len = Math.hypot(dx, dz)
  if (len < 0.05) return null

  const dir = { x: dx / len, z: dz / len }
  const n = { x: dir.z, z: -dir.x }
  const color = selected ? SELECT_COLOR : (connection.color ?? COLOR_2D)
  const shaftEnd = { x: b.x - dir.x * HEAD_LEN * 0.8, z: b.z - dir.z * HEAD_LEN * 0.8 }
  const mid = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
  const headAngle = Math.atan2(-dz, dx)

  return (
    <group>
      <Line
        points={[
          [a.x, LINE_Y, a.z],
          [shaftEnd.x, LINE_Y, shaftEnd.z]
        ]}
        color={color}
        lineWidth={selected ? 3 : 2}
        dashed={connection.style === 'dashed'}
        dashSize={0.3}
        gapSize={0.18}
      />
      {/* generous invisible hit area */}
      <Line
        points={[
          [a.x, LINE_Y, a.z],
          [b.x, LINE_Y, b.z]
        ]}
        lineWidth={14}
        transparent
        opacity={0}
        onPointerDown={onPointerDown}
      />
      <mesh
        geometry={headGeometry}
        position={[b.x, LINE_Y, b.z]}
        rotation={[0, headAngle, 0]}
        onPointerDown={onPointerDown}
      >
        <meshBasicMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      <ArrowLabel
        connection={connection}
        position={[mid.x + n.x * 0.2, LINE_Y, mid.z + n.z * 0.2]}
        billboard={false}
        color={selected ? SELECT_COLOR : '#333a44'}
        outline="#ffffff"
      />
    </group>
  )
}

function Arrow3D({ connection, fromNode, toNode, selected }: ArrowProps): React.JSX.Element {
  const onPointerDown = useSelectHandler(connection.id)
  const { a, b } = getArrowEndpoints(fromNode, toNode)
  const ha = getNodeHeight(fromNode)
  const hb = getNodeHeight(toNode)
  const color = selected ? SELECT_COLOR : (connection.color ?? COLOR_3D)

  const { tube, conePos, coneQuat, mid } = useMemo(() => {
    // Straight segment between the two machines (no arc), ending in an arrowhead.
    const start = new THREE.Vector3(a.x, ha * 0.6, a.z)
    const end = new THREE.Vector3(b.x, hb * 0.6, b.z)
    const tangent = end.clone().sub(start).normalize()
    // Shaft stops where the arrowhead begins so it doesn't poke through the cone.
    const shaftEnd = end.clone().sub(tangent.clone().multiplyScalar(CONE_LEN))
    const curve = new THREE.LineCurve3(start, shaftEnd)
    const tube = new THREE.TubeGeometry(curve, 1, 0.05, 8, false)
    const coneQuat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      tangent
    )
    // Cone centre so its tip lands exactly on the (gapped) endpoint.
    const conePos = end.clone().sub(tangent.clone().multiplyScalar(CONE_LEN / 2))
    const mid = start.clone().add(end).multiplyScalar(0.5)
    return { tube, conePos, coneQuat, mid }
  }, [a.x, a.z, b.x, b.z, ha, hb])

  useEffect(() => () => tube.dispose(), [tube])

  return (
    <group>
      <mesh geometry={tube} onPointerDown={onPointerDown}>
        <meshStandardMaterial
          color={color}
          emissive={selected ? SELECT_COLOR : '#000000'}
          emissiveIntensity={selected ? 0.35 : 0}
          roughness={0.5}
        />
      </mesh>
      <mesh position={conePos} quaternion={coneQuat} onPointerDown={onPointerDown}>
        <coneGeometry args={[0.18, CONE_LEN, 18]} />
        <meshStandardMaterial
          color={color}
          emissive={selected ? SELECT_COLOR : '#000000'}
          emissiveIntensity={selected ? 0.35 : 0}
          roughness={0.5}
        />
      </mesh>
      <ArrowLabel
        connection={connection}
        position={[mid.x, mid.y + 0.35, mid.z]}
        billboard
        color={selected ? '#9cc0ff' : '#e8ecf1'}
        outline="#22262c"
      />
    </group>
  )
}

export function ConnectionsLayer(): React.JSX.Element {
  const connections = useDocumentStore((s) => s.connections)
  return (
    <>
      {connections.map((c) => (
        <ConnectionArrow key={c.id} connection={c} />
      ))}
    </>
  )
}

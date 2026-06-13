import { Suspense } from 'react'
import { Line, Text } from '@react-three/drei'
import type { SceneNode, Vec2 } from '@shared/document'
import interWoff from '@fontsource/inter/files/inter-latin-400-normal.woff?url'
import { useDocumentStore } from '../store/documentStore'
import { useUiStore } from '../store/uiStore'

const DIM_COLOR = '#475059'
const LINE_Y = 0.016
const OFFSET = 0.5 // dimension line distance from the edge
const LABEL_OFFSET = 0.3 // label distance above the dimension line
const ARROW = 0.18
const FONT_SIZE = 0.32

interface EdgeProps {
  a: Vec2
  b: Vec2
  /** Label override, e.g. a diameter symbol. */
  label?: string
}

/** One CAD-style dimension: extension ticks, line, arrowheads, length label. */
function EdgeDimension({ a, b, label }: EdgeProps): React.JSX.Element | null {
  const dx = b.x - a.x
  const dz = b.z - a.z
  const len = Math.hypot(dx, dz)
  if (len < 0.05) return null
  const dir = { x: dx / len, z: dz / len }

  // Outward = away from the local origin (footprints are recentered on their centroid).
  let n = { x: dir.z, z: -dir.x }
  const mid = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }
  if (n.x * mid.x + n.z * mid.z < 0) n = { x: -n.x, z: -n.z }

  const dimA = { x: a.x + n.x * OFFSET, z: a.z + n.z * OFFSET }
  const dimB = { x: b.x + n.x * OFFSET, z: b.z + n.z * OFFSET }

  // Keep the label readable: flip when the edge points "backwards".
  let angle = Math.atan2(-dz, dx)
  if (angle <= -Math.PI / 2 || angle > Math.PI / 2) angle += Math.PI

  const labelPos = {
    x: mid.x + n.x * (OFFSET + LABEL_OFFSET),
    z: mid.z + n.z * (OFFSET + LABEL_OFFSET)
  }

  const arrowAt = (p: Vec2, towards: { x: number; z: number }): [number, number, number][][] => {
    const left = {
      x: towards.x * ARROW + n.x * ARROW * 0.45,
      z: towards.z * ARROW + n.z * ARROW * 0.45
    }
    const right = {
      x: towards.x * ARROW - n.x * ARROW * 0.45,
      z: towards.z * ARROW - n.z * ARROW * 0.45
    }
    return [
      [
        [p.x, LINE_Y, p.z],
        [p.x + left.x, LINE_Y, p.z + left.z]
      ],
      [
        [p.x, LINE_Y, p.z],
        [p.x + right.x, LINE_Y, p.z + right.z]
      ]
    ]
  }

  const ext = OFFSET + 0.12
  const segments: [number, number, number][][] = [
    // extension ticks
    [
      [a.x, LINE_Y, a.z],
      [a.x + n.x * ext, LINE_Y, a.z + n.z * ext]
    ],
    [
      [b.x, LINE_Y, b.z],
      [b.x + n.x * ext, LINE_Y, b.z + n.z * ext]
    ],
    // main dimension line
    [
      [dimA.x, LINE_Y, dimA.z],
      [dimB.x, LINE_Y, dimB.z]
    ],
    ...arrowAt(dimA, dir),
    ...arrowAt(dimB, { x: -dir.x, z: -dir.z })
  ]

  return (
    <group>
      {segments.map((pts, i) => (
        <Line key={i} points={pts} color={DIM_COLOR} lineWidth={1} />
      ))}
      <group position={[labelPos.x, LINE_Y, labelPos.z]} rotation={[0, angle, 0]}>
        <Text
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={FONT_SIZE}
          color={DIM_COLOR}
          anchorX="center"
          anchorY="middle"
          font={interWoff}
        >
          {label ?? `${len.toFixed(2)} m`}
        </Text>
      </group>
    </group>
  )
}

function NodeDimensions({ node }: { node: SceneNode }): React.JSX.Element {
  const { position, rotationY } = node.transform

  let edges: EdgeProps[]
  if (node.type === 'parametric') {
    const hw = node.dimensions.width / 2
    const hd = node.dimensions.depth / 2
    const round = node.shape === 'cylinder' || node.shape === 'tank'
    if (round) {
      const d = Math.min(node.dimensions.width, node.dimensions.depth)
      const r = d / 2
      edges = [
        { a: { x: -r, z: -r }, b: { x: r, z: -r }, label: `⌀ ${d.toFixed(2)} m` }
      ]
    } else {
      edges = [
        { a: { x: -hw, z: -hd }, b: { x: hw, z: -hd } }, // width
        { a: { x: -hw, z: hd }, b: { x: -hw, z: -hd } } // depth
      ]
    }
  } else {
    edges = node.footprint.map((p, i) => ({
      a: p,
      b: node.footprint[(i + 1) % node.footprint.length]
    }))
  }

  return (
    <group position={[position.x, 0, position.z]} rotation={[0, rotationY, 0]}>
      {edges.map((e, i) => (
        <EdgeDimension key={i} {...e} />
      ))}
    </group>
  )
}

/** Schematic dimension annotations, 2D mode only. */
export function DimensionLayer(): React.JSX.Element | null {
  const is2d = useUiStore((s) => s.viewMode === '2d')
  const show = useDocumentStore((s) => s.settings.showDimensions)
  const selectedIds = useUiStore((s) => s.selectedIds)
  const nodes = useDocumentStore((s) => s.nodes)

  if (!is2d || show === 'never') return null
  const targets =
    show === 'always' ? nodes : nodes.filter((n) => selectedIds.includes(n.id))
  if (targets.length === 0) return null

  return (
    <Suspense fallback={null}>
      {targets.map((node) => (
        <NodeDimensions key={node.id} node={node} />
      ))}
    </Suspense>
  )
}

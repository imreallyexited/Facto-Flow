import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Line } from '@react-three/drei'
import type { SceneNode } from '@shared/document'
import { lighten, darken } from '../lib/color'
import { getFootprintOutline } from './footprint'

interface Props {
  node: SceneNode
  selected: boolean
}

const SELECT_COLOR = '#2f6fe0'
const FILL_Y = 0.005
const LINE_Y = 0.012

/** Schematic top-down representation: light fill + crisp outline. */
export function FlatNode2D({ node, selected }: Props): React.JSX.Element {
  const outline = useMemo(() => getFootprintOutline(node), [node])

  const fillGeometry = useMemo(() => {
    const shape = new THREE.Shape()
    outline.forEach((p, i) => {
      if (i === 0) shape.moveTo(p.x, -p.z)
      else shape.lineTo(p.x, -p.z)
    })
    shape.closePath()
    const geo = new THREE.ShapeGeometry(shape)
    geo.rotateX(-Math.PI / 2)
    return geo
  }, [outline])

  useEffect(() => () => fillGeometry.dispose(), [fillGeometry])

  const linePoints = useMemo(() => {
    const pts = outline.map((p) => [p.x, LINE_Y, p.z] as [number, number, number])
    pts.push([outline[0].x, LINE_Y, outline[0].z])
    return pts
  }, [outline])

  const fillColor = selected ? lighten(node.color, 0.68) : lighten(node.color, 0.82)
  const lineColor = selected ? SELECT_COLOR : darken(node.color, 0.45)
  const isRound = node.type === 'parametric' && (node.shape === 'cylinder' || node.shape === 'tank')
  const isConveyor = node.type === 'parametric' && node.shape === 'conveyor'

  return (
    <group>
      <mesh geometry={fillGeometry} position={[0, FILL_Y, 0]}>
        <meshBasicMaterial color={fillColor} />
      </mesh>
      <Line points={linePoints} color={lineColor} lineWidth={selected ? 2.5 : 1.5} />

      {/* Technical-symbol details */}
      {isRound && node.type === 'parametric' && (
        <CenterCross radius={Math.min(node.dimensions.width, node.dimensions.depth) / 2} color={lineColor} />
      )}
      {isConveyor && node.type === 'parametric' && (
        <ConveyorRails
          width={node.dimensions.width}
          depth={node.dimensions.depth}
          color={lineColor}
        />
      )}
    </group>
  )
}

function CenterCross({ radius, color }: { radius: number; color: string }): React.JSX.Element {
  const s = radius * 0.35
  return (
    <group>
      <Line
        points={[
          [-s, LINE_Y, 0],
          [s, LINE_Y, 0]
        ]}
        color={color}
        lineWidth={1}
      />
      <Line
        points={[
          [0, LINE_Y, -s],
          [0, LINE_Y, s]
        ]}
        color={color}
        lineWidth={1}
      />
    </group>
  )
}

function ConveyorRails({
  width,
  depth,
  color
}: {
  width: number
  depth: number
  color: string
}): React.JSX.Element {
  const hw = width / 2
  const rail = depth * 0.32
  const chevrons: React.JSX.Element[] = []
  const step = Math.max(0.6, width / 8)
  const size = Math.min(0.18, depth * 0.18)
  for (let x = -hw + step; x < hw - step * 0.4; x += step) {
    chevrons.push(
      <Line
        key={x}
        points={[
          [x - size, LINE_Y, -size],
          [x + size * 0.6, LINE_Y, 0],
          [x - size, LINE_Y, size]
        ]}
        color={color}
        lineWidth={1}
      />
    )
  }
  return (
    <group>
      <Line
        points={[
          [-hw, LINE_Y, -rail],
          [hw, LINE_Y, -rail]
        ]}
        color={color}
        lineWidth={1}
      />
      <Line
        points={[
          [-hw, LINE_Y, rail],
          [hw, LINE_Y, rail]
        ]}
        color={color}
        lineWidth={1}
      />
      {chevrons}
    </group>
  )
}

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Edges } from '@react-three/drei'
import type { ExtrudedPolygonNode, Vec2 } from '@shared/document'

interface Props {
  node: ExtrudedPolygonNode
  selected: boolean
}

const SELECT_COLOR = '#4f8ef7'
const EDGE_COLOR = '#1a1d22'

/** Footprint lives on XZ; THREE.Shape lives on XY — map world z to shape -y, then stand it up. */
export function buildExtrudedGeometry(footprint: Vec2[], height: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape()
  footprint.forEach((p, i) => {
    if (i === 0) shape.moveTo(p.x, -p.z)
    else shape.lineTo(p.x, -p.z)
  })
  shape.closePath()
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false })
  geometry.rotateX(-Math.PI / 2)
  return geometry
}

export function PolygonMesh({ node, selected }: Props): React.JSX.Element {
  const geometry = useMemo(
    () => buildExtrudedGeometry(node.footprint, node.height),
    [node.footprint, node.height]
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={node.color}
        emissive={selected ? SELECT_COLOR : '#000000'}
        emissiveIntensity={selected ? 0.25 : 0}
        roughness={0.55}
      />
      <Edges threshold={20} color={selected ? SELECT_COLOR : EDGE_COLOR} lineWidth={selected ? 2 : 1} />
    </mesh>
  )
}

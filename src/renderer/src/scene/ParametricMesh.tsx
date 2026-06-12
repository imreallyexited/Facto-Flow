import { Edges } from '@react-three/drei'
import type { ParametricNode } from '@shared/document'

interface Props {
  node: ParametricNode
  selected: boolean
}

const SELECT_COLOR = '#4f8ef7'
const EDGE_COLOR = '#1a1d22'

function Highlight({ selected }: { selected: boolean }): React.JSX.Element {
  return <Edges threshold={20} color={selected ? SELECT_COLOR : EDGE_COLOR} lineWidth={selected ? 2 : 1} />
}

export function ParametricMesh({ node, selected }: Props): React.JSX.Element {
  const { width, depth, height } = node.dimensions
  const color = node.color
  const emissive = selected ? SELECT_COLOR : '#000000'
  const emissiveIntensity = selected ? 0.25 : 0

  switch (node.shape) {
    case 'cylinder': {
      const radius = Math.min(width, depth) / 2
      return (
        <mesh position={[0, height / 2, 0]}>
          <cylinderGeometry args={[radius, radius, height, 40]} />
          <meshStandardMaterial
            color={color}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            roughness={0.55}
          />
          <Highlight selected={selected} />
        </mesh>
      )
    }
    case 'tank': {
      const radius = Math.min(width, depth) / 2
      const bodyH = Math.max(height - radius * 0.6, height * 0.5)
      const capH = height - bodyH
      return (
        <group>
          <mesh position={[0, bodyH / 2, 0]}>
            <cylinderGeometry args={[radius, radius, bodyH, 40]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              roughness={0.45}
            />
            <Highlight selected={selected} />
          </mesh>
          <mesh position={[0, bodyH, 0]} scale={[1, capH / radius, 1]}>
            <sphereGeometry args={[radius, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              roughness={0.45}
            />
          </mesh>
        </group>
      )
    }
    case 'conveyor': {
      const bedH = height * 0.22
      const beltH = height * 0.08
      const legW = Math.min(0.12, depth * 0.15)
      const legH = height - bedH - beltH
      const legY = legH / 2
      const legX = width / 2 - legW * 1.5
      const legZ = depth / 2 - legW * 1.5
      return (
        <group>
          {/* bed */}
          <mesh position={[0, legH + bedH / 2, 0]}>
            <boxGeometry args={[width, bedH, depth]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
              roughness={0.5}
            />
            <Highlight selected={selected} />
          </mesh>
          {/* belt strip */}
          <mesh position={[0, legH + bedH + beltH / 2, 0]}>
            <boxGeometry args={[width * 0.985, beltH, depth * 0.86]} />
            <meshStandardMaterial color="#2b2e33" roughness={0.85} />
          </mesh>
          {/* legs */}
          {legH > 0.05 &&
            [
              [-legX, legY, -legZ],
              [legX, legY, -legZ],
              [-legX, legY, legZ],
              [legX, legY, legZ]
            ].map(([x, y, z], i) => (
              <mesh key={i} position={[x, y, z]}>
                <boxGeometry args={[legW, legH, legW]} />
                <meshStandardMaterial color="#52565c" roughness={0.6} />
              </mesh>
            ))}
        </group>
      )
    }
    case 'box':
    default:
      return (
        <mesh position={[0, height / 2, 0]}>
          <boxGeometry args={[width, height, depth]} />
          <meshStandardMaterial
            color={color}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            roughness={0.55}
          />
          <Highlight selected={selected} />
        </mesh>
      )
  }
}

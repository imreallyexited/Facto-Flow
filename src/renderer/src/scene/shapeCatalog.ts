import { nanoid } from 'nanoid'
import type { ParametricNode, ShapeDimensions, ShapeKind, Vec3 } from '@shared/document'

export interface ShapeDef {
  kind: ShapeKind
  label: string
  color: string
  dimensions: ShapeDimensions
}

export const SHAPE_DEFS: ShapeDef[] = [
  { kind: 'box', label: 'Machine', color: '#4f8ef7', dimensions: { width: 2, depth: 2, height: 2 } },
  {
    kind: 'cylinder',
    label: 'Silo',
    color: '#8a63d2',
    dimensions: { width: 2, depth: 2, height: 2.5 }
  },
  { kind: 'tank', label: 'Tank', color: '#3aa675', dimensions: { width: 3, depth: 3, height: 4 } },
  {
    kind: 'conveyor',
    label: 'Conveyor',
    color: '#c7873a',
    dimensions: { width: 4, depth: 1, height: 0.8 }
  }
]

export function getShapeDef(kind: ShapeKind): ShapeDef {
  return SHAPE_DEFS.find((d) => d.kind === kind)!
}

export function createParametricNode(
  kind: ShapeKind,
  position: Vec3,
  nameNumber: number
): ParametricNode {
  const def = getShapeDef(kind)
  return {
    id: nanoid(),
    type: 'parametric',
    shape: kind,
    name: `${def.label} ${nameNumber}`,
    color: def.color,
    transform: { position, rotationY: 0 },
    dimensions: { ...def.dimensions }
  }
}

/**
 * The .fflow document schema — single source of truth for everything
 * FactoFlow renders, edits, saves and loads.
 *
 * Units are meters. Y is up; the factory floor is the XZ plane.
 * Rotation is yaw-only (radians around the vertical axis).
 */

export const FFLOW_FORMAT_VERSION = 1

export type NodeId = string
export type ConnectionId = string

export interface Vec3 {
  x: number
  y: number
  z: number
}

/** A point on the ground plane. */
export interface Vec2 {
  x: number
  z: number
}

export interface Transform {
  position: Vec3
  rotationY: number
}

interface NodeBase {
  id: NodeId
  type: string
  name: string
  transform: Transform
  color: string
  locked?: boolean
}

export type ShapeKind = 'box' | 'cylinder' | 'tank' | 'conveyor'

export interface ShapeDimensions {
  width: number
  depth: number
  height: number
}

export interface ParametricNode extends NodeBase {
  type: 'parametric'
  shape: ShapeKind
  dimensions: ShapeDimensions
}

export interface ExtrudedPolygonNode extends NodeBase {
  type: 'polygon'
  /** Local ground-plane coords, centroid at origin, counter-clockwise. */
  footprint: Vec2[]
  height: number
}

// Reserved for format v2 (additive thanks to the type discriminator):
// interface ImportedModelNode extends NodeBase { type: 'imported-model'; ... }

export type SceneNode = ParametricNode | ExtrudedPolygonNode

export type AnchorSide = 'auto' | 'north' | 'south' | 'east' | 'west' | 'top'

export interface ConnectionEnd {
  nodeId: NodeId
  side: AnchorSide
}

export interface Connection {
  id: ConnectionId
  from: ConnectionEnd
  to: ConnectionEnd
  label?: string
  sublabel?: string
  color?: string
  style?: 'solid' | 'dashed'
}

export type ShowDimensions = 'selected' | 'always' | 'never'

export interface DocumentSettings {
  gridSize: number
  snapEnabled: boolean
  showDimensions: ShowDimensions
}

export interface DocumentMeta {
  appVersion: string
  name: string
  createdAt: string
  modifiedAt: string
}

export interface FflowDocument {
  formatVersion: number
  meta: DocumentMeta
  settings: DocumentSettings
  nodes: SceneNode[]
  connections: Connection[]
}

export const DEFAULT_SETTINGS: DocumentSettings = {
  gridSize: 0.5,
  snapEnabled: true,
  showDimensions: 'selected'
}

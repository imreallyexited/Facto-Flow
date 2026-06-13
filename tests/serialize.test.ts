import { describe, expect, it } from 'vitest'
import {
  FFLOW_FORMAT_VERSION,
  type FflowDocument
} from '@shared/document'
import { parseDocument, serializeDocument } from '@renderer/io/serialize'
import { centroid, ensureCCW, signedArea } from '@renderer/lib/polygon'
import { clipToPerimeter } from '@renderer/scene/connectionGeometry'

function sampleDocument(): FflowDocument {
  return {
    formatVersion: FFLOW_FORMAT_VERSION,
    meta: {
      appVersion: '0.1.0',
      name: 'Test layout',
      createdAt: '2026-06-13T00:00:00.000Z',
      modifiedAt: '2026-06-13T00:00:00.000Z'
    },
    settings: { gridSize: 0.5, snapEnabled: true, showDimensions: 'selected' },
    nodes: [
      {
        id: 'n1',
        type: 'parametric',
        shape: 'box',
        name: 'Machine 1',
        color: '#4f8ef7',
        transform: { position: { x: -4, y: 0, z: 0 }, rotationY: Math.PI / 2 },
        dimensions: { width: 2, depth: 2, height: 2 }
      },
      {
        id: 'n2',
        type: 'polygon',
        name: 'Shape 1',
        color: '#64748b',
        transform: { position: { x: 2.5, y: 0, z: 1.5 }, rotationY: 0 },
        footprint: [
          { x: -2.5, z: -1.5 },
          { x: -2.5, z: 2.5 },
          { x: -0.5, z: 2.5 },
          { x: -0.5, z: 0.5 },
          { x: 3.5, z: 0.5 },
          { x: 3.5, z: -1.5 }
        ],
        height: 2.5
      }
    ],
    connections: [
      {
        id: 'c1',
        from: { nodeId: 'n1', side: 'auto' },
        to: { nodeId: 'n2', side: 'auto' },
        label: 'raw material',
        sublabel: '120 units/h',
        style: 'dashed'
      }
    ]
  }
}

describe('fflow serialize round-trip', () => {
  it('parses back exactly what it saved', () => {
    const doc = sampleDocument()
    const restored = parseDocument(serializeDocument(doc))
    expect(restored).toEqual(doc)
  })

  it('rejects broken JSON', () => {
    expect(() => parseDocument('{not json')).toThrowError(/valid \.fflow/)
  })

  it('rejects JSON without formatVersion', () => {
    expect(() => parseDocument('{"hello":1}')).toThrowError(/formatVersion/)
  })

  it('skips unknown node types but keeps the rest', () => {
    const doc = sampleDocument()
    const raw = JSON.parse(serializeDocument(doc))
    raw.nodes.push({ id: 'nX', type: 'imported-model', name: 'Future thing' })
    const restored = parseDocument(JSON.stringify(raw))
    expect(restored.nodes.map((n) => n.id)).toEqual(['n1', 'n2'])
  })

  it('fills defaults for missing settings/meta', () => {
    const restored = parseDocument(
      JSON.stringify({ formatVersion: 1, nodes: [], connections: [] })
    )
    expect(restored.settings.gridSize).toBe(0.5)
    expect(restored.meta.name).toBe('Untitled layout')
  })
})

describe('polygon math', () => {
  const L = [
    { x: 0, z: 0 },
    { x: 0, z: 4 },
    { x: 2, z: 4 },
    { x: 2, z: 2 },
    { x: 6, z: 2 },
    { x: 6, z: 0 }
  ]

  it('computes the area-weighted centroid of an L-shape', () => {
    const c = centroid(ensureCCW(L))
    expect(c.x).toBeCloseTo(2.5)
    expect(c.z).toBeCloseTo(1.5)
  })

  it('ensureCCW flips clockwise footprints', () => {
    const ccw = ensureCCW(L)
    expect(signedArea(ccw)).toBeGreaterThan(0)
    expect(signedArea(ensureCCW([...L].reverse()))).toBeGreaterThan(0)
  })
})

describe('connection anchoring', () => {
  it('clips the segment at the box perimeter', () => {
    const p = clipToPerimeter({ x: 0, z: 0 }, { hw: 1, hd: 1 }, { x: 10, z: 0 })
    expect(p).toEqual({ x: 1, z: 0 })
  })

  it('stays at the center for coincident points', () => {
    const p = clipToPerimeter({ x: 3, z: 2 }, { hw: 1, hd: 1 }, { x: 3, z: 2 })
    expect(p).toEqual({ x: 3, z: 2 })
  })

  it('never overshoots the target point', () => {
    const p = clipToPerimeter({ x: 0, z: 0 }, { hw: 5, hd: 5 }, { x: 1, z: 0 })
    expect(p.x).toBeLessThanOrEqual(1)
  })
})

import {
  DEFAULT_SETTINGS,
  FFLOW_FORMAT_VERSION,
  type FflowDocument,
  type SceneNode
} from '@shared/document'

const KNOWN_NODE_TYPES = new Set(['parametric', 'polygon'])

/**
 * Upgrades any older formatVersion step by step to the current one and
 * drops node types this build doesn't know (forward compatibility).
 */
export function migrateDocument(raw: Record<string, unknown>): FflowDocument {
  const version = typeof raw.formatVersion === 'number' ? raw.formatVersion : 0
  if (version > FFLOW_FORMAT_VERSION) {
    // A newer FactoFlow wrote this file; load best-effort.
    console.warn(
      `.fflow formatVersion ${version} is newer than this app supports (${FFLOW_FORMAT_VERSION}).`
    )
  }

  let doc = raw as unknown as FflowDocument

  // switch-style stepwise upgrades go here as the format evolves:
  // if (version < 2) doc = upgradeV1toV2(doc)

  const nodes = Array.isArray(doc.nodes)
    ? (doc.nodes as SceneNode[]).filter((n) => {
        if (KNOWN_NODE_TYPES.has(n.type)) return true
        console.warn(`Skipping unknown node type "${n.type}" (${n.id}).`)
        return false
      })
    : []

  return {
    formatVersion: FFLOW_FORMAT_VERSION,
    meta: {
      appVersion: doc.meta?.appVersion ?? '',
      name: doc.meta?.name ?? 'Untitled layout',
      createdAt: doc.meta?.createdAt ?? new Date().toISOString(),
      modifiedAt: doc.meta?.modifiedAt ?? new Date().toISOString()
    },
    settings: { ...DEFAULT_SETTINGS, ...(doc.settings ?? {}) },
    nodes,
    connections: Array.isArray(doc.connections) ? doc.connections : []
  }
}

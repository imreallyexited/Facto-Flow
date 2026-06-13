import { create } from 'zustand'
import { temporal } from 'zundo'
import { nanoid } from 'nanoid'
import {
  DEFAULT_SETTINGS,
  FFLOW_FORMAT_VERSION,
  type Connection,
  type ConnectionId,
  type DocumentMeta,
  type DocumentSettings,
  type FflowDocument,
  type NodeId,
  type SceneNode,
  type Vec3
} from '@shared/document'
import { useUiStore } from './uiStore'

export interface DocumentState {
  meta: DocumentMeta
  settings: DocumentSettings
  nodes: SceneNode[]
  connections: Connection[]

  addNode: (node: SceneNode) => void
  updateNode: (id: NodeId, updater: (node: SceneNode) => SceneNode) => void
  moveNode: (id: NodeId, position: Vec3) => void
  rotateNode: (id: NodeId, rotationY: number) => void
  /** Removes nodes and/or connections by id; node removal cascades its connections. */
  removeItems: (ids: string[]) => void
  /** Clones the given nodes with a grid offset; returns the new ids. */
  duplicateNodes: (ids: NodeId[]) => NodeId[]
  addConnection: (connection: Connection) => void
  updateConnection: (id: ConnectionId, patch: Partial<Connection>) => void
  setSettings: (patch: Partial<DocumentSettings>) => void
  setDocumentName: (name: string) => void
  loadDocument: (doc: FflowDocument) => void
  newDocument: () => void
  buildDocument: (appVersion: string) => FflowDocument
}

/** The undo/redo-tracked slice of the document. */
interface TrackedState {
  nodes: SceneNode[]
  connections: Connection[]
  settings: DocumentSettings
}

function freshMeta(): DocumentMeta {
  const now = new Date().toISOString()
  return { appVersion: '', name: 'Untitled layout', createdAt: now, modifiedAt: now }
}

export const useDocumentStore = create<DocumentState>()(
  temporal(
    (set, get) => ({
      meta: freshMeta(),
      settings: { ...DEFAULT_SETTINGS },
      nodes: [],
      connections: [],

      addNode: (node) => set((s) => ({ nodes: [...s.nodes, node] })),

      updateNode: (id, updater) =>
        set((s) => ({ nodes: s.nodes.map((n) => (n.id === id ? updater(n) : n)) })),

      moveNode: (id, position) =>
        set((s) => ({
          nodes: s.nodes.map((n) =>
            n.id === id ? { ...n, transform: { ...n.transform, position } } : n
          )
        })),

      rotateNode: (id, rotationY) =>
        set((s) => ({
          nodes: s.nodes.map((n) =>
            n.id === id ? { ...n, transform: { ...n.transform, rotationY } } : n
          )
        })),

      removeItems: (ids) =>
        set((s) => {
          const idSet = new Set(ids)
          const removedNodes = new Set(s.nodes.filter((n) => idSet.has(n.id)).map((n) => n.id))
          return {
            nodes: s.nodes.filter((n) => !idSet.has(n.id)),
            connections: s.connections.filter(
              (c) =>
                !idSet.has(c.id) && !removedNodes.has(c.from.nodeId) && !removedNodes.has(c.to.nodeId)
            )
          }
        }),

      duplicateNodes: (ids) => {
        const { nodes, settings } = get()
        const offset = settings.gridSize * 2
        const clones = nodes
          .filter((n) => ids.includes(n.id))
          .map((n) => ({
            ...structuredClone(n),
            id: nanoid(),
            name: `${n.name} copy`,
            transform: {
              ...n.transform,
              position: {
                x: n.transform.position.x + offset,
                y: n.transform.position.y,
                z: n.transform.position.z + offset
              }
            }
          }))
        if (clones.length > 0) set((s) => ({ nodes: [...s.nodes, ...clones] }))
        return clones.map((c) => c.id)
      },

      addConnection: (connection) =>
        set((s) => ({ connections: [...s.connections, connection] })),

      updateConnection: (id, patch) =>
        set((s) => ({
          connections: s.connections.map((c) => (c.id === id ? { ...c, ...patch } : c))
        })),

      setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      setDocumentName: (name) => set((s) => ({ meta: { ...s.meta, name } })),

      loadDocument: (doc) => {
        set({
          meta: doc.meta,
          settings: doc.settings,
          nodes: doc.nodes,
          connections: doc.connections
        })
        useDocumentStore.temporal.getState().clear()
        useUiStore.getState().clearSelection()
      },

      newDocument: () => {
        set({ meta: freshMeta(), settings: { ...DEFAULT_SETTINGS }, nodes: [], connections: [] })
        useDocumentStore.temporal.getState().clear()
        useUiStore.getState().clearSelection()
      },

      buildDocument: (appVersion) => {
        const { meta, settings, nodes, connections } = get()
        return {
          formatVersion: FFLOW_FORMAT_VERSION,
          meta: { ...meta, appVersion, modifiedAt: new Date().toISOString() },
          settings,
          nodes,
          connections
        }
      }
    }),
    {
      partialize: (state): TrackedState => ({
        nodes: state.nodes,
        connections: state.connections,
        settings: state.settings
      }),
      limit: 100,
      equality: (pastState, currentState) =>
        JSON.stringify(pastState) === JSON.stringify(currentState)
    }
  )
)

export function undo(): void {
  useDocumentStore.temporal.getState().undo()
}

export function redo(): void {
  useDocumentStore.temporal.getState().redo()
}

export function pauseHistory(): void {
  useDocumentStore.temporal.getState().pause()
}

export function resumeHistory(): void {
  useDocumentStore.temporal.getState().resume()
}

// Keep the selection valid: drop ids that no longer exist (e.g. after undo of an add).
useDocumentStore.subscribe((state) => {
  const ui = useUiStore.getState()
  if (ui.selectedIds.length === 0) return
  const alive = new Set<string>([
    ...state.nodes.map((n) => n.id),
    ...state.connections.map((c) => c.id)
  ])
  const pruned = ui.selectedIds.filter((id) => alive.has(id))
  if (pruned.length !== ui.selectedIds.length) ui.setSelection(pruned)
})

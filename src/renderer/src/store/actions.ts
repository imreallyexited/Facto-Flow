import { useDocumentStore } from './documentStore'
import { useUiStore } from './uiStore'

export function deleteSelected(): void {
  const ids = useUiStore.getState().selectedIds
  if (ids.length === 0) return
  useDocumentStore.getState().removeItems(ids)
  useUiStore.getState().clearSelection()
}

export function duplicateSelected(): void {
  const ui = useUiStore.getState()
  const doc = useDocumentStore.getState()
  const nodeIds = ui.selectedIds.filter((id) => doc.nodes.some((n) => n.id === id))
  if (nodeIds.length === 0) return
  const newIds = doc.duplicateNodes(nodeIds)
  ui.setSelection(newIds)
}

/** Rotate every selected node by `deg` (default 90°) around its own axis. */
export function rotateSelected(deg = 90): void {
  const ui = useUiStore.getState()
  const doc = useDocumentStore.getState()
  for (const id of ui.selectedIds) {
    const node = doc.nodes.find((n) => n.id === id)
    if (node && !node.locked) {
      doc.rotateNode(id, node.transform.rotationY + (deg * Math.PI) / 180)
    }
  }
}

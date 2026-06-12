import { create } from 'zustand'
import type { Vec2 } from '@shared/document'

export type ViewMode = '2d' | '3d'
export type ActiveTool = 'select' | 'draw-polygon' | 'connect'

interface UiState {
  viewMode: ViewMode
  activeTool: ActiveTool
  selectedIds: string[]
  hoveredId: string | null
  /** Vertices placed so far by the polygon tool (null = not drawing). */
  draftPolygon: Vec2[] | null
  /** A closed footprint waiting for its height in the dialog. */
  pendingPolygon: Vec2[] | null
  /** Source node picked by the connect tool, awaiting a target. */
  connectFromId: string | null
  /** Bumped to ask the camera rig to reset both cameras. */
  cameraResetNonce: number
  setViewMode: (mode: ViewMode) => void
  toggleViewMode: () => void
  setActiveTool: (tool: ActiveTool) => void
  setSelection: (ids: string[]) => void
  clearSelection: () => void
  setHoveredId: (id: string | null) => void
  pushDraftVertex: (v: Vec2) => void
  popDraftVertex: () => void
  closeDraftPolygon: () => void
  setPendingPolygon: (pts: Vec2[] | null) => void
  setConnectFromId: (id: string | null) => void
  resetCamera: () => void
}

export const useUiStore = create<UiState>()((set) => ({
  viewMode: '3d',
  activeTool: 'select',
  selectedIds: [],
  hoveredId: null,
  draftPolygon: null,
  pendingPolygon: null,
  connectFromId: null,
  cameraResetNonce: 0,

  setViewMode: (mode) => set({ viewMode: mode }),
  toggleViewMode: () => set((s) => ({ viewMode: s.viewMode === '2d' ? '3d' : '2d' })),

  setActiveTool: (tool) =>
    set((s) => ({
      activeTool: tool,
      // Drawing a footprint only makes sense top-down.
      viewMode: tool === 'draw-polygon' ? '2d' : s.viewMode,
      draftPolygon: tool === 'draw-polygon' ? [] : null,
      connectFromId: null,
      selectedIds: tool === 'select' ? s.selectedIds : []
    })),

  setSelection: (ids) => set({ selectedIds: ids }),
  clearSelection: () => set({ selectedIds: [] }),
  setHoveredId: (id) => set({ hoveredId: id }),

  pushDraftVertex: (v) =>
    set((s) => ({ draftPolygon: s.draftPolygon ? [...s.draftPolygon, v] : [v] })),

  popDraftVertex: () =>
    set((s) => ({
      draftPolygon: s.draftPolygon ? s.draftPolygon.slice(0, -1) : null
    })),

  closeDraftPolygon: () =>
    set((s) => {
      if (!s.draftPolygon || s.draftPolygon.length < 3) return {}
      return { pendingPolygon: s.draftPolygon, draftPolygon: null }
    }),

  setPendingPolygon: (pts) => set({ pendingPolygon: pts }),
  setConnectFromId: (id) => set({ connectFromId: id }),
  resetCamera: () => set((s) => ({ cameraResetNonce: s.cameraResetNonce + 1 }))
}))

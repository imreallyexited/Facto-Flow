import { create } from 'zustand'

export type ViewMode = '2d' | '3d'
export type ActiveTool = 'select' | 'draw-polygon' | 'connect'

interface UiState {
  viewMode: ViewMode
  activeTool: ActiveTool
  selectedIds: string[]
  hoveredId: string | null
  setViewMode: (mode: ViewMode) => void
  toggleViewMode: () => void
  setActiveTool: (tool: ActiveTool) => void
  setSelection: (ids: string[]) => void
  clearSelection: () => void
  setHoveredId: (id: string | null) => void
}

export const useUiStore = create<UiState>()((set) => ({
  viewMode: '3d',
  activeTool: 'select',
  selectedIds: [],
  hoveredId: null,
  setViewMode: (mode) => set({ viewMode: mode }),
  toggleViewMode: () => set((s) => ({ viewMode: s.viewMode === '2d' ? '3d' : '2d' })),
  setActiveTool: (tool) => set({ activeTool: tool }),
  setSelection: (ids) => set({ selectedIds: ids }),
  clearSelection: () => set({ selectedIds: [] }),
  setHoveredId: (id) => set({ hoveredId: id })
}))

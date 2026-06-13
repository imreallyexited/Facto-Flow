import { useEffect } from 'react'
import { Toolbar } from './ui/Toolbar'
import { PalettePanel } from './ui/PalettePanel'
import { PropertiesPanel } from './ui/PropertiesPanel'
import { HeightDialog } from './ui/HeightDialog'
import { Viewport } from './scene/Viewport'
import { ViewportErrorBoundary } from './ui/ViewportErrorBoundary'
import { useUiStore } from './store/uiStore'
import { useDocumentStore, undo, redo } from './store/documentStore'
import { deleteSelected, duplicateSelected, rotateSelected } from './store/actions'
import {
  initAutosave,
  newDocument,
  openDocumentDialog,
  openDocumentPath,
  saveDocument,
  saveThenClose
} from './store/fileStore'

function ViewportHint(): React.JSX.Element | null {
  const activeTool = useUiStore((s) => s.activeTool)
  const drafting = useUiStore((s) => (s.draftPolygon?.length ?? 0) > 0)
  const connecting = useUiStore((s) => s.connectFromId !== null)
  const empty = useDocumentStore((s) => s.nodes.length === 0)

  if (activeTool === 'draw-polygon') {
    return (
      <div className="viewport-hint">
        {drafting
          ? 'Click to add corners — click the first point or press Enter to close, Backspace to undo a corner, Esc to cancel'
          : 'Click on the floor to place the first corner of your shape'}
      </div>
    )
  }
  if (activeTool === 'connect') {
    return (
      <div className="viewport-hint">
        {connecting ? 'Now click the target machine' : 'Click the source machine of the flow'}
      </div>
    )
  }
  if (empty) {
    return (
      <div className="viewport-empty">
        <div className="viewport-empty-title">Empty floor</div>
        <div>Click a shape in the left panel to place it,</div>
        <div>
          or use <b>Draw Shape</b> to draw a custom footprint.
        </div>
      </div>
    )
  }
  return null
}

function App(): React.JSX.Element {
  const activeTool = useUiStore((s) => s.activeTool)

  useEffect(() => {
    void initAutosave()
  }, [])

  useEffect(() => {
    const a = window.factoflow
    if (!a) return
    const offMenu = a.onMenu((command) => {
      if (command.startsWith('open-recent:')) {
        void openDocumentPath(command.slice('open-recent:'.length))
        return
      }
      switch (command) {
        case 'new':
          void newDocument()
          break
        case 'open':
          void openDocumentDialog()
          break
        case 'save':
          void saveDocument()
          break
        case 'save-as':
          void saveDocument(true)
          break
        case 'save-then-close':
          void saveThenClose()
          break
        case 'undo':
          undo()
          break
        case 'redo':
          redo()
          break
        case 'duplicate':
          duplicateSelected()
          break
        case 'delete':
          deleteSelected()
          break
        case 'toggle-view':
          useUiStore.getState().toggleViewMode()
          break
        case 'reset-camera':
          useUiStore.getState().resetCamera()
          break
        case 'shortcuts':
          alert(
            'Keyboard shortcuts\n\n' +
              'Tab / 2 / 3 — switch 2D/3D\n' +
              'Ctrl+Z / Ctrl+Y — undo / redo\n' +
              'Ctrl+D — duplicate\n' +
              'Delete — delete selection\n' +
              'R — rotate 90°\n' +
              'Alt while dragging — bypass grid snap\n' +
              'Esc — cancel tool / clear selection\n' +
              'Ctrl+S / Ctrl+Shift+S — save / save as'
          )
          break
      }
    })
    const offOpen = a.onOpenPath((path) => void openDocumentPath(path))
    return () => {
      offMenu()
      offOpen()
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return
      }
      const ui = useUiStore.getState()
      const ctrl = e.ctrlKey || e.metaKey
      const key = e.key.toLowerCase()

      if (ui.activeTool === 'draw-polygon') {
        if (e.key === 'Enter') {
          ui.closeDraftPolygon()
        } else if (e.key === 'Backspace') {
          ui.popDraftVertex()
        } else if (e.key === 'Escape') {
          ui.setActiveTool('select')
        } else if (ctrl && key === 'z') {
          e.preventDefault()
          undo()
        }
        return
      }

      if (ctrl && key === 's') {
        e.preventDefault()
        void saveDocument(e.shiftKey)
      } else if (ctrl && key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      } else if ((ctrl && key === 'y') || (ctrl && e.shiftKey && key === 'z')) {
        e.preventDefault()
        redo()
      } else if (ctrl && key === 'd') {
        e.preventDefault()
        duplicateSelected()
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelected()
      } else if (key === 'r' && !ctrl) {
        rotateSelected()
      } else if (e.key === 'Escape') {
        if (ui.activeTool !== 'select') ui.setActiveTool('select')
        else ui.clearSelection()
      } else if (e.key === 'Tab') {
        e.preventDefault()
        ui.toggleViewMode()
      } else if (e.key === '2') {
        ui.setViewMode('2d')
      } else if (e.key === '3') {
        ui.setViewMode('3d')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="app-shell">
      <Toolbar />
      <div className="app-main">
        <PalettePanel />
        <div className={`viewport-wrap ${activeTool !== 'select' ? 'crosshair' : ''}`}>
          <ViewportErrorBoundary>
            <Viewport />
          </ViewportErrorBoundary>
          <ViewportHint />
        </div>
        <PropertiesPanel />
      </div>
      <HeightDialog />
    </div>
  )
}

export default App

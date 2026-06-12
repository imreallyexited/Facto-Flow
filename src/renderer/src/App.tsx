import { useEffect } from 'react'
import { Toolbar } from './ui/Toolbar'
import { PalettePanel } from './ui/PalettePanel'
import { PropertiesPanel } from './ui/PropertiesPanel'
import { HeightDialog } from './ui/HeightDialog'
import { Viewport } from './scene/Viewport'
import { useUiStore } from './store/uiStore'
import { undo, redo } from './store/documentStore'
import { deleteSelected, duplicateSelected, rotateSelected } from './store/actions'
import {
  newDocument,
  openDocumentDialog,
  openDocumentPath,
  saveDocument,
  saveThenClose
} from './store/fileStore'

function App(): React.JSX.Element {
  const activeTool = useUiStore((s) => s.activeTool)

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
          <Viewport />
        </div>
        <PropertiesPanel />
      </div>
      <HeightDialog />
    </div>
  )
}

export default App

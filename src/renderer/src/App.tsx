import { useEffect } from 'react'
import { Toolbar } from './ui/Toolbar'
import { PalettePanel } from './ui/PalettePanel'
import { PropertiesPanel } from './ui/PropertiesPanel'
import { Viewport } from './scene/Viewport'
import { useUiStore } from './store/uiStore'
import { undo, redo } from './store/documentStore'
import { deleteSelected, duplicateSelected, rotateSelected } from './store/actions'

function App(): React.JSX.Element {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return
      }
      const ctrl = e.ctrlKey || e.metaKey
      const key = e.key.toLowerCase()

      if (ctrl && key === 'z' && !e.shiftKey) {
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
        const ui = useUiStore.getState()
        if (ui.activeTool !== 'select') ui.setActiveTool('select')
        else ui.clearSelection()
      } else if (e.key === 'Tab') {
        e.preventDefault()
        useUiStore.getState().toggleViewMode()
      } else if (e.key === '2') {
        useUiStore.getState().setViewMode('2d')
      } else if (e.key === '3') {
        useUiStore.getState().setViewMode('3d')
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
        <div className="viewport-wrap">
          <Viewport />
        </div>
        <PropertiesPanel />
      </div>
    </div>
  )
}

export default App

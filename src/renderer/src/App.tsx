import { useEffect } from 'react'
import { Toolbar } from './ui/Toolbar'
import { PalettePanel } from './ui/PalettePanel'
import { PropertiesPanel } from './ui/PropertiesPanel'
import { Viewport } from './scene/Viewport'
import { useUiStore } from './store/uiStore'

function App(): React.JSX.Element {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return

      if (e.key === 'Tab') {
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

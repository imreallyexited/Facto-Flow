import { useUiStore } from '../store/uiStore'
import type { ActiveTool } from '../store/uiStore'
import { useDocumentStore } from '../store/documentStore'
import type { ShowDimensions } from '@shared/document'
import logoUrl from '../assets/logo.png'

const DIM_CYCLE: Record<ShowDimensions, ShowDimensions> = {
  selected: 'always',
  always: 'never',
  never: 'selected'
}

const DIM_LABEL: Record<ShowDimensions, string> = {
  selected: 'Dimensions: Selected',
  always: 'Dimensions: All',
  never: 'Dimensions: Off'
}

const TOOLS: { id: ActiveTool; label: string; title: string }[] = [
  { id: 'select', label: 'Select', title: 'Select / move objects (Esc)' },
  { id: 'draw-polygon', label: 'Draw Shape', title: 'Draw a custom footprint polygon' },
  { id: 'connect', label: 'Connect', title: 'Connect two machines with a flow arrow' }
]

export function Toolbar(): React.JSX.Element {
  const viewMode = useUiStore((s) => s.viewMode)
  const setViewMode = useUiStore((s) => s.setViewMode)
  const activeTool = useUiStore((s) => s.activeTool)
  const setActiveTool = useUiStore((s) => s.setActiveTool)
  const showDimensions = useDocumentStore((s) => s.settings.showDimensions)
  const setSettings = useDocumentStore((s) => s.setSettings)

  return (
    <div className="toolbar">
      <div className="toolbar-brand">
        <img className="toolbar-logo" src={logoUrl} alt="FactoFlow logo" />
        <span>FactoFlow</span>
      </div>

      <div className="toolbar-group">
        {TOOLS.map((tool) => (
          <button
            key={tool.id}
            className={`tool-btn ${activeTool === tool.id ? 'active' : ''}`}
            title={tool.title}
            onClick={() => setActiveTool(tool.id)}
          >
            {tool.label}
          </button>
        ))}
      </div>

      <div className="toolbar-spacer" />

      <button
        className="tool-btn"
        title="Cycle dimension annotations in 2D: selected object / all objects / off"
        onClick={() => setSettings({ showDimensions: DIM_CYCLE[showDimensions] })}
      >
        {DIM_LABEL[showDimensions]}
      </button>

      <div className="mode-toggle" title="Switch between 2D schematic and 3D view (Tab)">
        <button
          className={`mode-btn ${viewMode === '2d' ? 'active' : ''}`}
          onClick={() => setViewMode('2d')}
        >
          2D
        </button>
        <button
          className={`mode-btn ${viewMode === '3d' ? 'active' : ''}`}
          onClick={() => setViewMode('3d')}
        >
          3D
        </button>
      </div>
    </div>
  )
}

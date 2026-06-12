import { useUiStore } from '../store/uiStore'
import type { ActiveTool } from '../store/uiStore'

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

  return (
    <div className="toolbar">
      <div className="toolbar-brand">FactoFlow</div>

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

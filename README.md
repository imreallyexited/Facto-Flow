# FactoFlow

**FactoFlow** is a standalone desktop app for digitizing factory production lines — design your plant layout in 2D, walk through it in 3D, and document the flow between machines.

![FactoFlow icon](build/icon.png)

## Features

- **Instant 2D ⇄ 3D switching** — one scene, two cameras. The 2D mode is a technical schematic (light background, grid, dimension lines in meters); the 3D mode is a navigable perspective view. Toggle with `Tab`, `2`, `3`.
- **Parametric shape library** — machines, silos, tanks and conveyors with editable width / depth / height.
- **Freeform shapes** — draw any footprint polygon in 2D, give it a height, and it is extruded into 3D.
- **CAD-style dimensions** — edge lengths annotated in meters (`|— 4.50 m —|`), per selection or for the whole layout.
- **Flow connections** — link machines with directed arrows carrying labels (e.g. *raw material*, *120 units/h*). Arrows track machines as you move them; flat in 2D, elevated arcs in 3D.
- **Full editing** — drag with grid snapping (hold `Alt` to bypass), rotate (`R`), duplicate (`Ctrl+D`), delete, undo/redo (`Ctrl+Z` / `Ctrl+Y`), properties panel for every object.
- **Project files** — save/load `.fflow` files (plain JSON), recent files menu, autosave with crash recovery, double-click `.fflow` files to open them.

## Download

Grab the latest Windows build from [Releases](../../releases):

- `FactoFlow-Setup-x.y.z.exe` — installer (recommended)
- `FactoFlow-x.y.z-portable.exe` — single portable executable

> **SmartScreen note:** the binaries are not code-signed, so Windows may show
> "Windows protected your PC". Click **More info → Run anyway**.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Tab` / `2` / `3` | Switch 2D / 3D |
| `Ctrl+Z` / `Ctrl+Y` | Undo / redo |
| `Ctrl+D` | Duplicate selection |
| `Delete` | Delete selection |
| `R` | Rotate 90° |
| `Alt` (while dragging) | Bypass grid snap |
| `Esc` | Cancel tool / clear selection |
| `Enter` / `Backspace` | Close / undo corner while drawing |
| `Ctrl+S` / `Ctrl+Shift+S` | Save / Save As |

## Development

```bash
npm install
npm run dev        # run with hot reload
npm run typecheck  # TS type checking
npm test           # unit tests (vitest)
npm run build:win  # package Windows installer + portable exe
```

Built with [Electron](https://electronjs.org) + [React](https://react.dev) + [Three.js](https://threejs.org) ([react-three-fiber](https://github.com/pmndrs/react-three-fiber)), state in [zustand](https://github.com/pmndrs/zustand) with [zundo](https://github.com/charkour/zundo) undo history.

### Project structure

```
src/
├─ shared/      # .fflow schema + typed IPC contract (single source of truth)
├─ main/        # Electron main process: window, menu, dialogs, recent files
├─ preload/     # sandboxed bridge (window.factoflow)
└─ renderer/    # React app: stores, 3D scene components, 2D schematic, tools
```

### The .fflow format

A `.fflow` file is versioned JSON: scene nodes (parametric shapes or extruded polygons with yaw-only transforms, meters), labeled connections, document settings and metadata. Unknown node types are skipped on load, so future versions (e.g. imported glTF models) stay backward compatible.

## Releasing

Tag a version and push — GitHub Actions builds and publishes the Windows artifacts:

```bash
npm version 0.2.0
git push --follow-tags
```

## License

[MIT](LICENSE)

/** IPC contract between main and renderer. */

export const IPC = {
  openFile: 'file:open',
  readFile: 'file:read',
  saveFile: 'file:save',
  saveFileAs: 'file:save-as',
  getRecentFiles: 'file:recent',
  confirmUnsaved: 'file:confirm-unsaved',
  setDirty: 'app:set-dirty',
  setTitlePath: 'app:set-title-path',
  requestClose: 'app:request-close',
  getVersion: 'app:version',
  menuCommand: 'menu:command',
  openPath: 'file:open-path',
  autosaveWrite: 'autosave:write',
  autosaveRead: 'autosave:read',
  autosaveClear: 'autosave:clear'
} as const

export type MenuCommand =
  | 'new'
  | 'open'
  | 'save'
  | 'save-as'
  | 'save-then-close'
  | 'undo'
  | 'redo'
  | 'duplicate'
  | 'delete'
  | 'toggle-view'
  | 'reset-camera'
  | 'shortcuts'
  | `open-recent:${string}`

export type UnsavedChoice = 'save' | 'discard' | 'cancel'

export interface OpenFileResult {
  path: string
  contents: string
}

export interface FactoFlowAPI {
  openFile(): Promise<OpenFileResult | null>
  readFile(path: string): Promise<string>
  saveFile(path: string, contents: string): Promise<void>
  saveFileAs(defaultName: string, contents: string): Promise<string | null>
  getRecentFiles(): Promise<string[]>
  confirmUnsaved(): Promise<UnsavedChoice>
  setDirty(dirty: boolean): void
  setTitlePath(path: string | null): void
  requestClose(): void
  getVersion(): Promise<string>
  autosaveWrite(contents: string): Promise<void>
  autosaveRead(): Promise<string | null>
  autosaveClear(): Promise<void>
  onMenu(callback: (command: MenuCommand) => void): () => void
  onOpenPath(callback: (path: string) => void): () => void
}

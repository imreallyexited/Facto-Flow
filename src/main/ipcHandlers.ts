import { BrowserWindow, app, dialog, ipcMain } from 'electron'
import { readFile, rm, writeFile } from 'fs/promises'
import { basename, join } from 'path'
import { IPC } from '../shared/ipc'
import type { UnsavedChoice } from '../shared/ipc'
import { addRecentFile, getRecentFiles } from './recentFiles'
import { buildMenu } from './menu'

const FILE_FILTERS = [{ name: 'FactoFlow Project', extensions: ['fflow'] }]

export interface WindowState {
  dirty: boolean
  filePath: string | null
  forceClose: boolean
}

export const windowState: WindowState = { dirty: false, filePath: null, forceClose: false }

function updateTitle(win: BrowserWindow): void {
  const name = windowState.filePath ? basename(windowState.filePath) : 'untitled'
  win.setTitle(`${windowState.dirty ? '● ' : ''}${name} — FactoFlow`)
}

export function registerIpcHandlers(getWindow: () => BrowserWindow | null): void {
  const rememberFile = (path: string): void => {
    addRecentFile(path)
    buildMenu(getWindow) // refresh the Open Recent submenu
  }

  ipcMain.handle(IPC.openFile, async () => {
    const win = getWindow()
    if (!win) return null
    const result = await dialog.showOpenDialog(win, {
      filters: FILE_FILTERS,
      properties: ['openFile']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    const path = result.filePaths[0]
    const contents = await readFile(path, 'utf-8')
    rememberFile(path)
    return { path, contents }
  })

  ipcMain.handle(IPC.readFile, async (_e, path: string) => {
    const contents = await readFile(path, 'utf-8')
    rememberFile(path)
    return contents
  })

  ipcMain.handle(IPC.saveFile, async (_e, path: string, contents: string) => {
    await writeFile(path, contents, 'utf-8')
    rememberFile(path)
  })

  ipcMain.handle(IPC.saveFileAs, async (_e, defaultName: string, contents: string) => {
    const win = getWindow()
    if (!win) return null
    const result = await dialog.showSaveDialog(win, {
      defaultPath: defaultName,
      filters: FILE_FILTERS
    })
    if (result.canceled || !result.filePath) return null
    await writeFile(result.filePath, contents, 'utf-8')
    rememberFile(result.filePath)
    return result.filePath
  })

  ipcMain.handle(IPC.getRecentFiles, () => getRecentFiles())

  ipcMain.handle(IPC.confirmUnsaved, async (): Promise<UnsavedChoice> => {
    const win = getWindow()
    if (!win) return 'discard'
    const { response } = await dialog.showMessageBox(win, {
      type: 'warning',
      buttons: ['Save', "Don't Save", 'Cancel'],
      defaultId: 0,
      cancelId: 2,
      message: 'You have unsaved changes.',
      detail: 'Do you want to save them first?'
    })
    return response === 0 ? 'save' : response === 1 ? 'discard' : 'cancel'
  })

  ipcMain.handle(IPC.getVersion, () => app.getVersion())

  const autosavePath = (): string => join(app.getPath('userData'), 'autosave.fflow')

  ipcMain.handle(IPC.autosaveWrite, async (_e, contents: string) => {
    await writeFile(autosavePath(), contents, 'utf-8')
  })

  ipcMain.handle(IPC.autosaveRead, async () => {
    try {
      return await readFile(autosavePath(), 'utf-8')
    } catch {
      return null
    }
  })

  ipcMain.handle(IPC.autosaveClear, async () => {
    try {
      await rm(autosavePath())
    } catch {
      // nothing to clear
    }
  })

  ipcMain.on(IPC.setDirty, (_e, dirty: boolean) => {
    windowState.dirty = dirty
    const win = getWindow()
    if (win) updateTitle(win)
  })

  ipcMain.on(IPC.setTitlePath, (_e, path: string | null) => {
    windowState.filePath = path
    const win = getWindow()
    if (win) updateTitle(win)
  })

  ipcMain.on(IPC.requestClose, () => {
    windowState.forceClose = true
    getWindow()?.close()
  })
}

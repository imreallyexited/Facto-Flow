import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '../shared/ipc'
import type { FactoFlowAPI, MenuCommand } from '../shared/ipc'

const api: FactoFlowAPI = {
  openFile: () => ipcRenderer.invoke(IPC.openFile),
  readFile: (path) => ipcRenderer.invoke(IPC.readFile, path),
  saveFile: (path, contents) => ipcRenderer.invoke(IPC.saveFile, path, contents),
  saveFileAs: (defaultName, contents) =>
    ipcRenderer.invoke(IPC.saveFileAs, defaultName, contents),
  getRecentFiles: () => ipcRenderer.invoke(IPC.getRecentFiles),
  confirmUnsaved: () => ipcRenderer.invoke(IPC.confirmUnsaved),
  setDirty: (dirty) => ipcRenderer.send(IPC.setDirty, dirty),
  setTitlePath: (path) => ipcRenderer.send(IPC.setTitlePath, path),
  requestClose: () => ipcRenderer.send(IPC.requestClose),
  getVersion: () => ipcRenderer.invoke(IPC.getVersion),
  autosaveWrite: (contents) => ipcRenderer.invoke(IPC.autosaveWrite, contents),
  autosaveRead: () => ipcRenderer.invoke(IPC.autosaveRead),
  autosaveClear: () => ipcRenderer.invoke(IPC.autosaveClear),
  onMenu: (callback) => {
    const listener = (_e: Electron.IpcRendererEvent, command: MenuCommand): void =>
      callback(command)
    ipcRenderer.on(IPC.menuCommand, listener)
    return () => ipcRenderer.removeListener(IPC.menuCommand, listener)
  },
  onOpenPath: (callback) => {
    const listener = (_e: Electron.IpcRendererEvent, path: string): void => callback(path)
    ipcRenderer.on(IPC.openPath, listener)
    return () => ipcRenderer.removeListener(IPC.openPath, listener)
  }
}

contextBridge.exposeInMainWorld('factoflow', api)

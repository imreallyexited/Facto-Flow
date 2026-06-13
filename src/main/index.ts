import { app, shell, BrowserWindow, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { IPC } from '../shared/ipc'
import { buildMenu } from './menu'
import { registerIpcHandlers, windowState } from './ipcHandlers'

let mainWindow: BrowserWindow | null = null

function fflowPathFromArgv(argv: string[]): string | null {
  return argv.find((a) => a.toLowerCase().endsWith('.fflow')) ?? null
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    show: false,
    title: 'FactoFlow',
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: true,
      contextIsolation: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
    const path = fflowPathFromArgv(process.argv.slice(1))
    if (path) mainWindow?.webContents.send(IPC.openPath, path)
  })

  // Close guard: ask about unsaved changes before the window goes away.
  mainWindow.on('close', (e) => {
    if (!windowState.dirty || windowState.forceClose || !mainWindow) return
    e.preventDefault()
    void dialog
      .showMessageBox(mainWindow, {
        type: 'warning',
        buttons: ['Save', "Don't Save", 'Cancel'],
        defaultId: 0,
        cancelId: 2,
        message: 'You have unsaved changes.',
        detail: 'Do you want to save them before closing?'
      })
      .then(({ response }) => {
        if (!mainWindow) return
        if (response === 0) {
          mainWindow.webContents.send(IPC.menuCommand, 'save-then-close')
        } else if (response === 1) {
          windowState.forceClose = true
          mainWindow.close()
        }
      })
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', (_e, argv) => {
    if (!mainWindow) return
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
    const path = fflowPathFromArgv(argv.slice(1))
    if (path) mainWindow.webContents.send(IPC.openPath, path)
  })

  app.whenReady().then(() => {
    electronApp.setAppUserModelId('com.factoflow.app')

    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    registerIpcHandlers(() => mainWindow)
    buildMenu(() => mainWindow)

    createWindow()

    app.on('activate', function () {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

import { BrowserWindow, Menu, app } from 'electron'
import { IPC } from '../shared/ipc'
import type { MenuCommand } from '../shared/ipc'
import { getRecentFiles } from './recentFiles'

function send(win: BrowserWindow | null, command: MenuCommand): void {
  win?.webContents.send(IPC.menuCommand, command)
}

export function buildMenu(getWindow: () => BrowserWindow | null): void {
  const recent = getRecentFiles()

  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'File',
      submenu: [
        {
          label: 'New',
          accelerator: 'CmdOrCtrl+N',
          click: () => send(getWindow(), 'new')
        },
        {
          label: 'Open…',
          accelerator: 'CmdOrCtrl+O',
          click: () => send(getWindow(), 'open')
        },
        {
          label: 'Open Recent',
          submenu:
            recent.length > 0
              ? recent.map((path) => ({
                  label: path,
                  click: (): void => send(getWindow(), `open-recent:${path}`)
                }))
              : [{ label: 'No recent files', enabled: false }]
        },
        { type: 'separator' },
        {
          label: 'Save',
          accelerator: 'CmdOrCtrl+S',
          click: () => send(getWindow(), 'save')
        },
        {
          label: 'Save As…',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: () => send(getWindow(), 'save-as')
        },
        { type: 'separator' },
        { label: 'Exit', role: 'quit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        {
          label: 'Undo',
          accelerator: 'CmdOrCtrl+Z',
          registerAccelerator: false,
          click: () => send(getWindow(), 'undo')
        },
        {
          label: 'Redo',
          accelerator: 'CmdOrCtrl+Y',
          registerAccelerator: false,
          click: () => send(getWindow(), 'redo')
        },
        { type: 'separator' },
        {
          label: 'Duplicate',
          accelerator: 'CmdOrCtrl+D',
          registerAccelerator: false,
          click: () => send(getWindow(), 'duplicate')
        },
        {
          label: 'Delete',
          accelerator: 'Delete',
          registerAccelerator: false,
          click: () => send(getWindow(), 'delete')
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Toggle 2D / 3D',
          accelerator: 'Tab',
          registerAccelerator: false,
          click: () => send(getWindow(), 'toggle-view')
        },
        {
          label: 'Reset Camera',
          accelerator: 'CmdOrCtrl+0',
          click: () => send(getWindow(), 'reset-camera')
        },
        { type: 'separator' },
        ...(process.env.NODE_ENV === 'development' || !app.isPackaged
          ? ([{ role: 'toggleDevTools' }] as Electron.MenuItemConstructorOptions[])
          : []),
        { role: 'reload', visible: !app.isPackaged, enabled: !app.isPackaged }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Keyboard Shortcuts',
          click: () => send(getWindow(), 'shortcuts')
        }
      ]
    }
  ]

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

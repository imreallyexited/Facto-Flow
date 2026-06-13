import { create } from 'zustand'
import { useDocumentStore } from './documentStore'
import { parseDocument, serializeDocument, FflowParseError } from '../io/serialize'

interface FileState {
  currentFilePath: string | null
  dirty: boolean
}

export const useFileStore = create<FileState>()(() => ({
  currentFilePath: null,
  dirty: false
}))

const api = (): NonNullable<typeof window.factoflow> | null => window.factoflow ?? null

function markClean(path: string | null): void {
  useFileStore.setState({ currentFilePath: path, dirty: false })
  api()?.setDirty(false)
  api()?.setTitlePath(path)
  void api()?.autosaveClear()
}

function markDirty(): void {
  if (useFileStore.getState().dirty) return
  useFileStore.setState({ dirty: true })
  api()?.setDirty(true)
}

function suggestedFileName(): string {
  const name = useDocumentStore.getState().meta.name || 'layout'
  return `${name.replace(/[\\/:*?"<>|]/g, '_')}.fflow`
}

async function appVersion(): Promise<string> {
  try {
    return (await api()?.getVersion()) ?? 'dev'
  } catch {
    return 'dev'
  }
}

/** Returns true when the document was saved (false = user cancelled). */
export async function saveDocument(forceDialog = false): Promise<boolean> {
  const a = api()
  if (!a) return false
  const doc = useDocumentStore.getState().buildDocument(await appVersion())
  const json = serializeDocument(doc)
  const { currentFilePath } = useFileStore.getState()

  if (currentFilePath && !forceDialog) {
    await a.saveFile(currentFilePath, json)
    markClean(currentFilePath)
    return true
  }
  const path = await a.saveFileAs(suggestedFileName(), json)
  if (!path) return false
  markClean(path)
  return true
}

/**
 * Guards unsaved changes; returns true when it is safe to continue
 * (saved, discarded, or nothing was dirty).
 */
export async function ensureSavedOrDiscarded(): Promise<boolean> {
  const a = api()
  if (!a || !useFileStore.getState().dirty) return true
  const choice = await a.confirmUnsaved()
  if (choice === 'cancel') return false
  if (choice === 'save') return saveDocument()
  return true
}

export async function openDocumentDialog(): Promise<void> {
  const a = api()
  if (!a) return
  if (!(await ensureSavedOrDiscarded())) return
  const result = await a.openFile()
  if (!result) return
  loadFromJson(result.contents, result.path)
}

export async function openDocumentPath(path: string): Promise<void> {
  const a = api()
  if (!a) return
  if (!(await ensureSavedOrDiscarded())) return
  try {
    const contents = await a.readFile(path)
    loadFromJson(contents, path)
  } catch (err) {
    alert(`Could not open file:\n${path}\n\n${err instanceof Error ? err.message : err}`)
  }
}

export async function newDocument(): Promise<void> {
  if (!(await ensureSavedOrDiscarded())) return
  useDocumentStore.getState().newDocument()
  markClean(null)
}

function loadFromJson(json: string, path: string): void {
  try {
    const doc = parseDocument(json)
    useDocumentStore.getState().loadDocument(doc)
    markClean(path)
  } catch (err) {
    if (err instanceof FflowParseError) {
      alert(`Could not open file:\n${path}\n\n${err.message}`)
    } else {
      throw err
    }
  }
}

/** Save (if needed) and then actually close the window. */
export async function saveThenClose(): Promise<void> {
  const saved = await saveDocument()
  if (saved) api()?.requestClose()
}

const AUTOSAVE_INTERVAL_MS = 120_000
let autosaveTimer: ReturnType<typeof setInterval> | null = null

/** Restores a crashed session's autosave (if any) and starts the autosave loop. */
export async function initAutosave(): Promise<void> {
  const a = api()
  if (!a) return

  try {
    const contents = await a.autosaveRead()
    if (contents) {
      await a.autosaveClear()
      if (confirm('FactoFlow found unsaved work from your last session.\n\nRestore it?')) {
        const doc = parseDocument(contents)
        useDocumentStore.getState().loadDocument(doc)
        useFileStore.setState({ currentFilePath: null, dirty: true })
        a.setDirty(true)
        a.setTitlePath(null)
      }
    }
  } catch {
    // corrupted autosave — ignore
  }

  if (autosaveTimer) clearInterval(autosaveTimer)
  autosaveTimer = setInterval(() => {
    if (!useFileStore.getState().dirty) return
    const doc = useDocumentStore.getState().buildDocument('autosave')
    void api()?.autosaveWrite(serializeDocument(doc))
  }, AUTOSAVE_INTERVAL_MS)
}

// Anything that touches the undoable document slices marks the file dirty.
useDocumentStore.subscribe((state, prev) => {
  if (
    state.nodes !== prev.nodes ||
    state.connections !== prev.connections ||
    state.settings !== prev.settings ||
    state.meta.name !== prev.meta.name
  ) {
    markDirty()
  }
})

import { app } from 'electron'
import { existsSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

const MAX_RECENT = 10

function storePath(): string {
  return join(app.getPath('userData'), 'recent.json')
}

export function getRecentFiles(): string[] {
  try {
    const raw = readFileSync(storePath(), 'utf-8')
    const list = JSON.parse(raw)
    if (Array.isArray(list)) return list.filter((p) => typeof p === 'string' && existsSync(p))
  } catch {
    // first run or corrupted store — start fresh
  }
  return []
}

export function addRecentFile(path: string): void {
  const list = [path, ...getRecentFiles().filter((p) => p !== path)].slice(0, MAX_RECENT)
  try {
    writeFileSync(storePath(), JSON.stringify(list, null, 2), 'utf-8')
  } catch {
    // non-fatal
  }
}

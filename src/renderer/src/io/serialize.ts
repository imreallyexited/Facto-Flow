import type { FflowDocument } from '@shared/document'
import { migrateDocument } from './migrate'

export function serializeDocument(doc: FflowDocument): string {
  return JSON.stringify(doc, null, 2)
}

export class FflowParseError extends Error {}

export function parseDocument(json: string): FflowDocument {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new FflowParseError('Not a valid .fflow file (broken JSON).')
  }
  if (typeof raw !== 'object' || raw === null || !('formatVersion' in raw)) {
    throw new FflowParseError('Not a valid .fflow file (missing formatVersion).')
  }
  return migrateDocument(raw as Record<string, unknown>)
}

import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { useDocumentStore } from '../store/documentStore'
import { useUiStore } from '../store/uiStore'

/**
 * With `frameloop="demand"` the canvas only repaints when something requests a
 * frame. Any document/UI change (e.g. toggling dimensions off, editing, delete)
 * must therefore explicitly invalidate, or the previous frame lingers on screen.
 */
export function FrameInvalidator(): null {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const unsubDoc = useDocumentStore.subscribe(() => invalidate())
    const unsubUi = useUiStore.subscribe(() => invalidate())
    return () => {
      unsubDoc()
      unsubUi()
    }
  }, [invalidate])
  return null
}

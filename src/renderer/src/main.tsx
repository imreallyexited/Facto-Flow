import './assets/app.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { configureTextBuilder } from 'troika-three-text'
import App from './App'

// Build SDF text on the main thread: label volume is tiny, and this avoids
// blob-worker CSP issues in the packaged app.
configureTextBuilder({ useWorker: false })
import { useDocumentStore } from './store/documentStore'
import { useUiStore } from './store/uiStore'

if (import.meta.env.DEV) {
  // Debug handles for dev tooling; stripped from production builds.
  Object.assign(window, { __documentStore: useDocumentStore, __uiStore: useUiStore })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)

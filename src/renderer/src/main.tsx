import './assets/app.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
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

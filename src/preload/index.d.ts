import type { FactoFlowAPI } from '../shared/ipc'

declare global {
  interface Window {
    factoflow?: FactoFlowAPI
  }
}

export {}

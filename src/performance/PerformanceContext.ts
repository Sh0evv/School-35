import { createContext, useContext } from 'react'

export type PerformanceMode = 'standard' | 'eco'

export type PerformanceContextValue = {
  mode: PerformanceMode
  selectedMode: PerformanceMode
  prefersReducedMotion: boolean
  setMode: (mode: PerformanceMode) => void
}

export const PerformanceContext = createContext<PerformanceContextValue | null>(null)

export function usePerformanceMode() {
  const context = useContext(PerformanceContext)
  if (!context) throw new Error('usePerformanceMode must be used inside PerformanceProvider')
  return context
}

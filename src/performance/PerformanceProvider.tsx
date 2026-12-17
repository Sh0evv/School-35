import { type PropsWithChildren, useCallback, useEffect, useMemo, useState } from 'react'
import { PerformanceContext, type PerformanceMode } from './PerformanceContext'

const storageKey = 'school35-performance-mode'

function getInitialMode(): PerformanceMode {
  const saved = localStorage.getItem(storageKey)
  if (saved === 'standard' || saved === 'eco') return saved
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'eco' : 'standard'
}

export function PerformanceProvider({ children }: PropsWithChildren) {
  const [selectedMode, setSelectedMode] = useState<PerformanceMode>(getInitialMode)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const mode: PerformanceMode = prefersReducedMotion ? 'eco' : selectedMode
  useEffect(() => {
    document.documentElement.dataset.performance = mode
    return () => { delete document.documentElement.dataset.performance }
  }, [mode])

  const setMode = useCallback((nextMode: PerformanceMode) => {
    setSelectedMode(nextMode)
    localStorage.setItem(storageKey, nextMode)
  }, [])

  const value = useMemo(() => ({ mode, selectedMode, prefersReducedMotion, setMode }), [mode, selectedMode, prefersReducedMotion, setMode])
  return <PerformanceContext.Provider value={value}>{children}</PerformanceContext.Provider>
}

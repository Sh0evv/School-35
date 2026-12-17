
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'

import { Header } from './components/Header'
import { HeroSection } from './components/HeroSection'
import { HistoryTimeline } from './components/HistoryTimeline'
import { LegacySection } from './components/LegacySection'
import { PhotoGallery } from './components/PhotoGallery'
import { StemSection } from './components/StemSection'
import { TributeSection } from './components/TributeSection'

import { sectionIds } from './data/content'
import { usePerformanceMode } from './performance/PerformanceContext'
import { PerformanceProvider } from './performance/PerformanceProvider'

const MemoHeroSection = memo(HeroSection)
const MemoHistoryTimeline = memo(HistoryTimeline)
const MemoLegacySection = memo(LegacySection)
const MemoStemSection = memo(StemSection)
const MemoPhotoGallery = memo(PhotoGallery)
const MemoTributeSection = memo(TributeSection)

function AppContent() {
  const { mode } = usePerformanceMode()

  const [isPresenting, setIsPresenting] = useState(false)
  const [sectionIndex, setSectionIndex] = useState(0)

  const sectionIndexRef = useRef(0)

  const goTo = useCallback((index: number) => {
    const bounded = Math.max(0, Math.min(sectionIds.length - 1, index))

    sectionIndexRef.current = bounded
    setSectionIndex(bounded)

    document
      .getElementById(sectionIds[bounded])
      ?.scrollIntoView({
        behavior: mode === 'eco' ? 'auto' : 'smooth',
      })
  }, [mode])

  const togglePresentation = useCallback(async () => {
    if (!document.fullscreenElement) {
      try {
        await document.documentElement.requestFullscreen()
        setIsPresenting(true)
      } catch {
        // Browser may deny fullscreen
      }
    } else {
      await document.exitFullscreen()
      setIsPresenting(false)
    }
  }, [])

  useEffect(() => {
    const onFullscreen = () => {
      setIsPresenting(Boolean(document.fullscreenElement))
    }

    const onKey = (event: KeyboardEvent) => {
      if (!isPresenting) return

      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowRight' ||
        event.key === 'PageDown'
      ) {
        event.preventDefault()
        goTo(sectionIndexRef.current + 1)
      }

      if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowLeft' ||
        event.key === 'PageUp'
      ) {
        event.preventDefault()
        goTo(sectionIndexRef.current - 1)
      }

      if (event.key === 'Escape') {
        setIsPresenting(false)
      }
    }

    document.addEventListener('fullscreenchange', onFullscreen)
    window.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreen)
      window.removeEventListener('keydown', onKey)
    }
  }, [goTo, isPresenting])

  useEffect(() => {
    if (!isPresenting) return

    let locked = false
    let unlockTimer: number | undefined

    const onWheel = (event: WheelEvent) => {
      event.preventDefault()

      if (locked || Math.abs(event.deltaY) < 16) return

      locked = true

      goTo(
        sectionIndexRef.current + (event.deltaY > 0 ? 1 : -1)
      )

      unlockTimer = window.setTimeout(() => {
        locked = false
      }, mode === 'eco' ? 350 : 850)
    }

    window.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      window.removeEventListener('wheel', onWheel)

      if (unlockTimer !== undefined) {
        window.clearTimeout(unlockTimer)
      }
    }
  }, [goTo, isPresenting, mode])

  return (
    <MotionConfig reducedMotion={mode === 'eco' ? 'always' : 'user'}>
      <div
        className={`app ${
          isPresenting ? 'presentation-mode' : ''
        } ${
          mode === 'eco' ? 'eco-mode' : 'standard-mode'
        }`}
      >
        <Header
          isPresenting={isPresenting}
          onTogglePresentation={togglePresentation}
        />

        <main>
          <MemoHeroSection />
          <MemoHistoryTimeline />
          <MemoLegacySection />
          <MemoStemSection />
          <MemoPhotoGallery />
          <MemoTributeSection />
        </main>

        {isPresenting && (
          <div className="presentation-progress" aria-hidden="true">
            <span>
              {String(sectionIndex + 1).padStart(2, '0')}
            </span>

            <i>
              <b
                style={{
                  width: `${
                    ((sectionIndex + 1) / sectionIds.length) * 100
                  }%`,
                }}
              />
            </i>

            <span>
              {String(sectionIds.length).padStart(2, '0')}
            </span>
          </div>
        )}
      </div>
    </MotionConfig>
  )
}

export default function App() {
  return (
    <PerformanceProvider>
      <AppContent />
    </PerformanceProvider>
  )
}

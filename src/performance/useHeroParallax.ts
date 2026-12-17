import { useEffect, useRef } from 'react'

export function useHeroParallax(enabled: boolean) {
  const sectionRef = useRef<HTMLElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const layer = layerRef.current
    if (!section || !layer || !enabled) {
      if (layer) layer.style.transform = 'translate3d(0, 0, 0)'
      return
    }

    let frame = 0
    let sectionTop = section.offsetTop
    let sectionHeight = section.offsetHeight
    const measure = () => {
      sectionTop = section.offsetTop
      sectionHeight = section.offsetHeight
    }
    const update = () => {
      frame = 0
      const progress = Math.min(1, Math.max(0, (window.scrollY - sectionTop) / Math.max(1, sectionHeight)))
      layer.style.transform = `translate3d(0, ${Math.round(progress * 120)}px, 0)`
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        layer.classList.add('parallax-active')
        window.addEventListener('scroll', onScroll, { passive: true })
        onScroll()
      } else {
        layer.classList.remove('parallax-active')
        window.removeEventListener('scroll', onScroll)
      }
    })
    const resizeObserver = new ResizeObserver(() => { measure(); onScroll() })
    observer.observe(section)
    resizeObserver.observe(section)
    return () => {
      observer.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
      layer.classList.remove('parallax-active')
      layer.style.transform = 'translate3d(0, 0, 0)'
    }
  }, [enabled])

  return { sectionRef, layerRef }
}

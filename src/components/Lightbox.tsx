import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { galleryImages } from '../data/content'
import { OptimizedImage } from './OptimizedImage'

type LightboxProps = { index: number | null; onClose: () => void; onChange: (index: number) => void }

export function Lightbox({ index, onClose, onChange }: LightboxProps) {
  const { t, i18n } = useTranslation()
  const touchStart = useRef(0)
  useEffect(() => {
    if (index === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onChange((index + 1) % galleryImages.length)
      if (event.key === 'ArrowLeft') onChange((index - 1 + galleryImages.length) % galleryImages.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, onChange, onClose])
  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div className="lightbox" role="dialog" aria-modal="true" aria-label={t('gallery.open')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} onTouchStart={(e) => { touchStart.current = e.touches[0].clientX }} onTouchEnd={(e) => { const delta = e.changedTouches[0].clientX - touchStart.current; if (Math.abs(delta) > 45) onChange((index + (delta < 0 ? 1 : -1) + galleryImages.length) % galleryImages.length) }}>
          <button className="lightbox-close" onClick={onClose} aria-label={t('ui.close')}><X /></button>
          <button className="lightbox-arrow left" onClick={(e) => { e.stopPropagation(); onChange((index - 1 + galleryImages.length) % galleryImages.length) }} aria-label={t('ui.previous')}><ChevronLeft /></button>
          <motion.figure key={index} initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()}>
            <OptimizedImage src={galleryImages[index].src} webpSrcSet={galleryImages[index].webpSrcSet} sizes="90vw" width={galleryImages[index].width} height={galleryImages[index].height} alt={i18n.language === 'ru' ? galleryImages[index].altRu : galleryImages[index].altTg} decoding="async" />
            <figcaption>{galleryImages[index].source} · {String(index + 1).padStart(2, '0')} / {String(galleryImages.length).padStart(2, '0')}</figcaption>
          </motion.figure>
          <button className="lightbox-arrow right" onClick={(e) => { e.stopPropagation(); onChange((index + 1) % galleryImages.length) }} aria-label={t('ui.next')}><ChevronRight /></button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

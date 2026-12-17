import { Maximize2 } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { lazy, Suspense, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { galleryImages } from '../data/content'
import { OptimizedImage } from './OptimizedImage'

const Lightbox = lazy(async () => ({ default: (await import('./Lightbox')).Lightbox }))

export function PhotoGallery() {
  const { t, i18n } = useTranslation()
  const reduced = useReducedMotion()
  const [active, setActive] = useState<number | null>(null)
  const closeLightbox = useCallback(() => setActive(null), [])
  return (
    <section id="gallery" className="gallery section-pad">
      <div className="section-heading"><p className="eyebrow">{t('gallery.eyebrow')}</p><h2>{t('gallery.title')}</h2></div>
      <div className="gallery-grid">
        {galleryImages.map((image, index) => (
          <motion.button key={image.src} className={`gallery-item gallery-item-${index + 1}`} onClick={() => setActive(index)} initial={{ opacity: 0, y: reduced ? 0 : 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ delay: reduced ? 0 : index * .08 }} aria-label={`${t('gallery.open')}: ${i18n.language === 'ru' ? image.altRu : image.altTg}`}>
            <OptimizedImage src={image.src} webpSrcSet={image.webpSrcSet} sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 34vw" width={image.width} height={image.height} alt="" loading="lazy" decoding="async" />
            <span className="gallery-overlay"><small>{String(index + 1).padStart(2, '0')}</small><Maximize2 /></span>
          </motion.button>
        ))}
      </div>
      {active !== null && <Suspense fallback={null}><Lightbox index={active} onClose={closeLightbox} onChange={setActive} /></Suspense>}
    </section>
  )
}

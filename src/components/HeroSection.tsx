import { ArrowDown } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { usePerformanceMode } from '../performance/PerformanceContext'
import { useHeroParallax } from '../performance/useHeroParallax'
import { OptimizedImage } from './OptimizedImage'

export function HeroSection() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const { mode } = usePerformanceMode()
  const { sectionRef, layerRef } = useHeroParallax(mode === 'standard' && !reduced)
  const reveal = { hidden: { opacity: 0, y: reduced ? 0 : 30 }, show: { opacity: 1, y: 0 } }

  return (
    <section id="home" className="hero" ref={sectionRef}>
      <div className="hero-paper" aria-hidden="true" />
      <motion.div className="hero-copy" initial="hidden" animate="show" transition={{ staggerChildren: 0.14, delayChildren: 0.15 }}>
        <motion.p variants={reveal} className="eyebrow">{t('hero.eyebrow')}</motion.p>
        <motion.div variants={reveal} className="hero-title-wrap">
          <h1><span>{t('hero.school')}</span><strong>№35</strong></h1>
          <div className="title-rule" />
        </motion.div>
        <motion.p variants={reveal} className="hero-motto">{t('hero.motto')}</motion.p>
        <motion.p variants={reveal} className="hero-named">{t('hero.named')}</motion.p>
        <motion.a variants={reveal} className="text-link" href="#history">{t('hero.explore')} <ArrowDown aria-hidden="true" /></motion.a>
      </motion.div>
      <motion.div className="hero-image-stage" initial={{ x: reduced ? 0 : 54 }} animate={{ x: 0 }} transition={{ duration: reduced ? 0 : .8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}>
        <div className="hero-parallax-layer" ref={layerRef}>
        <div className="image-frame hero-main-image">
          <OptimizedImage
            src="/images/stem-opening.jpg"
            webpSrcSet="/images/stem-opening-640.webp 640w, /images/stem-opening-1280.webp 1280w, /images/stem-opening-2048.webp 2048w"
            sizes="(max-width: 900px) 100vw, 52vw"
            width="2048"
            height="1365"
            alt="Мактаби №35 дар рӯзи ифтитоҳи озмоишгоҳи STEM"
            fetchPriority="high"
            decoding="async"
          />
          <span className="photo-credit">© Вазорати маориф ва илми ҶТ</span>
        </div>
        <div className="archive-card">
          <span className="archive-index">35 / DSH</span>
          <p>{t('hero.archival')}</p>
        </div>
        <div className="hero-number" aria-hidden="true">35</div>
        </div>
      </motion.div>
      <div className="scroll-marker" aria-hidden="true"><span>SCROLL</span><i /></div>
    </section>
  )
}

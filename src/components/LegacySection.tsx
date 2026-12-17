import { ArrowUpRight } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

export function LegacySection() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const roles = t('legacy.roles', { returnObjects: true }) as string[]
  return (
    <section id="legacy" className="legacy section-pad">
      <div className="legacy-grid">
        <motion.div className="legacy-portrait" initial={{ opacity: 0, rotate: reduced ? 0 : -2 }} whileInView={{ opacity: 1, rotate: 0 }} viewport={{ once: true }}>
          <div className="portrait-mat">
            <img src="/images/yusufbekov.jpg" width="183" height="275" alt="Рустамбек Юсуфбеков" loading="lazy" decoding="async" />
          </div>
          <span className="portrait-label">АРХИВ · 1923—2007</span>
        </motion.div>
        <div className="legacy-copy">
          <p className="eyebrow light">{t('legacy.eyebrow')}</p>
          <h2>{t('legacy.title')}</h2>
          <p className="legacy-years">{t('legacy.years')}</p>
          <blockquote>“{t('legacy.quote')}”</blockquote>
          <p className="legacy-bio">{t('legacy.bio')}</p>
          <ul>{roles.map((role, index) => <li key={role}><span>0{index + 1}</span>{role}</li>)}</ul>
          <a className="source-link" href="https://kmt.tj/suhane-chand-az-professor-rustambek-ju/" target="_blank" rel="noreferrer">Китобхонаи миллии Тоҷикистон <ArrowUpRight /></a>
        </div>
      </div>
    </section>
  )
}

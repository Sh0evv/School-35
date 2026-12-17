import { ArrowUp } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { sourceLinks } from '../data/content'

export function TributeSection() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  return (
    <>
      <section id="tribute" className="tribute">
        <div className="tribute-bg" />
        <motion.div className="tribute-copy" initial={{ opacity: 0, y: reduced ? 0 : 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .5 }}>
          <span className="tribute-ornament" aria-hidden="true">✦</span>
          <h2>{t('tribute.line')}</h2>
          <p>{t('tribute.sign')}</p>
          <a href="#home">{t('tribute.revisit')} <ArrowUp /></a>
        </motion.div>
      </section>
      <footer>
        <div><strong>МАКТАБИ №35</strong><p>{t('footer.rights')}</p></div>
        <div className="footer-sources"><span>{t('footer.sources')}</span>{sourceLinks.map((source) => <a href={source.href} target="_blank" rel="noreferrer" key={source.href}>{source.label}</a>)}</div>
      </footer>
    </>
  )
}

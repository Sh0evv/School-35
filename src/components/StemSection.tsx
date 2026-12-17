import { Atom, Beaker, Bot, Box, CircuitBoard, Dna, Ruler } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

const icons = [Atom, Beaker, Dna, Bot, Ruler, Box, CircuitBoard]

export function StemSection() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const subjects = t('stem.subjects', { returnObjects: true }) as string[]
  return (
    <section id="stem" className="stem section-pad">
      <div className="stem-orbit orbit-one" aria-hidden="true" /><div className="stem-orbit orbit-two" aria-hidden="true" />
      <div className="stem-intro">
        <div><p className="eyebrow mint">{t('stem.eyebrow')}</p><h2>{t('stem.title')}</h2></div>
        <div><p className="stem-lead">{t('stem.lead')}</p><p className="stem-body">{t('stem.body')}</p></div>
      </div>
      <div className="subject-ribbon">
        {subjects.map((subject, index) => {
          const Icon = icons[index]
          return <motion.div key={subject} className="subject-item" initial={{ opacity: 0, y: reduced ? 0 : 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: reduced ? 0 : index * 0.07 }}><Icon aria-hidden="true" /><span>{subject}</span></motion.div>
        })}
      </div>
      <div className="stem-feature">
        <div className="stem-photo"><img src="/images/unesco-7997.jpg" width="610" height="342" alt="Барномаи ЮНЕСКО оид ба таълими STEM" loading="lazy" decoding="async" /><span>UNESCO · DUSHANBE · 2026</span></div>
        <div className="stem-event"><time>{t('stem.event')}</time><h3>{t('stem.eventTitle')}</h3><p>{t('stem.eventBody')}</p><strong aria-label="47 participants">47</strong></div>
      </div>
    </section>
  )
}

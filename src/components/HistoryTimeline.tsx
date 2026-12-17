import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

export function HistoryTimeline() {
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const items = [
    { year: '1982', title: t('history.y1982'), body: t('history.d1982') },
    { year: '2014', title: t('history.y2014'), body: t('history.d2014') },
    { year: '2026', title: t('history.y2026'), body: t('history.d2026') },
  ]
  return (
    <section id="history" className="history section-pad">
      <div className="section-heading split-heading">
        <div><p className="eyebrow">{t('history.eyebrow')}</p><h2>{t('history.title')}</h2></div>
        <p>{t('history.intro')}</p>
      </div>
      <div className="timeline">
        <motion.div className="timeline-line" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: reduced ? 0 : 1.4, ease: 'easeOut' }} />
        {items.map((item, index) => (
          <motion.article className="timeline-item" key={item.year} initial={{ opacity: 0, y: reduced ? 0 : 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: reduced ? 0 : index * 0.16 }}>
            <span className="timeline-dot" />
            <time>{item.year}</time>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </motion.article>
        ))}
      </div>
      <p className="history-note">* 1982 — ҳуҷҷатан тасдиқшуда; соли таъсис нест.</p>
    </section>
  )
}

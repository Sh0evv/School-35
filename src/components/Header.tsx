import { Expand, Gauge, Leaf, Minimize, Presentation, Zap } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { PerformanceMode } from '../performance/PerformanceContext'

type HeaderProps = {
  isPresenting: boolean
  onTogglePresentation: () => void
  performanceMode: PerformanceMode
  onPerformanceModeChange: (mode: PerformanceMode) => void
}

export function Header({ isPresenting, onTogglePresentation, performanceMode, onPerformanceModeChange }: HeaderProps) {
  const { t, i18n } = useTranslation()
  const settingsRef = useRef<HTMLDetailsElement>(null)
  const changeLanguage = (lng: 'tg' | 'ru') => {
    void i18n.changeLanguage(lng)
    localStorage.setItem('school35-language', lng)
    document.documentElement.lang = lng
  }

  return (
    <header className="site-header" aria-label="Main navigation">
      <a className="brand school-wordmark" href="#home" aria-label="Мактаби №35 — саҳифаи асосӣ">
        <strong>МАКТАБИ №35</strong>
      </a>
      {!isPresenting && (
        <nav className="desktop-nav" aria-label="Sections">
          <a href="#history">{t('nav.history')}</a>
          <a href="#stem">{t('nav.stem')}</a>
          <a href="#gallery">{t('nav.gallery')}</a>
        </nav>
      )}
      <div className="header-actions">
        <div className="language-switcher" aria-label="Language">
          <button className={i18n.language === 'tg' ? 'active' : ''} onClick={() => changeLanguage('tg')}>TJ</button>
          <span>/</span>
          <button className={i18n.language === 'ru' ? 'active' : ''} onClick={() => changeLanguage('ru')}>RU</button>
        </div>
         
        <button className="icon-button presentation-button" onClick={onTogglePresentation} aria-label={isPresenting ? t('ui.exit') : t('ui.fullscreen')} title={t('nav.present')}>
          {isPresenting ? <Minimize /> : <><Presentation className="presentation-icon" /><Expand className="expand-icon" /></>}
        </button>
      </div>
    </header>
  )
}

import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import symbol from './assets/blong-isotipo.svg'
import CosmicLogo from './CosmicLogo.jsx'
import PlaytestPortfolio from './PlaytestPortfolio.jsx'
import playtests from './data/playtests.js'
import { content } from './content.js'
import './styles.css'

const acceptedPlaytests = playtests.filter(({ participationStatus }) =>
  ['accepted', 'active', 'completed'].includes(participationStatus),
)

function initialLanguage() {
  try {
    const saved = localStorage.getItem('blong-language')
    if (saved === 'en' || saved === 'es') return saved
  } catch { /* The switch also works without browser storage. */ }
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

function currentView() {
  const hash = window.location.hash.slice(1)
  return hash === 'games' || hash === 'testing' || hash.startsWith('testing/') ? hash : 'home'
}

function Home({ t, headingRef, paused, onPause }) {
  const [engaged, setEngaged] = useState(false)
  const [entering, setEntering] = useState('')
  const links = [
    ['games', t.gamesCardKicker, t.games, t.gamesCardDescription],
    ['testing', t.testingCardKicker, t.testing, t.testingCardDescription],
  ]

  useEffect(() => {
    if (!entering) return
    const timer = window.setTimeout(() => { window.location.hash = entering }, 430)
    const cancel = () => setEntering('')
    window.addEventListener('hashchange', cancel)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('hashchange', cancel)
    }
  }, [entering])

  function enter(event) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    event.preventDefault()
    if (!entering) setEntering(event.currentTarget.hash)
  }

  const highlight = {
    onPointerEnter: event => { if (event.pointerType === 'mouse') setEngaged(true) },
    onPointerLeave: () => setEngaged(false),
    onFocus: event => setEngaged(event.target.matches(':focus-visible')),
    onBlur: () => setEngaged(false),
  }

  return (
    <div className="home-view" data-paused={paused} data-engaged={engaged} data-entering={!!entering}>
      <div className="home-content">
        <h1 className="home-logo" ref={headingRef} tabIndex={-1}
          onPointerEnter={highlight.onPointerEnter} onPointerLeave={highlight.onPointerLeave}>
          <CosmicLogo engaged={engaged || !!entering} entering={!!entering} paused={paused} />
        </h1>
        <div className="home-tiles">
          {links.map(([id, kicker, title, description]) => (
            <a className="app-tile" href={`#${id}`} key={id} data-selected={entering === `#${id}`}
              {...highlight} onClick={enter}>
              <span className="tile-kicker">{kicker}</span>
              <span className="tile-art" aria-hidden="true" />
              <span className="tile-copy">
                <span className="tile-title">{title}</span>
                <span className="tile-description">{description}</span>
              </span>
              <span className="tile-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12h16m-7-7 7 7-7 7" />
                </svg>
              </span>
            </a>
          ))}
        </div>
      </div>
      <div className="shell motion-controls">
        <button type="button" className="motion" onClick={onPause}>
          {paused ? t.play : t.pause}
        </button>
      </div>
    </div>
  )
}

function App() {
  const [paused, setPaused] = useState(false)
  const [language, setLanguage] = useState(initialLanguage)
  const [view, setView] = useState(currentView)
  const headingRef = useRef(null)
  const previousView = useRef(view)
  const t = content[language]

  useEffect(() => {
    const updateView = () => setView(currentView())
    window.addEventListener('hashchange', updateView)
    return () => window.removeEventListener('hashchange', updateView)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    const selectedPlaytest = acceptedPlaytests.find(({ id }) => view === `testing/${encodeURIComponent(id)}`)
    const viewTitle = selectedPlaytest?.title ?? (view.startsWith('testing') ? t.testingTitle : t.games)
    document.title = view === 'home' ? 'Blong Games' : `${viewTitle} · Blong Games`
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.description)
    try { localStorage.setItem('blong-language', language) } catch { /* Storage is optional. */ }
  }, [language, t, view])

  useEffect(() => {
    if (previousView.current === view) return
    const fromPortfolio = previousView.current.startsWith('testing')
    previousView.current = view
    if (fromPortfolio && view.startsWith('testing')) return
    window.scrollTo(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }, [view])

  return (
    <div className="app">
      <a className="skip" href="#main-content" onClick={(event) => {
        event.preventDefault()
        document.getElementById('main-content')?.focus()
      }}>{t.skip}</a>
      <header className="site-header">
        <div className="shell header-inner">
          <a className="brand" href="#home" aria-label={`Blong Games · ${t.home}`}>
            <img src={symbol} alt="" width="31" height="31" />
            <span>BLONG GAMES</span>
          </a>
          <div className="language-switch" role="group" aria-label={t.language}>
            {[['en', 'English'], ['es', 'Español']].map(([code, name]) => (
              <button key={code} type="button" lang={code} aria-label={name}
                aria-pressed={language === code} onClick={() => setLanguage(code)}>{code.toUpperCase()}</button>
            ))}
          </div>
        </div>
      </header>
      <main id="main-content" className="app-main" tabIndex={-1}>
        {view === 'home' ? (
          <Home t={t} headingRef={headingRef} paused={paused} onPause={() => setPaused(!paused)} />
        ) : (
          <div className="shell detail-view">
            {!view.startsWith('testing/') && <a className="back-link" href="#home"><span aria-hidden="true">←</span>{t.back}</a>}
            {view === 'games' ? (
              <div className="development-view">
                <span className="development-mark" aria-hidden="true"><i /></span>
                <h1 ref={headingRef} tabIndex={-1}>{t.development}</h1>
              </div>
            ) : (
              <div className="testing-view" data-paused={paused}>
                {!view.startsWith('testing/') && <div className="view-heading">
                  <h1 ref={headingRef} tabIndex={-1}>{t.testingTitle}</h1>
                  <p>{t.testingIntro}</p>
                  <p className="nda-experience">
                    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <rect x="4.5" y="10" width="15" height="11" rx="2.5" />
                      <path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14.5v2" />
                    </svg>
                    {t.ndaExperience}
                  </p>
                </div>}
                <PlaytestPortfolio language={language} playtests={acceptedPlaytests} />
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)

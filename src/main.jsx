import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import logo from './assets/blong-logo-dark.png'
import symbol from './assets/blong-isotipo.svg'
import gamesCardArt from './assets/games-card-art.svg'
import testingCardArt from './assets/testing-card-art.svg'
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

function OrbitField({ paused }) {
  return (
    <div className="orbit-field" aria-hidden="true">
      <svg className={paused ? 'orbits paused' : 'orbits'} viewBox="0 0 920 440" fill="none">
        <g transform="rotate(-16 460 220)">
          <ellipse cx="460" cy="220" rx="410" ry="91" />
          <ellipse cx="460" cy="220" rx="365" ry="67" />
          <ellipse cx="460" cy="220" rx="310" ry="48" strokeDasharray="2 9" />
        </g>
        <circle className="satellite" r="3.5" />
      </svg>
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
    const viewTitle = selectedPlaytest?.title ?? (view.startsWith('testing') ? t.testing : t.games)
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
          <div className="home-view">
            <OrbitField paused={paused} />
            <div className="home-content">
              <h1 className="home-logo" ref={headingRef} tabIndex={-1}>
                <img src={logo} alt="Blong Games" width="1800" height="554" />
              </h1>
              <div className="home-tiles">
                <a className="app-tile" href="#games">
                  <img className="tile-art" src={gamesCardArt} alt="" width="1200" height="800" decoding="async" />
                  <span className="tile-top">
                    <span className="tile-kicker">{t.gamesCardKicker}</span>
                    <span className="tile-arrow" aria-hidden="true">↗</span>
                  </span>
                  <span className="tile-copy">
                    <span className="tile-title">{t.games}</span>
                    <span className="tile-description">{t.gamesCardDescription}</span>
                  </span>
                </a>
                <a className="app-tile app-tile-testing" href="#testing">
                  <img className="tile-art" src={testingCardArt} alt="" width="1200" height="800" decoding="async" />
                  <span className="tile-top">
                    <span className="tile-kicker">{t.testingCardKicker}</span>
                    <span className="tile-arrow" aria-hidden="true">↗</span>
                  </span>
                  <span className="tile-copy">
                    <span className="tile-title">{t.testing}</span>
                    <span className="tile-description">{t.testingCardDescription}</span>
                  </span>
                </a>
              </div>
            </div>
            <div className="shell motion-controls">
              <button type="button" className="motion" onClick={() => setPaused(!paused)}>
                {paused ? t.play : t.pause}
              </button>
            </div>
          </div>
        ) : (
          <div className="shell detail-view">
            {!view.startsWith('testing/') && <a className="back-link" href="#home"><span aria-hidden="true">←</span>{t.back}</a>}
            {view === 'games' ? (
              <div className="development-view">
                <span className="development-mark" aria-hidden="true"><i /></span>
                <h1 ref={headingRef} tabIndex={-1}>{t.development}</h1>
              </div>
            ) : (
              <div className="testing-view">
                {!view.startsWith('testing/') && <div className="view-heading">
                  <h1 ref={headingRef} tabIndex={-1}>{t.testing}</h1>
                  <p>{t.testingIntro}</p>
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


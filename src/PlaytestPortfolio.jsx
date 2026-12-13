import { useEffect, useRef, useState } from 'react'
import defaultPlaytests from './data/playtests'
import { genreNames, localizeGenre } from './taxonomy.js'
import './portfolio.css'

const labels = {
  en: {
    playtesting: 'Playtesting',
    attribution: 'I accessed these playtests through Player.gg.',
    statuses: { active: 'In progress', completed: 'Completed' },
    view: 'View details',
    viewGame: (title) => `View details for ${title}`,
    back: 'Back to testing',
    search: 'Search playtests',
    searchPlaceholder: 'Search by game or studio',
    all: 'All',
    production: 'Production type',
    reset: 'Clear filters',
    clear: 'Clear search',
    results: (count) => `${count} ${count === 1 ? 'playtest' : 'playtests'}`,
    noResults: 'No playtests match these filters.',
    empty: 'Playtest portfolio coming soon.',
    notFound: 'Playtest not found',
    notFoundDescription: 'This playtest is not available in the portfolio.',
    about: 'About the game',
    aboutCommunity: 'About the community',
    information: 'Game information',
    informationCommunity: 'Community information',
    studio: 'Studio',
    organization: 'Organization',
    platforms: 'Platforms',
    genres: 'Genres',
    features: 'Features',
    release: 'Release date',
    playtestPeriod: 'Playtest window',
    gallery: 'Images',
    image: (title, index) => `${title} — image ${index + 1}`,
    showImage: (index, total) => `Show image ${index + 1} of ${total}`,
    imageUnavailable: 'Image unavailable',
    trailer: 'Trailer',
    playTrailer: (title) => `Play the trailer for ${title}`,
    videoUnavailable: 'This video is unavailable. You can watch it on Steam using the official link.',
    officialLinks: 'Official links',
    website: 'Official website',
  },
  es: {
    playtesting: 'Playtesting',
    attribution: 'Accedí a estos playtests a través de Player.gg.',
    statuses: { active: 'En curso', completed: 'Finalizado' },
    view: 'Ver ficha',
    viewGame: (title) => `Ver ficha de ${title}`,
    back: 'Volver a testing',
    search: 'Buscar playtests',
    searchPlaceholder: 'Buscar por juego o estudio',
    all: 'Todos',
    production: 'Tipo de producción',
    reset: 'Limpiar filtros',
    clear: 'Borrar búsqueda',
    results: (count) => `${count} ${count === 1 ? 'playtest' : 'playtests'}`,
    noResults: 'No hay playtests que coincidan con estos filtros.',
    empty: 'Próximamente: portfolio de playtests.',
    notFound: 'Playtest no encontrado',
    notFoundDescription: 'Este playtest no está disponible en el portfolio.',
    about: 'Sobre el juego',
    aboutCommunity: 'Sobre la comunidad',
    information: 'Información del juego',
    informationCommunity: 'Información de la comunidad',
    studio: 'Estudio',
    organization: 'Organización',
    platforms: 'Plataformas',
    genres: 'Géneros',
    features: 'Características',
    release: 'Fecha de lanzamiento',
    playtestPeriod: 'Fechas del playtest',
    gallery: 'Imágenes',
    image: (title, index) => `${title} — imagen ${index + 1}`,
    showImage: (index, total) => `Ver imagen ${index + 1} de ${total}`,
    imageUnavailable: 'Imagen no disponible',
    trailer: 'Tráiler',
    playTrailer: (title) => `Ver el tráiler de ${title}`,
    videoUnavailable: 'El video no está disponible. Podés verlo en Steam desde el enlace oficial.',
    officialLinks: 'Enlaces oficiales',
    website: 'Sitio oficial',
  },
}

function localized(value, language, fallback = '') {
  if (typeof value === 'string' || Array.isArray(value)) return value
  return value?.[language] ?? value?.en ?? value?.es ?? fallback
}

function safeHttpsUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

function detailId() {
  if (typeof window === 'undefined' || !window.location.hash.startsWith('#testing/')) return null
  const value = window.location.hash.slice('#testing/'.length)
  try { return decodeURIComponent(value) } catch { return value }
}

function normalized(value) {
  return String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}


function PortfolioImage({ src, alt = '', className = '', unavailable, ...props }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return <div className={`pf-image-fallback ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined}>{src ? unavailable : null}</div>
  }
  return <img className={className} src={src} alt={alt} onError={() => setFailed(true)} decoding="async" {...props} />
}

function Participation({ value, text }) {
  const status = text.statuses[value]
  return (
    <div className="pf-participation">
      <span className="pf-playtesting">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M8 6h8c3 0 4 2 5 7l.6 3c.5 3-2.2 4-4 2L15 15.5H9L6.4 18c-1.8 2-4.5 1-4-2l.6-3c1-5 2-7 5-7Z" />
          <path d="M6 11h4m-2-2v4m7-3h.1m2 2h.1" />
        </svg>
        {text.playtesting}
      </span>
      {status && <span className={`pf-status pf-status--${value}`}>{status}</span>}
    </div>
  )
}

function ProductionFilter({ value, onChange, text }) {
  const options = [
    ['', text.all, <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />],
    ['Indie', 'Indie', <path d="M10 4c0 5 3 9 8 9-5 0-8 3-8 8 0-5-3-8-8-8 5 0 8-4 8-9Zm8-2v6m-3-3h6" />],
    ['AAA', 'AAA', <path d="m3 6 5 5 4-7 4 7 5-5-2 11H5zM6 20h12" />],
  ]
  return (
    <div className="pf-production" role="group" aria-label={text.production}>
      {options.map(([id, label, icon]) => (
        <button type="button" key={id} aria-pressed={value === id} onClick={() => onChange(id)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">{icon}</svg>
          {label}
        </button>
      ))}
    </div>
  )
}

function PlaytestCard({ playtest, text, linkRef }) {
  const image = safeHttpsUrl(playtest.imageUrl)
  return (
    <article className="pf-card" aria-labelledby={`pf-card-${playtest.id}`}>
      <PortfolioImage key={image} className="pf-card-image" src={image} loading="lazy" unavailable={text.imageUnavailable} />
      <div className="pf-card-body">
        {playtest.studio && <p className="pf-card-studio">{playtest.studio}</p>}
        <h2 id={`pf-card-${playtest.id}`}>{playtest.title}</h2>
        <div className="pf-card-bottom">
          <Participation value={playtest.participationStatus} text={text} />
          <a ref={linkRef} className="pf-open" href={`#testing/${encodeURIComponent(playtest.id)}`} aria-label={text.viewGame(playtest.title)}>
            {text.view}<span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </article>
  )
}

function Gallery({ playtest, language, text }) {
  const [selection, setSelection] = useState(0)
  const seen = new Set()
  const gallery = (playtest.images?.length ? playtest.images : [{ url: playtest.imageUrl }])
    .map((entry) => ({ ...entry, url: safeHttpsUrl(entry.url) }))
    .filter((entry) => {
      if (!entry.url || seen.has(entry.url)) return false
      seen.add(entry.url)
      return true
    })
  if (!gallery.length) return null
  const selected = gallery[Math.min(selection, gallery.length - 1)]
  const selectedAlt = localized(selected.alt, language) || text.image(playtest.title, selection)
  return (
    <section className="pf-gallery" aria-label={text.gallery}>
      <PortfolioImage key={selected.url} className="pf-gallery-image" src={selected.url} alt={selectedAlt} unavailable={text.imageUnavailable} />
      {gallery.length > 1 && (
        <div className="pf-thumbnails">
          {gallery.map((entry, index) => (
            <button type="button" key={entry.url} className="pf-thumbnail" aria-pressed={selection === index}
              aria-label={text.showImage(index, gallery.length)} onClick={() => setSelection(index)}>
              <img src={entry.url} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

function SteamTrailer({ trailer, title, text }) {
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const player = useRef(null)
  const src = safeHttpsUrl(trailer.hls)

  useEffect(() => {
    if (!playing || !src) return
    const video = player.current
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src
      return
    }
    let cancelled = false
    let hls
    import('hls.js').then(({ default: Hls }) => {
      if (cancelled) return
      if (!Hls.isSupported()) return setFailed(true)
      hls = new Hls()
      hls.on(Hls.Events.ERROR, (_, error) => {
        if (error.fatal) {
          hls.destroy()
          setFailed(true)
        }
      })
      hls.loadSource(src)
      hls.attachMedia(video)
    }).catch(() => { if (!cancelled) setFailed(true) })
    return () => {
      cancelled = true
      hls?.destroy()
    }
  }, [playing, src])

  if (!src || failed) return <p className="pf-prose">{text.videoUnavailable}</p>
  if (!playing) return (
    <button className="pf-poster" type="button" onClick={() => setPlaying(true)} aria-label={text.playTrailer(title)}>
      <img src={safeHttpsUrl(trailer.poster)} alt="" loading="lazy" />
      <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#120b23df" /><path d="M19 14v20l16-10Z" fill="white" /></svg>
    </button>
  )
  return <video ref={player} aria-label={text.playTrailer(title)} controls playsInline autoPlay onError={() => setFailed(true)} />
}

function Trailer({ playtest, text }) {
  const { trailer, title } = playtest
  if (!trailer) return null
  const youtube = /^[\w-]{11}$/.test(trailer.youtubeId ?? '')
  if (!youtube && !trailer.hls) return null
  return (
    <section className="pf-section pf-video" aria-labelledby="pf-trailer-title">
      <h2 id="pf-trailer-title">{text.trailer}</h2>
      {youtube ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${trailer.youtubeId}?rel=0`}
          title={text.playTrailer(title)} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      ) : <SteamTrailer trailer={trailer} title={title} text={text} />}
    </section>
  )
}

function OfficialLinks({ playtest, text }) {
  const links = [
    ['Steam', safeHttpsUrl(playtest.steamUrl)],
    [text.website, safeHttpsUrl(playtest.websiteUrl)],
  ].filter(([, url]) => url)
  if (!links.length) return null
  return (
    <section className="pf-section" aria-labelledby="pf-links-title">
      <h2 id="pf-links-title">{text.officialLinks}</h2>
      <ul className="pf-links">
        {links.map(([label, url]) => (
          <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}<span aria-hidden="true">↗</span></a></li>
        ))}
      </ul>
    </section>
  )
}

function PlaytestDetail({ playtest, language, text, headingRef }) {
  const community = playtest.kind === 'community'
  const summary = localized(playtest.summary, language)
  const about = localized(playtest.about, language)
  const releaseDate = localized(playtest.releaseDate, language)
  const playtestPeriod = localized(playtest.playtestPeriod, language)
  const features = [...new Set(localized(playtest.features, language, []))].slice(0, 5)
  const genres = [...new Set((playtest.genres ?? []).map(value => localizeGenre(value, language)))].slice(0, 5)
  const platforms = playtest.platforms ?? []
  const hasInformation = playtest.studio || releaseDate || playtestPeriod || platforms.length || genres.length
  return (
    <article className="pf-detail" aria-labelledby="pf-detail-title">
      <a className="pf-back" href="#testing"><span aria-hidden="true">←</span>{text.back}</a>
      <header className="pf-detail-heading">
        {playtest.studio && <p className="pf-detail-studio">{playtest.studio}</p>}
        <h1 id="pf-detail-title" ref={headingRef} tabIndex={-1}>{playtest.title}</h1>
        <Participation value={playtest.participationStatus} text={text} />
        {summary && <p className="pf-lead">{summary}</p>}
      </header>
      <Gallery key={playtest.id} playtest={playtest} language={language} text={text} />
      <div className="pf-detail-columns">
        <div className="pf-detail-main">
          {about && about !== summary && <section className="pf-section" aria-labelledby="pf-about-title"><h2 id="pf-about-title">{community ? text.aboutCommunity : text.about}</h2><p className="pf-prose">{about}</p></section>}
          <Trailer playtest={playtest} text={text} />
        </div>
        <aside className="pf-detail-sidebar">
          {hasInformation ? (
            <section className="pf-section" aria-labelledby="pf-info-title">
              <h2 id="pf-info-title">{community ? text.informationCommunity : text.information}</h2>
              <dl className="pf-facts">
                {playtest.studio && <div><dt>{community ? text.organization : text.studio}</dt><dd>{playtest.studio}</dd></div>}
                {platforms.length > 0 && <div><dt>{text.platforms}</dt><dd>{platforms.join(' · ')}</dd></div>}
                {genres.length > 0 && <div><dt>{text.genres}</dt><dd>{genres.join(' · ')}</dd></div>}
                {releaseDate && <div><dt>{text.release}</dt><dd>{releaseDate}</dd></div>}
                {playtestPeriod && <div><dt>{text.playtestPeriod}</dt><dd>{playtestPeriod}</dd></div>}
              </dl>
            </section>
          ) : null}
          {features.length > 0 && <section className="pf-section" aria-labelledby="pf-features-title"><h2 id="pf-features-title">{text.features}</h2><ul className="pf-features">{features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>}
          <OfficialLinks playtest={playtest} text={text} />
        </aside>
      </div>
    </article>
  )
}

export default function PlaytestPortfolio({ playtests = defaultPlaytests, language = 'en' } = {}) {
  const selectedLanguage = language === 'es' ? 'es' : 'en'
  const text = labels[selectedLanguage]
  const [selectedId, setSelectedId] = useState(detailId)
  const [query, setQuery] = useState('')
  const [production, setProduction] = useState('')
  const [genres, setGenres] = useState([])
  const headingRef = useRef(null)
  const cardLinks = useRef(new Map())
  const previousId = useRef(selectedId)
  const searchRef = useRef(null)

  useEffect(() => {
    const update = () => setSelectedId(detailId())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  useEffect(() => {
    if (selectedId !== null) {
      window.scrollTo(0, 0)
      headingRef.current?.focus({ preventScroll: true })
    } else if (previousId.current !== null) {
      const link = cardLinks.current.get(previousId.current)
      link?.focus({ preventScroll: true })
      link?.scrollIntoView({ block: 'center' })
    }
    previousId.current = selectedId
  }, [selectedId])

  const selected = selectedId !== null ? playtests.find((playtest) => playtest.id === selectedId) : null
  if (selectedId !== null) {
    if (!selected) return (
      <div className="pf-detail">
        <a className="pf-back" href="#testing"><span aria-hidden="true">←</span>{text.back}</a>
        <div className="pf-not-found"><h1 ref={headingRef} tabIndex={-1}>{text.notFound}</h1><p>{text.notFoundDescription}</p></div>
      </div>
    )
    return <PlaytestDetail key={selected.id} playtest={selected} language={selectedLanguage} text={text} headingRef={headingRef} />
  }

  if (!playtests.length) return <div className="pf-empty"><p>{text.empty}</p></div>
  const needle = normalized(query.trim())
  const filtered = playtests.filter((playtest) => {
    const type = playtest.production ?? (playtest.genres?.includes('Indie') ? 'Indie' : null)
    return (!production || production === type)
      && (!genres.length || genres.some(genre => playtest.genres?.includes(genre)))
      && normalized(`${playtest.title} ${playtest.studio ?? ''}`).includes(needle)
  })

  function reset() {
    setQuery('')
    setGenres([])
    setProduction('')
    searchRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="pf-portfolio">
      <div className="pf-toolbar">
        <div className="pf-search-field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" strokeLinecap="round" /></svg>
          <input ref={searchRef} aria-label={text.search} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={text.searchPlaceholder} />
          {query && <button type="button" className="pf-clear" onClick={() => { setQuery(''); searchRef.current?.focus() }} aria-label={text.clear}>×</button>}
        </div>
        <ProductionFilter value={production} onChange={setProduction} text={text} />
        <p className="pf-result-count" role="status" aria-live="polite">{text.results(filtered.length)}</p>
        <div className="pf-genres" role="group" aria-label={text.genres}>
          {genreNames.map(genre => {
            const active = genres.includes(genre)
            return (
              <button type="button" key={genre} aria-pressed={active}
                onClick={() => setGenres(active ? genres.filter(g => g !== genre) : [...genres, genre])}>
                {genre === 'Massively Multiplayer' ? 'MMO' : localizeGenre(genre, selectedLanguage)}
              </button>
            )
          })}
          {(query || genres.length > 0 || production) && (
            <button type="button" className="pf-reset" onClick={reset}>
              <svg aria-hidden="true" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8a7 7 0 1 1 1 6M3 3v5h5" />
              </svg>
              {text.reset}
            </button>
          )}
        </div>
      </div>
      {filtered.length ? (
        <div className="pf-grid">
          {filtered.map((playtest) => <PlaytestCard key={playtest.id} playtest={playtest} text={text} linkRef={(element) => {
            if (element) cardLinks.current.set(playtest.id, element)
            else cardLinks.current.delete(playtest.id)
          }} />)}
        </div>
      ) : <div className="pf-empty"><p>{text.noResults}</p></div>}
      <footer className="pf-attribution">{text.attribution}</footer>
    </div>
  )
}

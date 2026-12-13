import { useEffect, useId, useRef, useState } from 'react'
import defaultPlaytests from './data/playtests'
import { localizeTag } from './taxonomy.js'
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
    searchPlaceholder: 'Game or studio name',
    clear: 'Clear search',
    results: (count) => `${count} ${count === 1 ? 'playtest' : 'playtests'}`,
    noResults: 'No playtests match your search.',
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
    tags: 'Tags',
    features: 'Features',
    release: 'Release date',
    playtestPeriod: 'Playtest window',
    gallery: 'Images',
    image: (title, index) => `${title} — image ${index + 1}`,
    showImage: (index, total) => `Show image ${index + 1} of ${total}`,
    imageUnavailable: 'Image unavailable',
    videos: 'Videos',
    chooseVideo: 'Choose a video',
    video: (title) => `${title} — video`,
    youtube: 'Watch on YouTube',
    steamVideo: 'View on Steam',
    openVideo: 'Open video',
    officialLinks: 'Official links',
    website: 'Official website',
    source: 'View on Player.gg',
  },
  es: {
    playtesting: 'Playtesting',
    attribution: 'Accedí a estos playtests a través de Player.gg.',
    statuses: { active: 'En curso', completed: 'Finalizado' },
    view: 'Ver ficha',
    viewGame: (title) => `Ver ficha de ${title}`,
    back: 'Volver a testing',
    search: 'Buscar playtests',
    searchPlaceholder: 'Nombre del juego o estudio',
    clear: 'Borrar búsqueda',
    results: (count) => `${count} ${count === 1 ? 'playtest' : 'playtests'}`,
    noResults: 'No hay playtests que coincidan con tu búsqueda.',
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
    tags: 'Etiquetas',
    features: 'Características',
    release: 'Fecha de lanzamiento',
    playtestPeriod: 'Fechas del playtest',
    gallery: 'Imágenes',
    image: (title, index) => `${title} — imagen ${index + 1}`,
    showImage: (index, total) => `Ver imagen ${index + 1} de ${total}`,
    imageUnavailable: 'Imagen no disponible',
    videos: 'Videos',
    chooseVideo: 'Elegir un video',
    video: (title) => `${title} — video`,
    youtube: 'Ver en YouTube',
    steamVideo: 'Ver en Steam',
    openVideo: 'Abrir video',
    officialLinks: 'Enlaces oficiales',
    website: 'Sitio oficial',
    source: 'Ver en Player.gg',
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

function youtubeEmbed(value) {
  const safeUrl = safeHttpsUrl(value)
  if (!safeUrl) return null
  const url = new URL(safeUrl)
  const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '')
  let id
  if (host === 'youtu.be') id = url.pathname.split('/')[1]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') id = url.searchParams.get('v')
    else if (/^\/(embed|shorts|live)\//.test(url.pathname)) id = url.pathname.split('/')[2]
  }
  return /^[a-zA-Z0-9_-]{11}$/.test(id ?? '')
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=0&rel=0`
    : null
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

function Videos({ playtest, language, text }) {
  const [selection, setSelection] = useState(0)
  const videos = (playtest.videos ?? []).map((video) => ({ ...video, url: safeHttpsUrl(video.url) }))
    .filter((video) => video.url && (video.kind === 'youtube' || video.kind === 'steam'))
  if (!videos.length) return null
  const selected = videos[Math.min(selection, videos.length - 1)]
  const embed = selected.kind === 'youtube' ? youtubeEmbed(selected.url) : null
  const isVideoFile = selected.kind === 'steam' && /\.(mp4|webm|m4v)$/i.test(new URL(selected.url).pathname)
  const title = localized(selected.title, language) || text.video(playtest.title)
  return (
    <section className="pf-section" aria-labelledby="pf-videos-title">
      <h2 id="pf-videos-title">{text.videos}</h2>
      <div className="pf-video">
        {embed && <iframe key={embed} src={embed} title={title} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
        {isVideoFile && <video key={selected.url} src={selected.url} controls preload="none" playsInline aria-label={title} />}
        <h3 className="pf-video-title">{title}</h3>
        <a className="pf-external" href={selected.url} target="_blank" rel="noopener noreferrer">
          {selected.kind === 'youtube' ? text.youtube : isVideoFile ? text.openVideo : text.steamVideo}<span aria-hidden="true">↗</span>
        </a>
      </div>
      {videos.length > 1 && <div className="pf-video-selector" role="group" aria-label={text.chooseVideo}>
        {videos.map((video, index) => <button key={`${video.url}-${index}`} type="button" aria-pressed={selection === index} onClick={() => setSelection(index)}>
          <span className="pf-video-play" aria-hidden="true">▷</span>
          <span>{localized(video.title, language) || text.video(playtest.title)}</span>
        </button>)}
      </div>}
    </section>
  )
}

function OfficialLinks({ playtest, language, text }) {
  const source = safeHttpsUrl(playtest.sourceUrl)
  const seen = new Set(source ? [source] : [])
  const links = (playtest.links ?? []).map((link) => ({ ...link, url: safeHttpsUrl(link.url) }))
    .filter((link) => {
      if (!link.url || seen.has(link.url)) return false
      seen.add(link.url)
      return true
    })
  if (!source && !links.length) return null
  return (
    <section className="pf-section" aria-labelledby="pf-links-title">
      <h2 id="pf-links-title">{text.officialLinks}</h2>
      <ul className="pf-links">
        {links.map((link) => {
          const label = localized(link.label, language)
          const display = /^(official\s+)?(web\s?site)$/i.test(label) ? text.website : label || new URL(link.url).hostname
          return <li key={link.url}><a href={link.url} target="_blank" rel="noopener noreferrer">{display}<span aria-hidden="true">↗</span></a></li>
        })}
        {source && <li><a href={source} target="_blank" rel="noopener noreferrer">{text.source}<span aria-hidden="true">↗</span></a></li>}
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
  const features = localized(playtest.features, language, [])
  const genres = [...new Set((playtest.genres ?? []).map(value => localizeTag(value, language)))]
  const platforms = playtest.platforms ?? []
  const tags = [...new Set((playtest.tags ?? []).map(value => localizeTag(value, language)))]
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
          <Videos playtest={playtest} language={language} text={text} />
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
          {tags.length > 0 && <section className="pf-section" aria-labelledby="pf-tags-title"><h2 id="pf-tags-title">{text.tags}</h2><ul className="pf-tags">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul></section>}
          <OfficialLinks playtest={playtest} language={language} text={text} />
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
  const headingRef = useRef(null)
  const cardLinks = useRef(new Map())
  const previousId = useRef(selectedId)
  const searchId = useId()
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
  const filtered = playtests.filter((playtest) => normalized(`${playtest.title} ${playtest.studio ?? ''}`).includes(needle))
  return (
    <div className="pf-portfolio">
      <div className="pf-toolbar">
        <div className="pf-search">
          <label htmlFor={searchId}>{text.search}</label>
          <div className="pf-search-field">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" strokeLinecap="round" /></svg>
            <input ref={searchRef} id={searchId} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={text.searchPlaceholder} />
            {query && <button type="button" className="pf-clear" onClick={() => { setQuery(''); searchRef.current?.focus() }} aria-label={text.clear}>×</button>}
          </div>
        </div>
        <p className="pf-result-count" role="status" aria-live="polite">{text.results(filtered.length)}</p>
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

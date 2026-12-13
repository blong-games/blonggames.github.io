import { useLayoutEffect, useRef } from 'react'
import { accents, letters } from './wordmark.js'

// The O in the studio's original artwork is centered at (854, 213).
// Bend vector control points before the browser rasterizes the frame.
function lensPath(path) {
  const points = []
  const coordinates = /-?[\d.]+ -?[\d.]+/g
  const segments = path.split(coordinates)
  for (const [pair] of path.matchAll(coordinates)) {
    const [x, y] = pair.split(' ').map(Number)
    const dx = x - 854
    const dy = y - 213
    const gravity = Math.exp(-(dx * dx + dy * dy) / 245000)
    points.push({ x, y, u: (.55 * dx + .41 * dy) * gravity, v: (.55 * dy - .41 * dx) * gravity })
  }
  return power => {
    if (!power) return path
    let d = segments[0]
    points.forEach(({ x, y, u, v }, i) => {
      d += (x + u * power).toFixed(2) + ' ' + (y + v * power).toFixed(2) + segments[i + 1]
    })
    return d
  }
}

// Short quadratic arcs let the portion nearest the O bend independently.
function orbit(rx, ry) {
  const step = Math.PI / 12
  const point = (angle, factor = 1) => {
    const x = rx * Math.cos(angle) * factor
    const y = ry * Math.sin(angle) * factor
    return (854 + x * .974 + y * .225).toFixed(2) + ' ' + (213 - x * .225 + y * .974).toFixed(2)
  }
  let d = 'M' + point(0)
  for (let i = 0; i < 24; i++) {
    d += 'Q' + point((i + .5) * step, 1 / Math.cos(step / 2)) + ' ' + point((i + 1) * step)
  }
  return d + 'Z'
}

const paths = [
  { shape: lensPath(orbit(1650, 360)), opacity: .24 },
  { shape: lensPath(orbit(1547, 301)), opacity: .18 },
  { shape: lensPath(orbit(1396, 250)), opacity: .3, strokeDasharray: '7 33' },
  { shape: lensPath(letters), fill: '#f5f5f7', stroke: 'none' },
  { shape: lensPath(accents), fill: '#8b5cf6', stroke: 'none' },
]
const stars = Array.from({ length: 195 }, (_, i) => (
  <circle key={i} cx={Math.random() * 4000 - 1146} cy={Math.random() * 1400 - 487}
    r={i % 9 === 0 ? 5 : 2.7} opacity={.25 + (i % 6) * .12} />
))

export default function CosmicLogo({ engaged, entering, paused }) {
  const curves = useRef([])
  const power = useRef(0)
  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const from = power.current
    const to = paused || reduced.matches ? 0 : entering ? 1 : engaged ? .24 : 0
    if (from === to) return
    const start = performance.now()
    let frame
    function draw(now) {
      const t = paused || reduced.matches ? 1 : Math.max(0, Math.min(1, (now - start) / (entering ? 390 : 340)))
      const ease = entering ? t * t : 1 - (1 - t) ** 3
      power.current = from + (to - from) * ease
      paths.forEach(({ shape }, i) => curves.current[i].setAttribute('d', shape(power.current)))
      if (t < 1) frame = requestAnimationFrame(draw)
    }
    draw(start)
    return () => cancelAnimationFrame(frame)
  }, [engaged, entering, paused])

  return (
    <svg className="cosmos" viewBox="0 0 1800 554" role="img" aria-label="Blong Games">
      <defs>
        <radialGradient id="horizon">
          <stop offset=".25" stopColor="#04010a" />
          <stop offset=".29" stopColor="#855bec" />
          <stop offset=".31" stopColor="#e5d9ff" />
          <stop offset=".35" stopColor="#9852ff" stopOpacity=".8" />
          <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="starfield" fill="#c9adff">{stars}</g>
      <circle className="horizon" cx="854" cy="213" r="425" fill="url(#horizon)" />
      <g fill="none" stroke="#9970ff" strokeWidth="3.6" fillRule="evenodd">
        {paths.map(({ shape, ...style }, i) => (
          <path key={i} ref={node => { curves.current[i] = node }} d={shape(0)} {...style} />
        ))}
      </g>
      <g transform="translate(854 213) rotate(-13)">
        <circle className="satellite" r="11" />
      </g>
    </svg>
  )
}

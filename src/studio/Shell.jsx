import React, { useState, useEffect, createContext, useContext } from 'react'
import Link from '@docusaurus/Link'
import { useColorMode, PageMetadata } from '@docusaurus/theme-common'
import LayoutProvider from '@theme/Layout/Provider'
import { useLocation } from '@docusaurus/router'
import { useProgress } from '../hooks/useCourse'
import './studio.css'
import './pages.css'
import './learning.css'
export { Link }
const shapes = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  up: 'M5 19 19 5M6 5h13v13',
  check: 'm4 12 5 5L20 6',
  down: 'm6 9 6 6 6-6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  search: 'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
  moon: 'M20 14A9 9 0 0 1 10 4a9 9 0 1 0 10 10Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 2q-9 10 0 20 9-10 0-20M2 12h20',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  chart: 'M3 21h18M5 17v-6h3v6M11 17V4h3v13M17 17V8h3v9',
  cpu: 'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
  flask: 'M8 3h8m-6 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
  spark: 'M10 4Q9 12 2 13q7 1 8 9 1-8 8-9-7-1-8-9ZM19 2v6m-3-3h6M20 17v4m-2-2h4',
  bookmark: 'M5 3h14v18l-7-5-7 5Z',
  notes: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6V20',
  play: 'm7 4 13 8-13 8Z',
  watch: 'M2 5h20v14H2zM10 9l5 3-5 3Z',
  listen: 'M3 17v-5a9 9 0 0 1 18 0v5M3 13h4v7H5q-2 0-2-2zM21 13h-4v7h2q2 0 2-2z',
  reset: 'M4 4v6h6m-6 0a8 8 0 1 1 1 7',
  expand: 'M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6',
  close: 'm5 5 14 14M5 19 19 5',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  time: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
}
export function Icon({ name, size = 19 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill={name === 'play' ? 'currentColor' : 'none'}
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={shapes[name]} />
    </svg>
  )
}
export const key = 'arivu-study-v2'
export function read() {
  try {
    return JSON.parse(localStorage.getItem(key)) || {}
  } catch {
    return {}
  }
}
export function write(change) {
  const state = { ...read(), ...change }
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    state.unsaved = true
  }
  window.dispatchEvent(new CustomEvent(key, { detail: state }))
}
export const today = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-')
const Study = createContext(null)
export const useStudy = () => useContext(Study)
export const pad = (n) => String(n).padStart(2, '0')
export const repo = 'https://github.com/Vasanthan1996/ai-ds-guide'
function Header() {
  const { s, t } = useStudy()
  const { colorMode, setColorMode } = useColorMode()
  const [open, set] = useState(false)
  const { pathname } = useLocation()
  const dark = colorMode === 'dark'
  return (
    <header className="av-top">
      <div className="av-wrap av-row">
        <Link className="av-brand" to="/">
          <img src="/img/arivu.svg" width="42" height="42" alt="" />
          Arivu
        </Link>
        <nav aria-label="Main" className={open ? 'isOpen' : ''}>
          {[
            ['courses', 'Courses', 'பாடங்கள்'],
            ['paths', 'Career paths', 'கற்றல் பாதைகள்'],
            ['projects', 'Projects', 'திட்டங்கள்'],
            ['practice', 'Practice', 'பயிற்சி'],
            ['videos', 'Videos', 'காணொளிகள்'],
            ['interviews', 'Interviews', 'நேர்காணல்'],
            ['my-learning', 'My learning', 'என் பயணம்'],
          ].map(([path, en, ta]) => (
            <Link
              key={path}
              onClick={() => set(false)}
              className={pathname.startsWith('/' + path) ? 'active' : ''}
              to={'/' + path}
            >
              {t(en, ta)}
              {path === 'courses' && <Icon name="down" size={15} />}
            </Link>
          ))}
        </nav>
        <div className="av-tools av-row">
          <Link to="/explore" aria-label="Search">
            <Icon name="search" size={21} />
          </Link>
          <button className="av-language" onClick={() => write({ ta: !s.ta })}>
            <Icon name="globe" />
            {t('தமிழ்', 'English')}
          </button>
          <button
            aria-label={dark ? 'Light mode' : 'Dark mode'}
            onClick={() => setColorMode(dark ? 'light' : 'dark')}
          >
            <Icon name={dark ? 'sun' : 'moon'} size={22} />
          </button>
          <Link to="/my-learning" className="av-btn navy">
            <Icon name="grid" size={16} />
            {t('My learning', 'என் பயணம்')}
          </Link>
          <button className="av-menu" onClick={() => set(!open)} aria-expanded={open} aria-label="Menu">
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  )
}
export default function Shell({ title, description, children }) {
  const [s, set] = useState({})
  const progress = useProgress()
  useEffect(() => {
    const sync = (e) => set(e.type === key ? e.detail : read())
    set(read())
    window.addEventListener(key, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(key, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return (
    <LayoutProvider>
      <PageMetadata
        title={title}
        description={
          description ||
          'Learn AI and data science in Tamil and English with Arivu. Practise Python and SQL in your browser, with guided lessons, videos, notes and projects.'
        }
      />
      <Study.Provider value={{ s, t: (en, ta) => (s.ta && ta ? ta : en), ...progress }}>
        <div className="av" lang={s.ta ? 'ta' : 'en'}>
          <a href="#study" className="av-skip">
            Skip to content
          </a>
          <Header />
          {s.unsaved && <div role="alert">Browser storage unavailable. Changes may be lost.</div>}
          <main id="study">{children}</main>
          <footer>
            <div className="av-wrap av-row">
              <strong>Arivu</strong>
              <Link to="/courses">Courses</Link>
              <Link to="/videos">Videos</Link>
              <Link to="/visuals">Visual labs</Link>
              <Link to="/curriculum">Textbook</Link>
              <Link to="/downloads">PDFs</Link>
              <Link to="/learn/notes-downloads">Study kits</Link>
              <Link to="/interviews">Interviews</Link>
              <a href={repo}>GitHub</a>
              <span>© {new Date().getFullYear()} V. Vasanthan</span>
            </div>
          </footer>
        </div>
      </Study.Provider>
    </LayoutProvider>
  )
}
export function Progress({ paths }) {
  const { done } = useStudy(),
    n = paths.filter((p) => done[p]).length,
    pc = Math.round((n * 100) / paths.length)
  return (
    <div className="av-progress">
      <progress aria-label="Completion" value={n} max={paths.length} />
      <small>
        {pc}% · {n}/{paths.length}
      </small>
    </div>
  )
}
export function RoleCards({ roles }) {
  const { t } = useStudy()
  return (
    <div className="av-roles">
      {roles.map((r) => (
        <Link key={r.id} className="av-card" to={'/paths/' + r.id}>
          <div className="av-row between">
            <span className="av-badge">
              <Icon name={r.icon} size={26} />
            </span>
            <Icon name="up" />
          </div>
          <h3>{r.title}</h3>
          <p>{t(r.summary, r.ta)}</p>
          <small>
            {r.steps.length} {t('stages', 'நிலைகள்')}
          </small>
        </Link>
      ))}
    </div>
  )
}

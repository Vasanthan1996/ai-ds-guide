import talks from './talks.mjs'
import Tutor from './Tutor'
import { TamilDirectory } from './Classroom'
import React, { useState } from 'react'
import { useLocation } from '@docusaurus/router'
import Shell, { Icon, Link, Progress, RoleCards, useStudy, write, today, pad } from './Shell'
import { courses, roles, byId, coursePath, labPath } from './courses.mjs'
import { lessons, forCourse } from './lessons.mjs'
import { chapters, chaptersOf, pathsOf } from './study.mjs'
import { media, videoBy, VideoLibrary } from './Media'
import Visuals from './Visuals'
import Projects from './Projects'

function List({ items }) {
  const { done } = useStudy()
  return (
    <div className="av-list">
      {items.map(([path, title, label], i) => (
        <Link key={path} to={path}>
          <span>{done[path] ? '✓' : pad(i + 1)}</span>
          {title}
          <small>{label}</small>
          <Icon name="arrow" />
        </Link>
      ))}
    </div>
  )
}
const labItem = (l) => [labPath(l), l.title, l.mins + ' min · ' + (l.sql ? 'SQL' : 'Python')]
const videoItem = (clip) => ['/videos?v=' + clip.slug, clip.title, 'Video']
function Catalog({ items = courses }) {
  const { t } = useStudy()
  return (
    <div className="av-grid">
      {items.map((c, i) => (
        <Link key={c.id} className="av-card" to={coursePath(c)}>
          <div className="av-row between">
            <small className="av-overline">
              {pad(i + 1)}　{c.level} · {c.hours} h
            </small>
            <Icon name="up" />
          </div>
          <h3>{t(c.title, c.ta)}</h3>
          <p lang={t('ta', 'en')}>{t(c.ta, c.title)}</p>
          <p>{c.goal}</p>
          <Progress paths={pathsOf(c)} />
        </Link>
      ))}
    </div>
  )
}
function Certificate({ course, paths }) {
  const { done, s } = useStudy()
  const [name, set] = useState(s.name || '')
  if (!paths.every((p) => done[p]))
    return <p>Finish all labs and readings for a personal completion certificate.</p>
  return (
    <>
      <label>
        Name on certificate
        <input value={name} maxLength={60} onChange={(e) => set(e.target.value)} />
      </label>
      {name.trim() && (
        <>
          <div className="av-certificate">
            <small>ARIVU　/　SELF-PACED STUDY</small>
            <h2>Certificate of completion</h2>
            <h3>{name}</h3>
            <p>
              Completed {course.title} · {paths.length} activities
            </p>
            <p>{new Date(Math.max(...paths.map((p) => done[p]))).toLocaleDateString('en-IN')}</p>
            <small>Personal study record · Browser progress · No accreditation</small>
          </div>
          <button
            className="av-btn"
            onClick={() => {
              write({ name })
              window.print()
            }}
          >
            Print certificate
          </button>
        </>
      )}
    </>
  )
}
function Course({ c }) {
  const { t, done } = useStudy(),
    paths = pathsOf(c),
    clips = c.videos.map(videoBy).filter(Boolean)
  return (
    <>
      <Link to="/courses">← {t('All courses', 'பாடங்கள்')}</Link>
      <div className="av-overline">
        {c.level} · {c.hours} estimated hours
      </div>
      <h1>{t(c.title, c.ta)}</h1>
      <p>
        {t(c.ta, c.title)} · {c.goal}
      </p>
      <div className="av-row">
        Before you start{' '}
        {c.needs.length
          ? c.needs.map((id) => (
              <Link key={id} to={coursePath(byId(id))}>
                {byId(id).title}
              </Link>
            ))
          : '· No prerequisites'}
      </div>
      <div className="av-row av-material">
        <Link className="av-btn" to={paths.find((p) => !done[p]) || paths[0]}>
          {paths.every((p) => done[p]) ? 'Review' : paths.some((p) => done[p]) ? 'Continue' : 'Begin'}{' '}
          <Icon name="arrow" />
        </Link>
        <Progress paths={paths} />
      </div>
      <h2>{t('Guided practice', 'வழிகாட்டிய பயிற்சி')}</h2>
      <List items={forCourse(c).map(labItem)} />
      {c.id === '06' && (
        <div className="av-row">
          <a href="/downloads/notes/10-Excel-notes.pdf" download>
            Excel notes ↓
          </a>
          <a href="/downloads/notes/11-Power-BI-notes.pdf" download>
            Power BI notes ↓
          </a>
          <a href="/downloads/data/retail_sales.xlsx" download>
            Workbook ↓
          </a>
        </div>
      )}
      {['04a', '04b', '05'].includes(c.id) && (
        <a href="/downloads/notes/01-Statistics-Maths-notes.pdf" download>
          Maths &amp; statistics notes ↓
        </a>
      )}
      {c.chapters.length > 0 && (
        <>
          <h2>{t('Read & practise', 'படித்துப் பயிலுங்கள்')}</h2>
          <List items={chaptersOf(c).map((m) => [m.path, m.title, 'Chapter ' + m.num])} />
        </>
      )}
      {clips.length > 0 && (
        <>
          <h2>{t('Related videos', 'தொடர்புடைய காணொளிகள்')}</h2>
          <List items={clips.map(videoItem)} />
        </>
      )}
      <div className="av-row av-material">
        <Link to="/videos">Tamil classes</Link>
        <Link to="/visuals">Visual labs</Link>
        <Link to="/learn/notes-downloads">Study kits</Link>
        <Link to="/projects">Projects</Link>
        <Link to="/interviews">Interview practice</Link>
      </div>
      <Certificate course={c} paths={paths} />
    </>
  )
}
function Explore({ practice = false }) {
  const { t } = useStudy()
  const [query, set] = useState(''),
    [group, filter] = useState('')
  const q = query.toLowerCase().trim(),
    words = q.split(/\s+/)
  const hits = [
    ...lessons
      .filter((l) => !group || group === l.course)
      .map((l) => [labItem(l), [l.question, l.explain, l.tamil, l.task, byId(l.course).title].join(' ')]),
    ...(practice
      ? []
      : [
          ...courses.map((c) => [[coursePath(c), c.title, 'Course'], c.ta + ' ' + c.goal]),
          ...chapters.map((m) => [[m.path, m.title, 'Reading'], '']),
          ...media.map((m) => [videoItem(m), '']),
          ...talks.map((v) => [[v.url, v.title, 'Tamil video'], v.note + ' ' + v.author]),
        ]),
  ]
    .map(([row, more]) => [
      row,
      words.reduce(
        (s, w) => s + (row[1].toLowerCase().includes(w) ? 4 : more.toLowerCase().includes(w) ? 1 : 0),
        0,
      ),
    ])
    .filter(([, score]) => score)
    .sort((a, b) => b[1] - a[1])
  return (
    <>
      <div className="av-row">
        {practice && (
          <select aria-label="Filter by course" value={group} onChange={(e) => filter(e.target.value)}>
            <option value="">All courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        )}
        <input
          className="av-find"
          aria-label="Search"
          type="search"
          placeholder={t('Search for Python, probability, தரவு…', 'தேடுங்கள்…')}
          value={query}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <div className="av-row av-material">
        <small role="status">{hits.length} results</small>
        <Link to="/visuals">Visual labs</Link>
        <Link to="/interviews">Interview practice</Link>
        <Link to={'/search?q=' + encodeURIComponent(q)}>Search textbook</Link>
      </div>
      <List items={hits.map(([row]) => row)} />
    </>
  )
}
function Dashboard() {
  const { s, done, t } = useStudy()
  const role = roles.find((r) => r.id === s.role)
  const activity = Object.values(done).map((n) => today(new Date(n))),
    date = new Date()
  const count = activity.filter((d) => d === today()).length
  let streak = 0
  if (!count) date.setDate(date.getDate() - 1)
  while (activity.includes(today(date))) {
    streak++
    date.setDate(date.getDate() - 1)
  }
  const stages = (role?.steps.map(byId) || courses).filter(
    (c) => role || pathsOf(c).some((p) => done[p]) || pathsOf(c).includes(s.last),
  )
  const route = [...new Set(stages.flatMap(pathsOf))]
  const saved = lessons.filter((l) => s.saved?.[labPath(l)])
  return (
    <>
      <div className="av-row av-material">
        <Link className="av-btn" to={s.last || route[0] || labPath(lessons[0])}>
          {s.last ? 'Resume learning' : 'Start learning'} <Icon name="arrow" />
        </Link>
        <Link to="/paths">{role?.title || 'Choose my path'}</Link>
        <Link to="/interviews">Interview practice</Link>
      </div>
      <div className="av-card">
        <div className="av-row between">
          <h3>
            {count}/{s.goal || 1} activities today · {streak} day streak {count >= (s.goal || 1) ? '✓' : ''}
          </h3>
          <label>
            Daily goal{' '}
            <select value={s.goal || 1} onChange={(e) => write({ goal: +e.target.value })}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'activity' : 'activities'}
                </option>
              ))}
            </select>
          </label>
        </div>
        <small>
          Your progress, saved lessons and notes live in this browser. Clearing site data will erase them.
        </small>
      </div>
      {route.length > 0 && (
        <>
          <h2>{role?.title || 'My courses'}</h2>
          <Progress paths={route} />
          <Catalog items={stages} />
        </>
      )}
      <div className="av-row av-material">
        <Link to="/projects">
          {Object.values(s.projects || {}).filter(Boolean).length}/3 portfolio notebooks
        </Link>
        <Link to="/practice">
          {Object.values(s.solved || {}).filter(Boolean).length} coding challenges solved
        </Link>
        <Link to="/interviews">
          {Object.values(s.passed || {}).filter(Boolean).length} lab quizzes passed
        </Link>
      </div>
      <h2>{t('Saved lessons', 'சேமித்த பாடங்கள்')}</h2>
      {saved.length ? (
        <List items={saved.map(labItem)} />
      ) : (
        <Link to="/practice">Open any lab and select Save lesson.</Link>
      )}
      <h2>{t('My notes', 'குறிப்புகள்')}</h2>
      {lessons.map((l) => {
        const p = labPath(l)
        return s.notes?.[p] || s.marks?.[p]?.length > 0 ? (
          <div className="av-card" key={p}>
            <Link to={p}>{l.title}</Link>
            <p style={{ whiteSpace: 'pre-line' }}>{s.notes?.[p]}</p>
            {s.marks?.[p]?.map((m) => (
              <p key={m}>
                <mark>{m}</mark>
              </p>
            ))}
          </div>
        ) : null
      })}
      <small>Use the Notes tab or highlight part of an explanation.</small>
    </>
  )
}
function Interviews() {
  const { s } = useStudy(),
    [group, set] = useState('')
  const queue = lessons.filter((l) => !group || l.course === group)
  return (
    <>
      <div className="av-row">
        <select aria-label="Topic" value={group} onChange={(e) => set(e.target.value)}>
          <option value="">All topics</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <Link to="/courses/career">Career guide</Link>
        <Link to="/learn/quiz-bank">Quiz bank</Link>
      </div>
      <p>
        Explain your answer aloud before checking it. {queue.filter((l) => s.ready?.[l.slug]).length} /{' '}
        {queue.length} confident.
      </p>
      {queue.map((l) => (
        <details key={l.slug}>
          <summary>
            {l.quiz} {s.ready?.[l.slug] ? '✓' : ''}
          </summary>
          <p>
            <b>{l.choices[l.answer]}</b> · {l.reason}
          </p>
          <p lang="ta">{l.tamil}</p>
          <div className="av-row">
            <Link to={labPath(l)}>Practise</Link>
            <button onClick={() => write({ ready: { ...s.ready, [l.slug]: !s.ready?.[l.slug] } })}>
              {s.ready?.[l.slug] ? 'Review again' : 'Mark confident'}
            </button>
          </div>
        </details>
      ))}
    </>
  )
}
const titles = {
  courses: ['Course library', 'பாடங்கள்'],
  practice: ['Coding practice', 'நிரலாக்கப் பயிற்சி'],
  explore: ['Search Arivu', 'தேடல்'],
  paths: ['Career paths', 'கற்றல் பாதைகள்'],
  'my-learning': ['My learning', 'என் பயணம்'],
  interviews: ['Interview practice', 'நேர்காணல் பயிற்சி'],
  videos: ['Video library', 'காணொளிகள்'],
  visuals: ['Visual labs', 'காட்சிப் பயிற்சி'],
  projects: ['Portfolio projects', 'செயல்திட்டங்கள்'],
}
function Library({ v }) {
  const [tamil, select] = useState(!v)
  return (
    <>
      <div className="av-tabs">
        <button aria-pressed={tamil} onClick={() => select(true)}>
          Tamil classes
        </button>
        <button aria-pressed={!tamil} onClick={() => select(false)}>
          Arivu explainers
        </button>
      </div>
      {tamil ? <TamilDirectory /> : <VideoLibrary key={v?.slug} selected={v} />}
    </>
  )
}
function Body({ page, c, role, search }) {
  const { t, s } = useStudy()
  const v = videoBy(new URLSearchParams(search).get('v'))
  if (c) return <Course c={c} />
  if (role)
    return (
      <>
        <Link to="/paths">← Career paths</Link>
        <h1>{role.title}</h1>
        <p>
          {t(role.summary, role.ta)} · {role.steps.reduce((sum, id) => sum + byId(id).hours, 0)} estimated
          hours
        </p>
        <div className="av-row">
          <button className="av-btn" onClick={() => write({ role: s.role === role.id ? '' : role.id })}>
            {s.role === role.id ? 'Remove from my learning' : 'Follow this path'}
          </button>
          <Link to="/my-learning">My learning →</Link>
        </div>
        <Catalog items={role.steps.map(byId)} />
      </>
    )
  return (
    <>
      <h1>{t(...titles[page])}</h1>
      {page === 'courses' && (
        <>
          <div className="av-row">
            <Link to="/lessons/first-steps">Start from zero →</Link>
            <Link to="/paths">Choose a path</Link>
            <Link to="/curriculum">Browse the textbook</Link>
            <Link to="/explore">Search</Link>
          </div>
          <Catalog />
        </>
      )}
      {page === 'paths' && <RoleCards roles={roles} />}
      {page === 'my-learning' && <Dashboard />}
      {(page === 'practice' || page === 'explore') && <Explore practice={page === 'practice'} />}
      {page === 'explore' && <Tutor />}
      {page === 'interviews' && <Interviews />}
      {page === 'videos' && <Library key={v?.slug} v={v} />}
      {page === 'projects' && <Projects />}
      {page === 'visuals' && <Visuals />}
    </>
  )
}
export default function Hub() {
  const { pathname, search } = useLocation(),
    [, page, slug] = pathname.split('/')
  const c = courses.find((c) => page === 'courses' && c.slug === slug),
    role = roles.find((r) => page === 'paths' && r.id === slug)
  return (
    <Shell title={c?.title || role?.title || titles[page][0]} description={c?.goal || role?.summary}>
      <div className="av-wrap av-section av-hub">
        <Body key={pathname} {...{ page, c, role, search }} />
      </div>
    </Shell>
  )
}

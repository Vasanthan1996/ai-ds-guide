import { BikeTable } from './field/BikeTable'
import { PythonSidebar } from './PythonPath'
import Paper from './Paper'
import Tutor from './Tutor'
import { Classroom, TamilDirectory } from './Classroom'
import { linesFor } from './ta.mjs'
import React, { useState, useEffect, useRef } from 'react'
import { useLocation, useHistory } from '@docusaurus/router'
import Shell, { Link, useStudy, pad, write, read, Icon, Progress } from './Shell'
import { courses, coursePath, labPath } from './courses.mjs'
import { lessons, forCourse, pythonLabs, unitName } from './lessons.mjs'
import { chaptersOf, colab, notebooks } from './study.mjs'
import { Editor, download } from './Editor'
import { Cup } from './Tea'
import { Movie, ReadAloud, videoBy } from './Media'

function LessonBody({ l, c }) {
  const { s, t, done, toggle } = useStudy()
  const [tab, setTab] = useState('Learn'),
    [pick, answer] = useState(null),
    [quiz, open] = useState(false)
  const python = pythonLabs.includes(l)
  const path = labPath(l),
    labs = python ? pythonLabs : forCourse(c),
    i = labs.indexOf(l)
  const saved = s.saved?.[path],
    passed = s.passed?.[path],
    solved = s.solved?.[path],
    note = s.notes?.[path] || ''
  const clip = videoBy(l.video),
    next = labs[i + 1],
    chapter = chaptersOf(c)[0]
  const quizRef = useRef(),
    player = useRef()
  const [cue, onCue] = useState(null)
  const history = useHistory()
  const { search } = useLocation()
  useEffect(() => {
    if (new URLSearchParams(search).get('watch') === '1') setTab('Watch')
  }, [search])
  function watch() {
    setTab('Watch')
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    write({ last: path + (tab === 'Watch' ? '?watch=1' : '') })
  }, [path, tab])
  useEffect(() => {
    if (quiz) quizRef.current?.scrollIntoView({ block: 'center' })
  }, [quiz])
  function save(field, value) {
    write({ [field]: { ...read()[field], [path]: value } })
  }
  function notes() {
    setTab('Notes')
    window.scrollTo(0, 0)
  }
  function highlight() {
    const selection = window.getSelection()
    const text = selection?.toString().trim()
    if (
      text &&
      selection.anchorNode === selection.focusNode &&
      document.getElementById('lesson-text')?.contains(selection.anchorNode) &&
      document.getElementById('lesson-text')?.contains(selection.focusNode)
    ) {
      save('marks', Array.from(new Set([...(s.marks?.[path] || []), text.slice(0, 300)])))
      setMessage('')
      selection.removeAllRanges()
    } else setMessage('Select text inside the explanation first.')
  }
  const [message, setMessage] = useState('')
  const marks = s.marks?.[path] || []
  function marked(text) {
    return marks.reduce(
      (parts, mark) =>
        parts.flatMap((p) =>
          typeof p === 'string'
            ? p.split(mark).flatMap((str, i) => (i ? [<mark key={mark + i}>{mark}</mark>, str] : [str]))
            : [p],
        ),
      [text],
    )
  }
  const offline = [
    l.title,
    l.question,
    l.explain,
    l.tamil,
    l.source,
    ...l.steps,
    ...linesFor(l),
    l.expected,
    l.trap,
    l.task,
    l.solution,
    l.target,
    l.quiz,
    ...l.choices,
    l.choices[l.answer],
    l.reason,
    ...(l.discussion || []),
    note,
  ].join('\n\n')
  return (
    <>
      <div className="av-crumbs">
        <div className="av-wrap av-row">
          <Link to="/courses">Courses</Link> / <Link to={coursePath(c)}>{c.title}</Link>
          <div className="av-spacer" />
          <button onClick={() => save('saved', !saved)} aria-pressed={!!saved}>
            <Icon name="bookmark" />
            {saved ? t('Saved', 'சேமித்தது') : t('Save lesson', 'சேமி')}
          </button>
          <button onClick={notes}>
            <Icon name="notes" />
            {t('My notes', 'குறிப்புகள்')}
          </button>
        </div>
      </div>
      <div className="av-wrap av-lesson">
        <aside>
          {python ? (
            <PythonSidebar current={l} watch={tab === 'Watch'} />
          ) : (
            <>
              <small>{c.id.toUpperCase() + ' · LABS'}</small>
              <h3>{c.title}</h3>
              <Progress paths={labs.map(labPath)} />
              <div className="av-list">
                {labs.map((a, j) => (
                  <Link
                    className={a === l ? 'active' : ''}
                    key={a.slug}
                    to={labPath(a) + (tab === 'Watch' ? '?watch=1' : '')}
                  >
                    <span>{done[labPath(a)] ? '✓' : pad(j + 1)}</span> {a.title}
                  </Link>
                ))}
              </div>
            </>
          )}
          <Link to={coursePath(c)}>
            <Icon name="book" />
            Full syllabus
          </Link>
          {chapter && (
            <a href={chapter.pdf} download>
              <Icon name="notes" />
              Chapter notes ↓
            </a>
          )}
          {c.id === '02' && (
            <a href="/downloads/cheatsheets/05-Python-Cheat-Sheet.pdf" download>
              Unit cheat sheet ↓
            </a>
          )}
        </aside>
        <article>
          {python && (
            <div className="av-row between av-unitnav">
              <Link to="/courses/python">← {t('Python path', 'பைத்தான் பாடங்கள்')}</Link>
              <label>
                {t('Jump to', 'தேர்வு')}{' '}
                <select
                  value={l.slug}
                  onChange={(e) =>
                    history.push('/lessons/' + e.target.value + (tab === 'Watch' ? '?watch=1' : ''))
                  }
                >
                  {Array.from(new Set(pythonLabs.map(unitName))).map((name) => (
                    <optgroup key={name} label={name}>
                      {pythonLabs
                        .filter((x) => unitName(x) === name)
                        .map((x) => (
                          <option key={x.slug} value={x.slug}>
                            {x.title}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            </div>
          )}
          <small className="av-overline">
            {python && <>{unitName(l)}　·　</>}
            LESSON {pad(i + 1)} OF {pad(labs.length)}　·　{l.mins} MIN
          </small>
          <h1 lang="en">{l.title}</h1>
          <div className="av-tabs">
            {[
              ['Learn', 'book', 'பாடம்'],
              ['Watch', 'watch', 'பார்'],
              ['Listen', 'listen', 'கேள்'],
              ['Notes', 'notes', 'குறிப்பு'],
            ].map(([name, icon, ta]) => (
              <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>
                <Icon name={icon} />
                {t(name, ta)}
              </button>
            ))}
          </div>
          <div hidden={tab !== 'Learn' && tab !== 'Watch'}>
            <div className="av-split">
              <div>
                {tab === 'Watch' ? (
                  <>
                    <Classroom lab={l} player={player} onCue={onCue} />
                    {c.id === '06' && (
                      <p>
                        <a href="/downloads/data/retail_sales.xlsx" download>
                          Practice workbook ↓
                        </a>
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <h2 lang="en">{l.question}</h2>
                    {l.slug === 'variables' && (
                      <div className="av-cups">
                        <svg viewBox="0 0 390 110" aria-hidden="true">
                          {[50, 132, 214].map((x) => (
                            <Cup key={x} x={x} y={69} scale={0.92} />
                          ))}
                          <text x="265" y="73" fontSize="34" fontWeight="800" fill="#342778">
                            = ₹36
                          </text>
                        </svg>
                        <b>{t('One cup costs ₹12', 'ஒரு கப் விலை ₹12')}</b>
                      </div>
                    )}
                    {['missing', 'outliers'].includes(l.slug) && (
                      <table>
                        <thead>
                          <tr>
                            <th>Customer</th>
                            <th>Charge (₹)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(l.slug === 'missing' ? [30, '?', 50, 100] : [30, 40, 50, 60, 200]).map(
                            (v, j) => (
                              <tr key={j}>
                                <td>{pad(j + 1)}</td>
                                <td>{v}</td>
                              </tr>
                            ),
                          )}
                        </tbody>
                      </table>
                    )}
                    {l.sql && !l.field && (
                      <table>
                        <thead>
                          <tr>
                            <th>day</th>
                            <th>cups</th>
                            <th>price</th>
                          </tr>
                        </thead>
                        <tbody>
                          {['Mon', 'Tue', 'Wed', 'Thu'].map((d, k) => (
                            <tr key={d}>
                              <td>{d}</td>
                              <td>{[30, 50, 20, 40][k]}</td>
                              <td>12</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                    <div id="lesson-text">
                      <p lang={t('en', 'ta')}>{marked(t(l.explain, l.tamil))}</p>
                      <div className="av-ta" lang={t('ta', 'en')}>
                        <strong>{t('தமிழில்', 'English')}</strong>
                        <div>{marked(t(l.tamil, l.explain))}</div>
                      </div>
                    </div>
                    <button className="av-link" onClick={highlight}>
                      Highlight selection
                    </button>{' '}
                    <small role="status">
                      {message || (marks.length ? marks.length + ' saved' : '')}
                    </small>
                    {((l.sql && !l.field) || l.slug === 'files') && (
                      <p>
                        <a href="/studio/sales.csv" download>
                          Sales CSV ↓
                        </a>
                      </p>
                    )}
                    {c.id === '06' && (
                      <p>
                        <a href="/downloads/data/retail_sales.xlsx" download>
                          Retail workbook ↓
                        </a>
                      </p>
                    )}
                  </>
                )}
              </div>
              <Editor
                lab={l}
                cue={tab === 'Watch' ? cue : null}
                onRun={() => player.current?.pause()}
                watch={tab === 'Watch' ? null : watch}
                onPass={() => save('solved', true)}
              />
            </div>
            {l.sql && l.field && <BikeTable />}
            {l.sql && (
              <div className="av-row between av-continuation">
                <Link to={'/workshops/sql?lesson=' + l.slug}>
                  <Icon name="watch" />
                  {t('Continuous SQL class', 'தொடர் SQL வகுப்பு')}
                </Link>
                {next && (
                  <Link to={labPath(next) + (tab === 'Watch' ? '?watch=1' : '')}>
                    {t('Up next', 'அடுத்து')} · {next.title} →
                  </Link>
                )}
              </div>
            )}
            {l.discussion && (
              <details>
                <summary>
                  {t('Interview question', 'நேர்முகக் கேள்வி')} ·{' '}
                  {t(l.discussion[0], l.assessmentTa?.interview)}
                </summary>
                <p>{l.discussion[1]}</p>
                <p lang="ta">{l.discussion[2]}</p>
              </details>
            )}
            {l.slug.startsWith('rides-') && (
              <Link to="/projects/forecast">
                {t('Replay all 90 test days', '90 நாட்களின் கணிப்பைப் பாருங்கள்')} →
              </Link>
            )}
            {l.field && !l.slug.startsWith('rides-') && (
              <Link
                to={
                  '/projects/' +
                  (l.sql
                    ? 'analyst'
                    : l.course === '11'
                      ? 'scientist'
                      : l.course === '22a'
                        ? 'ml'
                        : 'ai')
                }
              >
                {t('Apply this in a team assignment', 'திட்டத்தில் பயிற்சி செய்யுங்கள்')} →
              </Link>
            )}
            {python && (
              <div className="av-row between av-continuation">
                {l.plot ? (
                  <small>
                    {t(
                      'Charts appear under Output. The first run downloads the plotting tools.',
                      'முதல் முறை வரைபடக் கருவிகள் பதிவிறங்கும். படம் விடைக்குக் கீழே தெரியும்.',
                    )}
                  </small>
                ) : (
                  <span />
                )}
                {next && (
                  <Link to={labPath(next) + (tab === 'Watch' ? '?watch=1' : '')}>
                    {t('Up next', 'அடுத்து')} · {next.title} →
                  </Link>
                )}
              </div>
            )}
            <Tutor lab={l} />
            <details>
              <summary>{t('Line by line', 'வரி வாரியாக')}</summary>
              {l.steps.map((step, k) => (
                <div key={k}>
                  <pre>{l.source.split('\n')[k]}</pre>
                  <p lang="ta">{linesFor(l)[k]}</p>
                  <p>{step}</p>
                </div>
              ))}
            </details>
            <details>
              <summary>{t('Common mistake', 'பொதுவான தவறு')}</summary>
              <p>{t(l.trap, l.assessmentTa?.trap)}</p>
            </details>
          </div>
          {tab === 'Watch' && (
            <>
              <details>
                <summary>More resources · Other recordings and creators</summary>
                <TamilDirectory lesson={l} />
                {clip && <Movie clip={clip} />}
              </details>
            </>
          )}
          {tab === 'Listen' && (
            <>
              <ReadAloud ta={l.tamil} en={l.explain} />
              <p lang="ta">{l.tamil}</p>
              <p>{l.explain}</p>
              {clip?.audio && (
                <>
                  <h3>English audio · {clip.title}</h3>
                  <audio controls src={clip.audio} />
                </>
              )}
            </>
          )}
          {tab === 'Notes' && (
            <div className="av-notes">
              <Paper lab={l} />
              {marks.map((m) => (
                <p key={m}>
                  <mark>{m}</mark>{' '}
                  <button
                    aria-label="Remove highlight"
                    onClick={() =>
                      save(
                        'marks',
                        marks.filter((v) => v !== m),
                      )
                    }
                  >
                    ×
                  </button>
                </p>
              ))}
              <label>
                <span className="av-no-print">My notes · saved on this browser</span>
                <div className="av-print-only">{note}</div>
                <textarea rows="5" value={note} onChange={(e) => save('notes', e.target.value)} />
              </label>
            </div>
          )}
          <div className="av-row av-material">
            {
              <>
                <a href={notebooks + c.slug + '.ipynb'} download>
                  Notebook ↓
                </a>
                <a href={colab + c.slug + '.ipynb'} target="_blank" rel="noreferrer">
                  Open in Colab ↗
                </a>
              </>
            }
            <button onClick={() => download(l.slug + '.txt', offline)}>Offline notes ↓</button>
            <button onClick={() => window.print()}>Print / PDF</button>
            {(solved || passed) && (
              <span>
                {solved ? '✓ Code ' : ''}
                {passed ? '✓ Quiz' : ''}
              </span>
            )}
          </div>
          {quiz && (
            <div className="av-card" ref={quizRef}>
              <h3>{t(l.quiz, l.assessmentTa?.quiz)}</h3>
              {l.choices.map((choice, k) => (
                <button
                  className={'av-option ' + (k !== pick ? '' : pick === l.answer ? 'correct' : 'retry')}
                  key={k}
                  onClick={() => {
                    answer(k)
                    if (k === l.answer) save('passed', true)
                  }}
                >
                  {String.fromCharCode(k + 65)}. {t(choice, l.assessmentTa?.choices[k])}
                </button>
              ))}
              <p role="status">
                {pick !== null &&
                  (pick === l.answer
                    ? t('Correct. ', 'சரி. ') + t(l.reason, l.assessmentTa?.reason)
                    : t('Try again. ', 'மீண்டும் முயற்சி செய்யுங்கள். ') +
                      t(l.trap, l.assessmentTa?.trap))}
              </p>
              {!solved && <p>Run the challenge and match the target to finish this lab.</p>}
            </div>
          )}
          <div className="av-row between av-bottom">
            <Link to={i ? labPath(labs[i - 1]) + (tab === 'Watch' ? '?watch=1' : '') : coursePath(c)}>
              ← {i ? 'Previous' : 'Course'}
            </Link>
            {done[path] ? (
              <>
                <button onClick={() => toggle(path)}>Undo completion</button>
                <Link
                  className="av-btn"
                  to={
                    next
                      ? labPath(next) + (tab === 'Watch' ? '?watch=1' : '')
                      : chapter?.path || coursePath(c)
                  }
                >
                  {next ? 'Next lesson' : chapter ? 'Read chapter' : 'Course overview'} →
                </Link>
              </>
            ) : quiz && passed && solved ? (
              <button className="av-btn" onClick={() => toggle(path)}>
                Mark complete ✓
              </button>
            ) : (
              <button
                className="av-btn"
                onClick={() => {
                  setTab('Learn')
                  open(true)
                  if (quiz) quizRef.current?.scrollIntoView({ block: 'center' })
                }}
              >
                {quiz
                  ? 'Review challenge & quiz'
                  : t('Check your understanding', 'புரிதலைச் சோதிக்கவும்')}{' '}
                →
              </button>
            )}
          </div>
        </article>
      </div>
    </>
  )
}
export default function Lesson() {
  const { pathname } = useLocation(),
    l = lessons.find((l) => labPath(l) === pathname.replace(/\/$/, '')) || lessons[0],
    c = courses.find((c) => c.id === l.course)
  return (
    <Shell title={l.title + ' · ' + c.title} description={l.explain.slice(0, 156)}>
      <LessonBody key={l.slug} l={l} c={c} />
    </Shell>
  )
}

import React, { useState, useRef, useEffect, useMemo } from 'react'
import { useLocation } from '@docusaurus/router'
import Shell, { useStudy, write, read, Link, Icon, Progress, pad } from '../Shell'
import { labPath } from '../courses.mjs'
import { Classroom } from '../Classroom'
import Paper from '../Paper'
import Tutor from '../Tutor'
import times from '../../../scripts/studio/times.json'
import { retail } from './catalog.mjs'
import { project } from './metrics.mjs'
import { defaults, canExport } from './tasks.mjs'
import { Workspace } from './Workspace'
import './retail.css'

function Workbook({ lab }) {
  const { t } = useStudy()
  const bi = lab.group === 'Power BI'
  return (
    <section className="rt-resources">
      <h3>{t('Rebuild it on your computer', 'உங்கள் கணினியில் செயல்படுத்துங்கள்')}</h3>
      <a download href="/downloads/data/retail_sales.xlsx">
        <Icon name="down" /> retail_sales.xlsx
      </a>
      <p>
        {bi
          ? t(
              'In Power BI Desktop import the three worksheets. Check the column names before following these steps.',
              'பவர் பி ஐ டெஸ்க்டாப்பில் மூன்று தாள்களையும் ஏற்றுங்கள். நிரல்களின் பெயர்களைச் சரிபாருங்கள்.',
            )
          : t(
              'Keep an untouched copy. In Excel open Sales, retain the original order and use K to M for your calculations.',
              'மூல நகலைப் பாதுகாத்து வையுங்கள். எக்செல் விற்பனைத் தாளில் வரிசையை மாற்றாமல் கே முதல் எம் வரை கணக்கிடுங்கள்.',
            )}
      </p>
      {bi && (
        <p>
          {t(
            'Use active single-direction links from Products and Customers to Sales by their matching IDs. Use Customers[Region] and Products[Category] for the two slicers.',
            'பொருள் மற்றும் வாடிக்கையாளர் குறியீடுகள் வழியே விற்பனைக்கு ஒருதிசை இணைப்பு அமைத்து பகுதி மற்றும் வகையை வடிகட்டிகளாகப் பயன்படுத்துங்கள்.',
          )}
        </p>
      )}
      <details>
        <summary>{t('Step-by-step guide', 'ஒவ்வொரு படியும்')}</summary>
        <ol>
          {lab.rows.map(([code, en, ta]) => (
            <li key={code}>
              <code>{code}</code>
              <p>{t(en, ta)}</p>
            </li>
          ))}
        </ol>
        {lab.id === 'review' && (
          <p>
            {t(
              'Save your own workbook and PBIX. Add a dated screenshot, filter settings and one failed check with its correction. Retest after refreshing.',
              'உங்கள் கோப்புகளுடன் தேதியிட்ட படம், வடிகட்டிகள், தவறான விடை மற்றும் திருத்தத்தைச் சேர்க்கவும். புதுப்பித்த பின் மீண்டும் சரிபார்க்கவும்.',
            )}
          </p>
        )}
      </details>
      {bi && (
        <p>
          <a href="https://learn.microsoft.com/en-us/power-bi/guidance/star-schema">Star schema ↗</a>　
          <a href="https://learn.microsoft.com/en-us/dax/calculate-function-dax">CALCULATE ↗</a>　
          <a href="https://learn.microsoft.com/en-us/dax/divide-function-dax">DIVIDE ↗</a>
        </p>
      )}
      <small>
        {t(
          'Teaching dataset · April 2024 – March 2026 · INR. The in-browser exercises simulate selected operations. Native reports are created in the desktop apps.',
          'பயிற்சித் தரவு · ஏப்ரல் 2024 முதல் மார்ச் 2026 வரை. உலாவியில் சில செயல்பாடுகளைப் பயிற்சி செய்யலாம். முழு அறிக்கையை கணினி மென்பொருளில் உருவாக்குங்கள்.',
        )}
      </small>
    </section>
  )
}
function Lesson({ lab }) {
  const { s, t, done, toggle } = useStudy()
  const idx = retail.indexOf(lab),
    path = labPath(lab),
    next = retail[idx + 1]
  const entries = s.retail || {},
    state = { ...defaults(lab), ...entries[lab.id] }
  const player = useRef(),
    position = useRef(0)
  const [dataset, setData] = useState(null),
    [failed, fail] = useState(false),
    [attempt, retry] = useState(0),
    [cue, line] = useState(null),
    [choice, pick] = useState(null),
    [mode, modeTo] = useState('class'),
    [start, seek] = useState(null)
  const model = useMemo(() => (dataset ? project(dataset) : null), [dataset])
  function pause() {
    player.current?.pause()
  }
  function edit(patch, preserve = false) {
    const all = read().retail || {},
      prev = all[lab.id] || {}
    const update = patch.reset
      ? { assisted: !!prev.assisted, decision: prev.decision || '', limit: prev.limit || '' }
      : { ...prev, ...patch }
    if (!preserve) {
      delete update.results
      delete update.passed
    }
    if (done[path] && (!update.passed || (lab.id === 'review' && !canExport({ review: update }))))
      toggle(path)
    write({ retail: { ...all, [lab.id]: update } })
  }
  useEffect(() => {
    write({ last: path })
    try {
      const audio = localStorage.getItem('arivu-class-language') || 'ta'
      seek(Number(localStorage.getItem(lab.slug + '-' + audio + '-position')) || 0)
    } catch {
      seek(0)
    }
  }, [path])
  useEffect(() => {
    const controller = new AbortController()
    fail(false)
    fetch('/studio/runtime/retail.json', { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error()
        return r.json()
      })
      .then((data) => {
        if (data.sales.length !== 2400 || !data.products || !data.customers) throw Error()
        setData(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true)
      })
    return () => controller.abort()
  }, [attempt])
  const eligible = state.passed && choice === lab.answer && (lab.id !== 'review' || canExport(entries))
  function memo(field, value) {
    write({ [field]: { ...read()[field], [path]: value } })
  }
  return (
    <div className="av-wrap rt-shell">
      <div className="av-row between av-no-print">
        <Link to="/courses/excel">← Excel & Power BI</Link>
        <div className="av-row">
          <button onClick={() => memo('saved', !s.saved?.[path])}>
            <Icon name="bookmark" size={16} />
            {s.saved?.[path] ? t('Saved', 'சேமிக்கப்பட்டது') : t('Save lesson', 'சேமிக்க')}
          </button>
          <a href="/downloads/data/retail_sales.xlsx" download>
            <Icon name="down" size={16} /> {t('Workbook', 'பயிற்சிக் கோப்பு')}
          </a>
        </div>
      </div>
      <header className="rt-header av-no-print">
        <div>
          <small className="av-overline">
            {lab.group}　/　{pad(idx + 1)} {t('of', '/')} 10　·　{lab.mins} min
          </small>
          <h1>{t(lab.title, lab.ta)}</h1>
        </div>
        <div className="rt-switch">
          <Progress paths={retail.map(labPath)} />
          <nav>
            {retail.map((l, i) => (
              <Link
                key={l.slug}
                aria-label={t(l.title, l.ta)}
                title={t(l.title, l.ta)}
                aria-current={l === lab ? 'step' : undefined}
                to={labPath(l)}
              >
                {done[labPath(l)] ? '✓' : i + 1}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <div className="av-tabs rt-menu">
        {['class', 'notes', 'interview'].map((v, i) => (
          <button
            key={v}
            aria-pressed={mode === v}
            onClick={() => {
              pause()
              modeTo(v)
            }}
          >
            {
              [
                t('Watch & practise', 'பார்த்துப் பயிலுங்கள்'),
                t('Handwritten notes', 'கையெழுத்துக் குறிப்புகள்'),
                t('Interview', 'நேர்முகத் தேர்வு'),
              ][i]
            }
          </button>
        ))}
      </div>
      <div hidden={mode !== 'class'} className="rt-stage">
        <div>
          {start !== null && (
            <Classroom
              lab={lab}
              player={player}
              onCue={line}
              startAt={start}
              onTime={(seconds) => {
                const n = Math.floor(seconds)
                if (n === position.current) return
                position.current = n
                try {
                  const audio = player.current?.src.includes('-en.mp4') ? 'en' : 'ta'
                  localStorage.setItem(
                    lab.slug + '-' + audio + '-position',
                    String(n >= times[lab.slug][audio].at(-1) - 1 ? 0 : n),
                  )
                } catch {}
              }}
            />
          )}
          <Workbook lab={lab} />
          <Tutor lab={lab} />
        </div>
        <div>
          {model ? (
            <Workspace
              lab={lab}
              data={dataset}
              model={model}
              state={state}
              entries={entries}
              edit={edit}
              cue={cue}
              pause={pause}
            />
          ) : failed ? (
            <button className="av-btn" onClick={() => retry(attempt + 1)}>
              {t('Retry workbook load', 'தரவை மீண்டும் ஏற்றவும்')}
            </button>
          ) : (
            <p role="status">{t('Opening the order book…', 'தரவு திறக்கிறது…')}</p>
          )}
          <section className="rt-quiz">
            <small className="av-overline">{t('Quick check', 'வினாடி வினா')}</small>
            <h3>{t(lab.quiz, lab.assessmentTa.quiz)}</h3>
            {lab.choices.map((v, i) => (
              <button key={v} className="av-option" aria-pressed={choice === i} onClick={() => pick(i)}>
                {t(v, lab.assessmentTa.choices[i])}
              </button>
            ))}
            {choice !== null && (
              <p role="status" className={choice === lab.answer ? 'rt-ok' : 'rt-error'}>
                {choice === lab.answer
                  ? t('Correct.', 'சரி.') + ' ' + t(lab.reason, lab.assessmentTa.reason)
                  : t('Try again. Revisit the worked example.', 'மீண்டும் முயற்சி செய்க.')}
              </p>
            )}
            {!eligible && !done[path] && (
              <small>
                {lab.id === 'review'
                  ? t(
                      'Pass the task, add your written handover and answer the quiz.',
                      'பயிற்சி, எழுத்துப்பூர்வ விளக்கம் மற்றும் வினாவை முடிக்கவும்.',
                    )
                  : t(
                      'Pass the task and answer the quiz to mark complete.',
                      'பயிற்சியும் வினாவும் சரியாக இருந்தால் முடித்ததாகக் குறிக்கலாம்.',
                    )}
              </small>
            )}
            <div className="av-row">
              <button
                className="av-btn"
                disabled={!done[path] && !eligible}
                onClick={() => toggle(path)}
              >
                {done[path]
                  ? t('Completed · Undo', 'முடிந்தது · மாற்று')
                  : t('Mark complete', 'முடித்தேன்')}{' '}
                ✓
              </button>
            </div>
          </section>
        </div>
      </div>
      {mode === 'notes' && (
        <div className="rt-notes">
          <Paper lab={lab} />
          <label>
            {t('My notes', 'என் குறிப்புகள்')}
            <textarea
              rows={4}
              value={s.notes?.[path] || ''}
              onChange={(e) => memo('notes', e.target.value)}
              maxLength={3000}
            />
          </label>
          <p className="av-print-only">{s.notes?.[path]}</p>
        </div>
      )}
      {mode === 'interview' && (
        <section className="rt-notes av-card">
          <small className="av-overline">{t('Explain your decision', 'முடிவை விளக்குங்கள்')}</small>
          <h2>{t(lab.discussion[0], lab.assessmentTa.interview)}</h2>
          <p>
            {t(
              'Give an example from your report, then explain how you verified it.',
              'அறிக்கையிலிருந்து உதாரணம் கூறி அதைச் சரிபார்த்த முறையை விளக்குங்கள்.',
            )}
          </p>
          <details>
            <summary>{t('Compare with a sample answer', 'விடையுடன் ஒப்பிடுங்கள்')}</summary>
            <p>{lab.discussion[1]}</p>
            <p lang="ta">{lab.discussion[2]}</p>
          </details>
          <Link to="/interviews">{t('Practise a mock interview', 'மாதிரி நேர்முகத் தேர்வு')} →</Link>
        </section>
      )}
      <div className="rt-bottom av-row between av-no-print">
        <Link to={idx ? labPath(retail[idx - 1]) : '/courses/excel'}>
          ← {idx ? t('Previous', 'முந்தையது') : t('Course', 'பாடம்')}
        </Link>
        <Link to={next ? labPath(next) : '/lessons/excel-sales'}>
          {next ? t(next.title, next.ta) : t('Cross-check with Python', 'பைத்தானில் ஒப்பிடுங்கள்')} →
        </Link>
      </div>
    </div>
  )
}
export default function Retail() {
  const { pathname } = useLocation()
  const lab = retail.find((u) => labPath(u) === pathname.replace(/\/$/, '')) || retail[0]
  return (
    <Shell title={lab.title + ' · Excel & Power BI'} description={lab.explain}>
      <Lesson key={lab.slug} lab={lab} />
    </Shell>
  )
}

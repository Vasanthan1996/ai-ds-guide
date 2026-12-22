import React, { useState, useEffect, useRef } from 'react'
import { useLocation } from '@docusaurus/router'
import Shell, { useStudy, write, read, Link, repo, Icon, pad } from '../Shell'
import { roles } from '../courses.mjs'
import { runPython, help, download } from '../Editor'
import { briefs } from './briefs.mjs'
import { compare, pythonCheck, sqlCheck, passed, ready } from './checks.mjs'
import { portfolio } from './export.mjs'
import { BikeTable } from './BikeTable'
import './workshop.css'

export const office = (id) => '/projects/' + id
export function ProjectLinks({ role, compact = false }) {
  const { s, t } = useStudy()
  const list = roles.filter((r) => !role || role === r.id)
  return (
    <section className="av-assign">
      {!compact && (
        <>
          <h2>{t('Work on a team assignment', 'வேலைக்கான பயிற்சி')}</h2>
          <p>
            {t(
              'Start with a brief. Write your own code, test it on changing inputs and explain your decision in a portfolio report.',
              'ஒரு பணியைத் தேர்ந்தெடுத்து நீங்களே நிரல் எழுதுங்கள். மாறும் தரவில் சோதித்து முடிவை அறிக்கையில் விளக்குங்கள்.',
            )}
          </p>
        </>
      )}
      <div className={role ? '' : 'av-pick-grid'}>
        {list.map((r) => {
          const b = briefs[r.id],
            entry = s.evidence?.[r.id] || {}
          return (
            <Link key={r.id} className="av-pick" to={office(r.id)}>
              <span className="av-pick-icon">
                <Icon name={r.icon} size={24} />
              </span>
              <span>
                <small>
                  {r.title} · {b.duration}
                </small>
                <b>{t(b.title, b.ta)}</b>
                <small>
                  {ready(b, entry)
                    ? t('Portfolio ready', 'அறிக்கை தயார்')
                    : passed(b, entry) + ' / 3 ' + t('tasks passed', 'பயிற்சிகள் முடிந்தன')}{' '}
                  · {b.skill}
                </small>
              </span>
              <Icon name="arrow" />
            </Link>
          )
        })}
      </div>
    </section>
  )
}
function save(role, patch) {
  const all = read().evidence || {}
  write({ evidence: { ...all, [role]: { ...all[role], ...patch } } })
}
function Workspace({ role, brief, task, record, next }) {
  const { t } = useStudy()
  const [code, setCode] = useState(record.code ?? task.starter)
  const [mounted, mount] = useState(false),
    [error, fail] = useState(''),
    [status, statusText] = useState(''),
    [results, show] = useState(record.version === 1 ? record.results : null)
  const [assisted, assist] = useState(!!record.assisted),
    [see, view] = useState(false)
  const parent = useRef(),
    editor = useRef(),
    current = useRef(code),
    runRef = useRef(),
    attempt = useRef(assisted)
  function update(value) {
    runRef.current?.abort()
    current.current = value
    setCode(value)
    fail('')
    show(null)
    save(role, { [task.id]: { code: value, assisted: attempt.current, version: 1 } })
  }
  function replace(text) {
    editor.current?.set(text)
    update(text)
  }
  useEffect(() => {
    let active = true
    import(/* webpackIgnore: true */ '/studio/runtime/editor.js')
      .then((mod) => {
        if (!active) return
        editor.current = mod.mount(parent.current, current.current, !!brief.sql, update)
        mount(true)
      })
      .catch(() => {})
    return () => {
      active = false
      runRef.current?.abort()
      editor.current?.destroy()
    }
  }, [])
  async function run() {
    if (status) return
    const controller = new AbortController()
    runRef.current = controller
    const signal = controller.signal
    let timer
    function statusUpdate(text, started) {
      if (signal.aborted) return
      statusText(text)
      if (started) {
        clearTimeout(timer)
        timer = setTimeout(() => controller.abort(), 30000)
      }
    }
    const stop = new Promise((_, reject) => {
      timer = setTimeout(() => controller.abort(), 240000)
      signal.addEventListener(
        'abort',
        () => reject(Error('Stopped. Check the connection or try a smaller calculation.')),
        { once: true },
      )
    })
    fail('')
    show(null)
    statusText(t('Starting checks…', 'சோதனை தொடங்குகிறது…'))
    save(role, { [task.id]: { code, assisted: attempt.current, version: 1 } })
    async function execute() {
      if (brief.sql) {
        const { executeSQL } = await import(/* webpackIgnore: true */ '/studio/runtime/sql.js')
        return executeSQL(signal, statusUpdate, (conn) => sqlCheck(conn, task, code))
      }
      const reply = await runPython(pythonCheck(task, code), '', signal, statusUpdate)
      try {
        return JSON.parse(reply.text.split('\n').at(-1))
      } catch {
        throw Error('Return a value for each input. Check the function name and return type.')
      }
    }
    try {
      const data = await Promise.race([stop, execute()])
      if (current.current !== code || signal.aborted) return
      const checked = compare(task, data)
      show(checked)
      save(role, {
        [task.id]: {
          code,
          version: 1,
          assisted: attempt.current,
          checked: checked.every((r) => r.pass),
          results: checked,
        },
      })
    } catch (e) {
      if (current.current === code) fail(e.message + (!signal.aborted ? ' ' + help(e.message) : ''))
    } finally {
      clearTimeout(timer)
      controller.abort()
      runRef.current = null
      statusText('')
    }
  }
  const ok = results?.filter((r) => r.pass).length || 0
  const complete = ok === task.cases.length
  return (
    <>
      <section className="av-desks">
        <div className="av-instructions">
          <small className="av-overline">
            {brief.skill}　/　{task.cases.length} {t('checks', 'சோதனைகள்')}
          </small>
          <h2>{t(task.title, task.ta)}</h2>
          <p>{t(task.brief, task.tamil)}</p>
          <div className="av-require">
            <b>{t('Expected format', 'விடையின் வடிவம்')}</b>
            <div>{task.contract}</div>
          </div>
          <details open={!!brief.sql}>
            <summary>{t('Input guide', 'உள்ளீட்டு விளக்கம்')}</summary>
            <p>{brief.contract}</p>
          </details>
          <details>
            <summary>{t('Example input and result', 'எடுத்துக்காட்டு')}</summary>
            <small>
              {task.cases[0][0]} {brief.sql ? '· first and last id' : ''}
            </small>
            <pre>
              {JSON.stringify(task.cases[0][1])}
              {'\n→ '}
              {JSON.stringify(task.cases[0][2])}
            </pre>
          </details>
          <Link to={'/lessons/' + task.lab + '?watch=1'}>
            <Icon name="watch" />
            {t('Watch the related lesson', 'தொடர்புடைய பாடம்')}
          </Link>
        </div>
        <div>
          <div className="av-editor av-check-editor">
            <div className="av-row">
              <Icon name="code" />
              <strong>
                {task.id}.{brief.sql ? 'sql' : 'py'}
              </strong>
              <button onClick={() => download(task.id + (brief.sql ? '.sql' : '.py'), code)}>
                {t('Save code', 'சேமி')} ↓
              </button>
            </div>
            <div ref={parent} />
            {!mounted && (
              <textarea
                className="av-plain"
                aria-label="Your submission"
                value={code}
                onChange={(e) => update(e.target.value)}
              />
            )}
            <div className="av-row">
              <button
                className="av-btn"
                disabled={!status && !code.trim()}
                onClick={status ? () => runRef.current.abort() : run}
              >
                <Icon name={status ? 'close' : 'play'} size={15} />
                {status ? t('Stop', 'நிறுத்து') : t('Run checks', 'சோதிக்கவும்')}
              </button>
              <small aria-live="polite">
                {status ||
                  (results
                    ? ok + ' / ' + results.length + ' ' + t('passed', 'சரி')
                    : t('Draft · this browser', 'வரைவு · இந்த உலாவியில்'))}
              </small>
            </div>
          </div>
          <div className="av-checks" aria-live="polite">
            {error && <pre role="alert">{error}</pre>}
            {results?.map((r) => (
              <details key={r.name} open={!r.pass}>
                <summary>
                  <b className={r.pass ? 'good' : 'bad'}>{r.pass ? '✓' : '×'}</b> {r.name}
                </summary>
                <p>{brief.sql ? 'Sample range and variant' : 'Arguments'}</p>
                <pre>{JSON.stringify(r.input)}</pre>
                <p>Expected</p>
                <pre>{JSON.stringify(r.expected)}</pre>
                <p>Returned</p>
                <pre>{JSON.stringify(r.actual)}</pre>
              </details>
            ))}
          </div>
          <details>
            <summary>{t('Show a hint', 'குறிப்பு')}</summary>
            {task.hint}
          </details>
          {see ? (
            <div className="av-reference">
              <b>{t('Reference solution', 'மாதிரி விடை')}</b>
              <pre>{task.example}</pre>
              <p>{task.review}</p>
              <button disabled={!!status} onClick={() => replace(task.example)}>
                {t('Replace my code with the reference', 'மாதிரி நிரலைப் பயன்படுத்துக')}
              </button>
            </div>
          ) : (
            <button
              className="av-link"
              disabled={!!status}
              onClick={() => {
                assist(true)
                attempt.current = true
                view(true)
                save(role, { [task.id]: { ...record, code, assisted: true } })
              }}
            >
              {t('View reference and mark as assisted', 'மாதிரி விடையைப் பாருங்கள்')}
            </button>
          )}
          {assisted && (
            <small className="av-assisted">
              {t('Reference viewed · included in your report', 'மாதிரி விடை பார்த்தது அறிக்கையில் சேரும்')}
            </small>
          )}
          {complete && (
            <section className="av-check-pass">
              <h3>{t('All cases passed', 'எல்லாச் சோதனைகளும் சரி')}</h3>
              <p>{task.review}</p>
              <button onClick={next}>{t('Continue', 'தொடர்க')} →</button>
            </section>
          )}
        </div>
      </section>
      {brief.sql && <BikeTable />}
    </>
  )
}
function Handoff({ brief, role, entry }) {
  const { t } = useStudy()
  const [status, set] = useState('')
  const complete = ready(brief, entry)
  async function exportWork() {
    try {
      set('Preparing files…')
      const { pack } = await import(/* webpackIgnore: true */ '/studio/runtime/archive.js')
      let csv = ''
      if (brief.sql) {
        const response = await fetch('/studio/bike-days.csv')
        if (!response.ok) throw Error()
        csv = await response.text()
        if (!csv.startsWith('id,ride_date') || csv.trim().split('\n').length !== 732) throw Error()
      }
      download('arivu-' + role + '.zip', pack(portfolio(brief, entry, csv)), 'application/zip')
      set('Archive prepared. Review your README before sharing.')
    } catch {
      set('Download failed. Reconnect and retry. Your draft is still here.')
    }
  }
  return (
    <div className="av-desks">
      <section className="av-handoff">
        <h2>{t('Explain your decision', 'முடிவை விளக்குங்கள்')}</h2>
        <p>
          {t(
            'Write in Tamil or English. Your notes stay here and go into your ZIP. A mentor should review the reasoning.',
            'தமிழிலோ ஆங்கிலத்திலோ எழுதலாம். குறிப்புகள் இந்த உலாவியிலும் பதிவிறக்கும் கோப்பிலும் இருக்கும். காரணத்தை வழிகாட்டியுடன் சரிபாருங்கள்.',
          )}
        </p>
        {brief.prompts.map((q, i) => (
          <label key={q}>
            {q}
            <textarea
              rows={3}
              maxLength={4000}
              value={entry.notes?.[i] || ''}
              onChange={(e) => save(role, { notes: { ...entry.notes, [i]: e.target.value } })}
            />
          </label>
        ))}
        <button className="av-btn" disabled={!complete} onClick={exportWork}>
          {t('Download portfolio', 'திட்டத்தைப் பதிவிறக்குக')} ↓
        </button>
        <p role="status">
          {status ||
            (!complete
              ? t(
                  'Pass all three tasks and answer each question to unlock the ZIP.',
                  'மூன்று பயிற்சிகளையும் முடித்து ஒவ்வொரு கேள்விக்கும் பதிலளிக்கவும்.',
                )
              : '')}
        </p>
      </section>
      <section>
        <h3>{t('What goes into your ZIP', 'கோப்பில் உள்ளவை')}</h3>
        <p>
          Source code, test cases, a decision record, local checks and a read-only report server. Any
          reference use is recorded. Review files before running or publishing.
        </p>
        <h3>{t('Rehearse a release', 'வெளியீட்டுப் பயிற்சி')}</h3>
        <p>
          Extract the archive. In the folder, use a Python 3.12 virtual environment. Run the checks and
          start the local server.
        </p>
        <pre>
          {brief.sql ? 'python -m pip install duckdb\n' : ''}python check.py{'\n'}python serve_report.py
        </pre>
        <p>
          Open <code>http://127.0.0.1:8765/report</code>. Stop with Ctrl+C. Break a rule, rerun the checks,
          then restore the passing version. Record the failure and recovery. This exercise serves a local
          report.
        </p>
        <h3>{t('Independent extension', 'அடுத்த தனிப்பயிற்சி')}</h3>
        <p>{brief.next}</p>
        {['ml', 'ai'].includes(role) ? (
          <a href={repo + '/tree/main/examples/' + (role === 'ml' ? 'churn-service' : 'capstone-copilot')}>
            Open service and tests ↗
          </a>
        ) : (
          <a download href={'/studio/notebooks/' + brief.portfolio + '.ipynb'}>
            Project notebook ↓
          </a>
        )}
      </section>
    </div>
  )
}
function Assignment({ role }) {
  const { s, t } = useStudy()
  const brief = briefs[role],
    entry = s.evidence?.[role] || {},
    who = roles.find((r) => r.id === role)
  const [step, change] = useState(0)
  const task = brief.tasks[step],
    nav = useRef()
  function choose(i) {
    change(i)
    nav.current.scrollIntoView({ block: 'start' })
  }
  return (
    <div className="av-wrap av-section av-workshop">
      <div className="av-row between">
        <Link to="/projects">← {t('Projects', 'திட்டங்கள்')}</Link>
        <Link to={'/paths/' + role}>{who.title} →</Link>
      </div>
      <header className="av-banner">
        <div>
          <small>
            {t('Team assignment', 'செயல்திட்டம்')}　·　{brief.duration}
          </small>
          <h1>{t(brief.title, brief.ta)}</h1>
          <div>{t(brief.goal, brief.goalTa)}</div>
        </div>
        <div className="av-badge-count">
          <b>{passed(brief, entry)} / 3</b>
          <small>{t('tasks passed', 'பயிற்சிகள் முடிந்தன')}</small>
        </div>
      </header>
      <nav className="av-task-nav" ref={nav} aria-label="Assignment tasks">
        {[...brief.tasks, { title: 'Portfolio', ta: 'அறிக்கை' }].map((item, i) => (
          <button key={i} aria-pressed={i === step} onClick={() => choose(i)}>
            <span>{entry[item.id]?.checked ? '✓' : pad(i + 1)}</span>
            {t(item.title, item.ta)}
          </button>
        ))}
      </nav>
      {task ? (
        <Workspace
          key={task.id}
          task={task}
          brief={brief}
          record={entry[task.id] || {}}
          role={role}
          next={() => choose(step + 1)}
        />
      ) : (
        <Handoff brief={brief} entry={entry} role={role} />
      )}
      <p className="av-privacy">
        {t(
          'Your work is saved in this browser. Clearing site data removes drafts. These are practice checks. Review your decisions with another person.',
          'இந்த உலாவியின் தரவை நீக்கினால் பயிற்சிகளும் நீங்கும். முடிவுகளை இன்னொருவருடன் விவாதியுங்கள்.',
        )}
      </p>
    </div>
  )
}
export default function Workshop() {
  const role = useLocation().pathname.split('/')[2]
  return (
    <Shell title={briefs[role].title} description={briefs[role].goal}>
      <Assignment role={role} key={role} />
    </Shell>
  )
}

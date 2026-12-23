import { linesFor } from './ta.mjs'
import React, { useState, useRef, useEffect } from 'react'
import { Icon, useStudy } from './Shell'

const runtime = '/studio/runtime/'
export function help(msg) {
  for (const [pattern, tip] of [
    [/NameError/, 'Check spelling and capital letters. Define the name before using it.'],
    [
      /SyntaxError|IndentationError/,
      'Check the marked line, indentation, brackets and matching quotes.',
    ],
    [/TypeError/, 'Check which values are numbers and which are quoted text.'],
    [/ZeroDivisionError/, 'A denominator was zero. Check for it before dividing.'],
    [/ValueError/, 'Check the input format. Numeric conversions need digits.'],
    [/KeyError|Binder Error/, 'Compare the column name with the table, including spaces.'],
    [/Catalog Error/, 'Check table names. Start with sales, rentals, reviews or targets.'],
    [/ModuleNotFoundError/, 'Try the notebook in Colab for packages outside this browser lab.'],
    [/fetch|network/i, 'Reconnect and try again. This lab downloads its runtime on the first run.'],
  ])
    if (pattern.test(msg)) return tip
  return 'Read the last line first. Compare your changes with the worked example.'
}
export function runPython(code, stdin, signal, status) {
  return new Promise((resolve, reject) => {
    const w = new Worker(runtime + 'python.js')
    signal.addEventListener('abort', () => w.terminate(), { once: true })
    w.onerror = (e) => reject(Error(e.message || 'Python worker failed to load.'))
    w.onmessage = ({ data }) => {
      if (data.status) status(data.status, data.ready)
      else if (data.error) reject(Error(data.error))
      else resolve({ text: data.result.trim(), figures: data.figures || [] })
    }
    w.postMessage({ code, stdin })
  })
}
export function download(name, text, mime = 'text/plain') {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([text], { type: mime }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
export function Editor({ lab: l, onPass, cue, onRun, watch, initialCode, onEdit }) {
  const { t } = useStudy()
  const [revealed, reveal] = useState(false)
  const [figures, plot] = useState([])
  const [code, setCode] = useState(initialCode ?? l.source),
    [stdin, input] = useState('3')
  const [output, setOutput] = useState(null),
    [error, setError] = useState(''),
    [status, setStatus] = useState(''),
    [wide, expand] = useState(false),
    [step, show] = useState(-1)
  const parent = useRef(),
    editor = useRef(),
    abort = useRef(),
    latest = useRef(initialCode ?? l.source)
  function update(value) {
    latest.current = value
    onEdit?.(value)
    setCode(value)
    setError('')
    setOutput(null)
    plot([])
    show(-1)
  }
  function replace(value) {
    editor.current?.set(value)
    update(value)
  }
  const [loaded, ready] = useState(false)
  useEffect(() => {
    let gone = false
    import(/* webpackIgnore: true */ '/studio/runtime/editor.js')
      .then((mod) => {
        if (!gone) {
          editor.current = mod.mount(parent.current, latest.current, l.sql, update)
          ready(true)
        }
      })
      .catch(() => {})
    function exit(e) {
      if (e.key === 'Escape') expand(false)
    }
    window.addEventListener('keydown', exit)
    return () => {
      gone = true
      editor.current?.destroy()
      abort.current?.abort()
      window.removeEventListener('keydown', exit)
    }
  }, [])
  async function run() {
    onRun?.()
    const controller = new AbortController()
    abort.current = controller
    const { signal } = controller
    setStatus(l.sql ? 'Starting DuckDB…' : 'Starting Python…')
    setOutput(null)
    plot([])
    setError('')
    // WebAssembly initialisation and package downloads are separate from user execution.
    let timer
    let stopMessage = 'Stopped by you.'
    const limit = (milliseconds, message) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        stopMessage = message
        controller.abort()
      }, milliseconds)
    }
    const report = (message, ready) => {
      if (signal.aborted) return
      setStatus(message)
      if (ready) limit(30000, 'Code ran for 30 seconds. Check loops or reduce the input size.')
    }
    try {
      const stop = new Promise((_, fail) => {
        signal.addEventListener('abort', () => fail(Error(stopMessage)), { once: true })
        limit(240000, 'Setup took over four minutes. Check your connection and try again.')
      })
      const execute = async () =>
        l.sql
          ? (await import(/* webpackIgnore: true */ '/studio/runtime/sql.js')).query(
              code,
              signal,
              report,
            )
          : runPython(code, stdin, signal, report)
      const response = await Promise.race([stop, execute()])
      const result = l.sql ? response : response.text
      const images = l.sql ? [] : response.figures
      if (l.plot && !images.length)
        throw Error('Create the chart before finishing the exercise. Leave the figure open for display.')
      if (latest.current === code) {
        plot(images)
        setOutput(result)
        if (result === l.target && code !== l.source) onPass()
      }
    } catch (e) {
      setError(String(e.message))
    } finally {
      clearTimeout(timer)
      controller.abort()
      setStatus('')
    }
  }
  return (
    <div className={'av-work' + (wide ? ' full' : '')}>
      <div className="av-editor">
        <div className="av-row">
          <Icon name="code" />
          <strong>{l.sql ? 'SQL · DuckDB' : 'Python 3'}</strong>
          <button
            aria-label="Reset code"
            onClick={() => {
              replace(l.source)
              input('3')
            }}
          >
            <Icon name="reset" />
          </button>
          <button aria-label={wide ? 'Collapse editor' : 'Expand editor'} onClick={() => expand(!wide)}>
            <Icon name={wide ? 'close' : 'expand'} />
          </button>
        </div>
        {cue != null && (
          <div className="av-line-cue">
            <small>In the video · Line {cue + 1}</small>
            <code>{l.source.split('\n')[cue]}</code>
          </div>
        )}
        <div ref={parent} />
        {!loaded && (
          <textarea
            aria-label="Edit code"
            className="av-plain"
            spellCheck="false"
            value={code}
            onChange={(e) => update(e.target.value)}
          />
        )}
        {(l.slug === 'input' || code.includes('input(')) && (
          <label>
            Input{' '}
            <input
              value={stdin}
              onChange={(e) => {
                input(e.target.value)
                setOutput(null)
                plot([])
              }}
            />
          </label>
        )}
        <div className="av-row">
          <button className="av-btn" onClick={status ? () => abort.current.abort() : run}>
            <Icon name={status ? 'close' : 'play'} size={15} />
            {status ? 'Stop' : t('Run code', 'இயக்கு')}
          </button>
          <button onClick={() => show(step === l.steps.length - 1 ? -1 : step + 1)}>
            {step < 0
              ? t('Step through', 'படிப்படியாக')
              : step === l.steps.length - 1
                ? 'Close steps'
                : 'Next line'}{' '}
            <Icon name="arrow" size={17} />
          </button>
        </div>
        {watch && (
          <button className="av-replay" onClick={watch}>
            <Icon name="watch" />
            {t('Watch how it works', 'காணொளியில் கற்க')} · தமிழ் / EN
          </button>
        )}
        {step >= 0 && (
          <div className="av-step" role="status">
            <small>
              Worked example · Line {step + 1} / {l.steps.length}
            </small>
            <pre>{l.source.split('\n')[step]}</pre>
            <div lang="ta">{linesFor(l)[step]}</div>
            {l.steps[step]}
          </div>
        )}
        <div className="av-output" aria-live="polite">
          <small>{status || (!error && output === null ? 'Expected output' : 'Output')}</small>
          {!error && output === null && !watch && !revealed ? (
            <button onClick={() => reveal(true)}>
              {t('Predict first · Reveal output', 'முதலில் யோசியுங்கள் · விடை')}
            </button>
          ) : (
            <pre>
              {error ||
                (output === null
                  ? l.expected
                  : output || (figures.length ? 'Chart generated' : 'No text printed'))}
            </pre>
          )}
          {figures.map((uri, i) => (
            <figure className="av-figure" key={i}>
              <img src={'data:image/png;base64,' + uri} alt={l.title + ' · Python plot ' + (i + 1)} />
              <figcaption>
                <a download={l.slug + '-' + (i + 1) + '.png'} href={'data:image/png;base64,' + uri}>
                  Save chart ↓
                </a>
              </figcaption>
            </figure>
          ))}
          {error ? (
            <p>{help(error)}</p>
          ) : (
            output !== null && (
              <p>
                {output === l.target && code !== l.source
                  ? '✓ Challenge output matched'
                  : output === l.expected
                    ? '✓ Example output matched'
                    : 'Compare the result with the target below.'}
              </p>
            )
          )}
        </div>
      </div>
      <div className="av-task">
        <h3>{t('Try it yourself', 'நீங்களே முயற்சி செய்யுங்கள்')}</h3>
        <p>{t(l.task, l.film?.taskTa)}</p>
        <details>
          <summary>{t('Show hint', 'குறிப்பு')}</summary>Look for <code>{l.from}</code> in the example.
          Expected challenge output<pre>{l.target}</pre>
        </details>
        <details>
          <summary>{t('See solution', 'விடை')}</summary>Replace <code>{l.from}</code> with{' '}
          <code>{l.to}</code>.<pre>{l.solution}</pre>
          <button onClick={() => replace(l.solution)}>Load solution</button>
        </details>
        <button onClick={() => download(l.slug + (l.sql ? '.sql' : '.py'), code)}>Save my code ↓</button>
      </div>
    </div>
  )
}

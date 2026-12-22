import React, { useEffect, useRef, useState } from 'react'
import { useStudy, Link, Icon } from './Shell'
import { linesFor } from './ta.mjs'
import talks from './talks.mjs'
import { lessons } from './lessons.mjs'
import { labPath, byId } from './courses.mjs'

export function TamilDirectory({ lesson }) {
  const options = talks.filter((v) => !lesson || v.lesson === lesson.slug)
  const [filter, set] = useState('')
  if (!options.length) return null
  return (
    <div className="av-classes">
      <h3>தமிழில் வகுப்புகள் · Tamil lessons</h3>
      <small>
        Creator chapters on YouTube · Opens in a new tab. Follow the Tamil prompt, then try it in Arivu.
        Check for Tamil under Audio track if YouTube selects a dub.
      </small>
      {!lesson && (
        <select value={filter} aria-label="Filter tutorial" onChange={(e) => set(e.target.value)}>
          <option value="">All teachers</option>
          {[...new Set(options.map((v) => v.author))].map((author) => (
            <option key={author}>{author}</option>
          ))}
        </select>
      )}
      {options
        .filter((v) => !filter || v.author === filter)
        .map((v) => {
          const l = lessons.find((l) => l.slug === v.lesson)
          return (
            <div className="av-talk" key={v.url}>
              <a href={v.url} target="_blank" rel="noreferrer">
                <Icon name="play" size={14} /> {v.time} · {v.title} ↗
              </a>
              <small>{v.author}</small>
              <p lang="ta">{v.note}</p>
              {!lesson && l && <Link to={labPath(l)}>Practise · {byId(l.course).title} →</Link>}
            </div>
          )
        })}
    </div>
  )
}
const chapters = {
  missing: [
    ['1:40', 100, 'Inspect the original table'],
    ['4:10', 250, 'Find the blanks'],
    ['14:20', 860, 'Start with the first quartile'],
    ['25:00', 1500, 'Check the lower fence'],
    ['30:40', 1840, 'Repeat across columns'],
  ],
  validation: [
    ['5:00', 300, 'Hold out test rows'],
    ['14:10', 850, 'Mean absolute error'],
    ['24:10', 1450, 'Regularisation notes'],
    ['35:00', 2100, 'Compare penalised models'],
  ],
}
function LocalVideo({ lab }) {
  const [url, load] = useState(''),
    [error, set] = useState(false)
  const player = useRef()
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  const first = lab.slug === 'outliers' ? 'missing' : lab.slug
  return (
    <details>
      <summary>Watch a class recording from your device</summary>
      <p>
        Choose a video you have permission to watch. It stays on your device. You can keep the recording
        open beside the code.
      </p>
      <input
        type="file"
        aria-label="Open class recording"
        accept="video/*"
        onChange={(e) => {
          const f = e.target.files[0]
          if (f) {
            set(false)
            load(URL.createObjectURL(f))
          }
        }}
      />
      {url && (
        <>
          <video src={url} controls playsInline ref={player} onError={() => set(true)} />
          {error ? (
            <p role="status">This browser could not play the file. Try an MP4 supported by your device.</p>
          ) : (
            chapters[first] && (
              <>
                <p>
                  Chapter cues for{' '}
                  {first === 'missing' ? 'Arivu preprocessing class 1' : 'Arivu validation class 4'} ·
                  approximate
                </p>
                <div className="av-row">
                  {chapters[first].map(([stamp, s, title]) => (
                    <button
                      key={s}
                      onClick={() => {
                        player.current.currentTime = s
                        player.current.play().catch(() => {})
                      }}
                    >
                      {stamp} {title}
                    </button>
                  ))}
                </div>
              </>
            )
          )}
          <button onClick={() => load('')}>Close recording</button>
        </>
      )}
    </details>
  )
}
export function Classroom({ lab: l }) {
  const { t } = useStudy(),
    ta = linesFor(l)
  const [i, step] = useState(0),
    [playing, play] = useState(false),
    [status, set] = useState(''),
    [rate, speed] = useState(1)
  const last = l.steps.length + 1
  const text =
    i === 0
      ? l.tamil
      : i === last
        ? 'இப்போது விடையைப் பாருங்கள். நீங்கள் நினைத்தது சரியா? ஒரு மதிப்பை மட்டும் மாற்றி மறுபடியும் இயக்கிப் பாருங்கள்.'
        : ta[i - 1]
  useEffect(() => {
    if (!playing) return
    let stopped = false
    const synth = window.speechSynthesis
    const voice = synth?.getVoices().find((v) => v.lang.toLowerCase().startsWith('ta'))
    function next() {
      if (!stopped) {
        if (i < last) step(i + 1)
        else play(false)
      }
    }
    const fallback = () => {
      if (!stopped) {
        set('Tamil voice unavailable. Following the written Tamil steps.')
        timer = setTimeout(next, Math.max(5500, text.length * 82) / rate)
      }
    }
    let timer
    if (voice) {
      set('தமிழில் கேளுங்கள் · Device voice')
      const u = new SpeechSynthesisUtterance(text)
      u.lang = voice.lang
      u.voice = voice
      u.rate = 0.91 * rate
      u.onend = next
      u.onerror = fallback
      synth.speak(u)
    } else fallback()
    return () => {
      stopped = true
      clearTimeout(timer)
      synth?.cancel()
    }
  }, [i, playing, rate])
  return (
    <>
      <div className="av-classroom av-card">
        <div className="av-row between">
          <b lang="ta">படிப்படியாகக் கற்போம்</b>
          <small>
            {i + 1} / {last + 1}
          </small>
        </div>
        <h2>{l.question}</h2>
        <div lang="ta" aria-live="polite">
          {text}
        </div>
        {i > 0 && i < last && (
          <>
            <pre>
              {l.source
                .split('\n')
                .slice(0, i)
                .map((line, n) => (
                  <span key={n} className={n === i - 1 ? 'current' : ''}>
                    {line}
                    {'\n'}
                  </span>
                ))}
            </pre>
            <p>{l.steps[i - 1]}</p>
          </>
        )}
        {i === last && (
          <>
            <pre>{l.expected}</pre>
            <p>{l.task}</p>
          </>
        )}
        {i === 0 && <p>{l.explain}</p>}
        <div className="av-row">
          <button
            className="av-btn"
            onClick={() => {
              if (i === last && !playing) step(0)
              play(!playing)
            }}
          >
            {playing ? 'Pause' : i === last ? 'Replay' : 'Play walkthrough'}
          </button>
          <button disabled={!i} onClick={() => step(i - 1)}>
            ← {t('Back', 'முந்தையது')}
          </button>
          <button disabled={i === last} onClick={() => step(i + 1)}>
            {t('Next', 'அடுத்தது')} →
          </button>
          <select value={rate} aria-label="Playback speed" onChange={(e) => speed(+e.target.value)}>
            {[0.75, 1, 1.25, 1.5].map((r) => (
              <option value={r} key={r}>
                {r}×
              </option>
            ))}
          </select>
        </div>
        <small role="status">
          {playing
            ? status
            : 'Animated code walkthrough · Uses the Tamil voice on your device when available.'}
        </small>
      </div>
      <LocalVideo lab={l} />
    </>
  )
}

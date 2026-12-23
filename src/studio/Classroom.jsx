import React, { useEffect, useRef, useState } from 'react'
import { useStudy, Link, Icon } from './Shell'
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
            <p role="status">
              This browser could not play the file. Try an MP4 supported by your device.
            </p>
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
import { scenes } from '../../scripts/studio/film-script.mjs'
import timings from '../../scripts/studio/times.json'

export const clock = (sec) => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0')
const labels = {
  story: 'நிகழ்வு',
  concept: 'விளக்கம்',
  line: 'வரி',
  predict: 'கணிப்பு',
  output: 'விடை',
  try: 'பயிற்சி',
}
export function Classroom({
  lab: l,
  player,
  onCue,
  onFinish,
  autoPlay,
  onLanguage,
  startAt = 0,
  onTime,
}) {
  const { t } = useStudy()
  const [lang, change] = useState(() => {
      try {
        return typeof window !== 'undefined' && localStorage.getItem('arivu-class-language') === 'en'
          ? 'en'
          : 'ta'
      } catch {
        return 'ta'
      }
    }),
    [index, step] = useState(0),
    [playing, play] = useState(false),
    [error, fail] = useState(''),
    [speed, rate] = useState(1)
  const start = useRef(autoPlay || startAt ? { seconds: startAt, resume: !!autoPlay } : null)
  const script = scenes(l),
    times = timings[l.slug][lang],
    current = script[index]
  const title = (scene) =>
    lang === 'en'
      ? scene[1]
      : (l.retail && scene[0] === 'line' ? 'படி' : labels[scene[0]]) +
        (scene[0] === 'line' ? ' ' + (scene[5] + 1) : '')
  const stem = l.slug + '-' + lang
  const url = '/studio/class/' + stem + '.mp4'
  useEffect(() => {
    try {
      if (localStorage.getItem('arivu-class-language') === 'en') change('en')
    } catch {}
  }, [])
  useEffect(() => {
    onCue(current[5] ?? null)
  }, [index])
  function jump(n) {
    step(n)
    if (player.current.readyState) player.current.currentTime = times[n] + 0.065
    else start.current = { n, resume: playing }
  }
  function begin() {
    player.current.play().catch((e) => {
      if (e.name !== 'AbortError') fail('Press play in the video or open the MP4 below.')
    })
  }
  function switchTo(next) {
    if (next === lang) return
    start.current = { n: index, resume: playing }
    play(false)
    fail('')
    change(next)
    onLanguage?.(next)
    try {
      localStorage.setItem('arivu-class-language', next)
    } catch {}
  }
  return (
    <>
      <section className="av-player" aria-label="Arivu video lesson">
        <div className="av-row between">
          <strong>
            <Icon name="watch" /> Arivu class
          </strong>
          <div className="av-switch">
            {['ta', 'en'].map((v) => (
              <button key={v} lang={v} aria-pressed={v === lang} onClick={() => switchTo(v)}>
                {v === 'ta' ? 'தமிழ்' : 'English'}
              </button>
            ))}
          </div>
        </div>
        <video
          key={stem}
          ref={player}
          src={url}
          controls
          playsInline
          preload="metadata"
          onEnded={onFinish}
          onPlay={() => {
            play(true)
            fail('')
          }}
          onPause={() => play(false)}
          onError={() => fail('Playback unavailable. Use the transcript below or open the MP4.')}
          onLoadedMetadata={(e) => {
            e.currentTarget.playbackRate = speed
            if (start.current) {
              const { n, seconds, resume } = start.current
              start.current = null
              if (seconds != null)
                e.currentTarget.currentTime = Math.min(
                  seconds,
                  Math.max(0, e.currentTarget.duration - 0.25),
                )
              else jump(n)
              if (resume) begin()
            }
          }}
          onTimeUpdate={(e) => {
            if (!start.current) {
              onTime?.(e.currentTarget.currentTime)
              const at = e.currentTarget.currentTime
              step(
                Math.max(
                  0,
                  Math.min(
                    script.length - 1,
                    times.findLastIndex((s) => s <= at + 0.01),
                  ),
                ),
              )
            }
          }}
        >
          {['ta', 'en'].map((v) => (
            <track
              key={v}
              kind="captions"
              srcLang={v}
              label={v === 'ta' ? 'தமிழ்' : 'English'}
              src={'/studio/runtime/' + stem + '-' + v + '.vtt'}
            />
          ))}
        </video>
        {error && <p role="alert">{error}</p>}
        <div className="av-row between">
          <button className="av-btn" onClick={() => (playing ? player.current.pause() : begin())}>
            {playing ? t('Pause', 'நிறுத்து') : t('Play lesson', 'காணொளி')}
          </button>
          <button disabled={!index} onClick={() => jump(index - 1)}>
            ← {t('Back', 'பின்')}
          </button>
          <button disabled={index === script.length - 1} onClick={() => jump(index + 1)}>
            {t('Next', 'அடுத்து')} →
          </button>
          <select
            aria-label="Playback speed"
            value={speed}
            onChange={(e) => {
              rate(+e.target.value)
              player.current.playbackRate = +e.target.value
            }}
          >
            {[0.75, 1, 1.25, 1.5, 2].map((s) => (
              <option value={s} key={s}>
                {s}×
              </option>
            ))}
          </select>
        </div>
        <button
          className="av-to-code"
          onClick={() => {
            player.current.pause()
            document.querySelector('.av-work')?.scrollIntoView({ block: 'start' })
          }}
        >
          {l.retail
            ? t('Try the task', 'பயிற்சியைச் செய்யுங்கள்')
            : t('Try the code below', 'கீழே இயக்கிப் பாருங்கள்')}{' '}
          ↓
        </button>
        <div className="av-spoken" lang={lang}>
          <b>
            {index + 1} / {script.length} · {title(current)}
          </b>
          <div>{current[lang === 'ta' ? 3 : 2]}</div>
        </div>
        <details>
          <summary>
            {t('Chapters & transcript', 'பகுதிகளும் உரையும்')} · {clock(times.at(-1))}
          </summary>
          {script.map((scene, n) => (
            <button
              key={n}
              className="av-caption"
              lang={lang}
              aria-current={index === n ? 'step' : undefined}
              onClick={() => jump(n)}
            >
              <b>
                {clock(times[n])}　{title(scene)}
              </b>
              {scene[lang === 'ta' ? 3 : 2]}
            </button>
          ))}
        </details>
        <div className="av-row between">
          <small>
            {t('Original animation · Synthetic voice', 'அரிவு உருவாக்கம் · செயற்கைக் குரல்')}
          </small>
          <a href={url} download>
            MP4 ↓
          </a>
        </div>
      </section>
      <LocalVideo lab={l} />
    </>
  )
}

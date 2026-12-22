import React, { useEffect, useState, useRef } from 'react'
import { Link, Icon, useStudy } from './Shell'
import media from './generated/media.json'
export { media }
export const videoBy = (slug) => media.find((m) => m.slug === slug)
export function ReadAloud({ en, ta }) {
  const [status, set] = useState('')
  useEffect(() => () => window.speechSynthesis?.cancel(), [])
  function start(tamil) {
    const synth = window.speechSynthesis
    if (!synth) return set('Speech synthesis is unavailable in this browser. Read the transcript below.')
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(tamil ? ta : en)
    utterance.lang = tamil ? 'ta-IN' : 'en-IN'
    const v = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(tamil ? 'ta' : 'en'))
    if (tamil && !v)
      return set('Install a Tamil voice on your device to listen in Tamil. The Tamil transcript is below.')
    if (v) utterance.voice = v
    utterance.rate = 0.9
    utterance.onend = () => set('')
    utterance.onerror = (e) => {
      if (!['interrupted', 'canceled'].includes(e.error))
        set('Voice unavailable. Use the transcript below.')
    }
    set('Reading…')
    synth.speak(utterance)
  }
  return (
    <>
      <div className="av-row">
        <button className="av-btn" onClick={() => start(true)}>
          தமிழில் கேளுங்கள்
        </button>
        <button onClick={() => start(false)}>English</button>
        <button
          onClick={() => {
            window.speechSynthesis?.cancel()
            set('')
          }}
        >
          Stop
        </button>
      </div>
      <small role="status">{status || 'Uses voices available on this device.'}</small>
    </>
  )
}
export function Movie({ clip }) {
  const { s } = useStudy()
  const player = useRef()
  const [lines, set] = useState([]),
    [sec, time] = useState(0)
  useEffect(() => {
    set([])
    time(0)
    let gone = false
    if (clip.audio)
      fetch('/studio/runtime/' + clip.slug + '.json')
        .then((r) => r.json())
        .then((d) => {
          if (!gone) set(d)
        })
        .catch(() => {})
    return () => {
      gone = true
    }
  }, [clip])
  return (
    <div className="av-film">
      <h3>{clip.title}</h3>
      <p>Arivu · English narration · Tamil on screen</p>
      <video
        key={clip.slug}
        ref={player}
        controls
        playsInline
        preload="metadata"
        poster={clip.poster}
        src={clip.video}
        onTimeUpdate={(e) => time(e.target.currentTime)}
      >
        {clip.audio &&
          ['ta', 'en'].map((lang, i) => (
            <track
              key={lang}
              src={'/studio/runtime/' + clip.slug + (i + 1) + '.vtt'}
              kind="subtitles"
              srcLang={lang}
              label={i ? 'English' : 'தமிழ்'}
            />
          ))}
      </video>
      <div className="av-row">
        <a href={clip.interactive} target="_blank" rel="noreferrer">
          Interactive replay ↗
        </a>
        <a href={clip.video} download>
          MP4 ↓
        </a>
        {clip.audio && (
          <a href={clip.audio} download>
            Audio ↓
          </a>
        )}
      </div>
      {lines.length > 0 && (
        <>
          <h3>Follow along</h3>
          <div className="av-transcript">
            {lines.map(([start, ta, en], i) => (
              <button
                className={sec >= start && sec < (lines[i + 1]?.[0] ?? Infinity) ? 'now' : ''}
                key={i}
                onClick={() => {
                  player.current.currentTime = start
                  player.current.play().catch(() => {})
                }}
              >
                <b>
                  {Math.floor(start / 60)}:{String(Math.floor(start % 60)).padStart(2, '0')}
                </b>
                <span>
                  {s.ta ? ta : en}
                  <small>{s.ta ? en : ta}</small>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
export function VideoLibrary({ selected }) {
  const [group, pick] = useState(selected?.slug.slice(0, 2) || 'py')
  const chosen = media.filter((c) => c.slug.startsWith(group))
  return (
    <div className="av-columns">
      <div>
        <div className="av-row">
          {[
            ['py', 'Python'],
            ['st', 'Statistics'],
            ['ai', 'AI & data'],
          ].map(([slug, name]) => (
            <button className={group === slug ? 'active' : ''} key={slug} onClick={() => pick(slug)}>
              {name}
            </button>
          ))}
        </div>
        <div className="av-list av-scroll">
          {chosen.map((c) => (
            <Link
              key={c.slug}
              className={c === (chosen.includes(selected) ? selected : chosen[0]) ? 'active' : ''}
              to={'/videos?v=' + c.slug}
            >
              <Icon name="play" size={14} />
              {c.title}
            </Link>
          ))}
        </div>
      </div>
      <Movie clip={chosen.includes(selected) ? selected : chosen[0]} />
    </div>
  )
}

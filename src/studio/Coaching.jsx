import enTimes from '../../scripts/studio/prompts-en.json'
import taTimes from '../../scripts/studio/prompts-ta.json'
import React, { useState, useEffect, useRef } from 'react'
import { signals } from './questions.mjs'

// Each video frame is reduced in memory to a brightness estimate and change from the last frame.
export function Camera() {
  const video = useRef(),
    generation = useRef(0),
    stop = useRef(() => {})
  const [status, set] = useState('off'),
    [advice, tip] = useState('')
  useEffect(() => {
    function hide() {
      if (document.hidden) {
        stop.current()
        set('off')
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      stop.current()
    }
  }, [])
  async function enable() {
    const id = ++generation.current
    stop.current = () => {
      generation.current++
    }
    set('waiting')
    let media
    try {
      media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      const close = () => media.getTracks().forEach((t) => t.stop())
      if (id !== generation.current) {
        close()
        return
      }
      const v = video.current
      v.srcObject = media
      const canvas = document.createElement('canvas')
      canvas.width = 48
      canvas.height = 36
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      let last,
        activity = 0
      const timer = setInterval(() => {
        if (v.readyState < 2) return
        ctx.drawImage(v, 0, 0, 48, 36)
        const data = ctx.getImageData(0, 0, 48, 36).data
        let total = 0,
          delta = 0,
          center = 0
        for (let j = 0; j < data.length; j += 4) {
          const x = (j / 4) % 48,
            y = Math.floor(j / 192)
          const light = (data[j] + 2 * data[j + 1] + data[j + 2]) / 4
          total += light
          if (x >= 12 && x < 36 && y >= 6 && y < 30) center += light
          if (last) delta += Math.abs(data[j + 1] - last[j + 1])
        }
        last = data
        const mean = total / (48 * 36)
        activity = Math.max(0, Math.min(4, activity + (delta / 1728 > 14 ? 1 : -1)))
        const light =
          mean < 58
            ? 'Dim picture. Try a light in front of you.'
            : mean > 218
              ? 'Bright picture. Reduce glare.'
              : center / 576 < mean - 28
                ? 'The centre is darker than the background. Try facing the light.'
                : 'Lighting looks even.'
        tip(
          light +
            (activity >= 2
              ? ' Lots of movement in the frame. Check the camera and background.'
              : ' Frame looks steady.'),
        )
      }, 600)
      stop.current = () => {
        generation.current++
        clearInterval(timer)
        close()
        v.srcObject = null
      }
      media.getVideoTracks()[0].onended = () => {
        stop.current()
        set('off')
      }
      set('on')
    } catch {
      media?.getTracks().forEach((t) => t.stop())
      if (id === generation.current) set('denied')
    }
  }
  return (
    <div className="av-camera">
      <div className="av-row between">
        <strong>Camera check</strong>
        {['on', 'waiting'].includes(status) ? (
          <button
            onClick={() => {
              stop.current()
              set('off')
              tip('')
            }}
          >
            Turn camera off
          </button>
        ) : (
          <button className="av-btn light" onClick={enable}>
            Turn camera on
          </button>
        )}
      </div>
      <div hidden={status !== 'on'} className="av-preview">
        <video autoPlay muted playsInline ref={video} />
        <span />
      </div>
      {status === 'waiting' && <p>Waiting for permission…</p>}
      {status === 'denied' && <p>Camera unavailable. Check site permissions or continue without it.</p>}
      {status === 'on' && <p role="status">{advice}</p>}
      <small>
        Optional local preview. Measures lighting and movement across the frame. No recording or appearance
        score.
      </small>
      <details>
        <summary>How do I look on camera?</summary>
        <p>
          Use the guide to centre your head and shoulders. Keep your eyes near the top third. Check that
          your clothes are comfortable and clear against the background. Raise your screen to eye level and
          remove anything private from view.
        </p>
      </details>
    </div>
  )
}

export function Answer({ promptId, ta, onAnswer }) {
  const [value, type] = useState(''),
    [partial, preview] = useState(''),
    [error, set] = useState('')
  const [listening, hear] = useState(false),
    [speaking, say] = useState(false),
    [seconds, elapsed] = useState(0)
  const [support, available] = useState({}),
    recognizer = useRef(),
    active = useRef(),
    started = useRef()
  const player = useRef(null)
  const [track, from, to] = (ta ? taTimes : enTimes)[promptId]
  const lang = ta ? 'ta-IN' : 'en-IN'
  function stop() {
    const r = recognizer.current
    recognizer.current = null
    if (r) r.abort()
    if (active.current) {
      active.current = null
      player.current?.pause()
    }
  }
  useEffect(() => {
    available({
      hear: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
      speak: true,
    })
    const timer = setInterval(() => {
      if (started.current) elapsed(Math.floor((Date.now() - started.current) / 1000))
    }, 1000)
    function hide() {
      if (document.hidden) {
        stop()
        say(false)
        hear(false)
        preview('')
      }
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      stop()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])
  function speak() {
    if (speaking) {
      stop()
      say(false)
      return
    }
    set('')
    const el = player.current
    active.current = el
    el.currentTime = from
    say(true)
    el.play().catch(() => {
      if (active.current !== el) return
      set('Could not play this question. Read it above and type or dictate a reply.')
      active.current = null
      say(false)
    })
  }
  function listen() {
    if (listening) {
      recognizer.current?.stop()
      return
    }
    set('')
    try {
      const Speech = window.SpeechRecognition || window.webkitSpeechRecognition
      const r = new Speech()
      r.lang = lang
      r.continuous = true
      r.interimResults = true
      recognizer.current = r
      r.onresult = (e) => {
        if (recognizer.current !== r) return
        let draft = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const result = e.results[i],
            part = result[0].transcript.trim()
          if (result.isFinal) type((v) => (v + ' ' + part).trim())
          else draft += ' ' + part
        }
        preview(draft)
      }
      r.onerror = (e) => {
        if (recognizer.current === r)
          set('Speech input stopped (' + e.error + '). Type or edit your answer below.')
      }
      r.onend = () => {
        if (recognizer.current === r) {
          recognizer.current = null
          hear(false)
          preview('')
        }
      }
      r.start()
      hear(true)
      started.current ??= Date.now()
    } catch {
      recognizer.current = null
      set('Speech recognition unavailable. Type your reply instead.')
    }
  }
  const text = (value + ' ' + partial).trim(),
    s = signals(text)
  return (
    <>
      <audio
        ref={player}
        preload="metadata"
        src={'/studio/class/interview-' + track + '-' + (ta ? 'ta' : 'en') + '.mp3'}
        onTimeUpdate={(e) => {
          if (e.currentTarget.currentTime >= to - 0.2) {
            e.currentTarget.pause()
            active.current = null
            say(false)
          }
        }}
        onEnded={() => {
          active.current = null
          say(false)
        }}
      />
      <div className="av-row">
        {support.speak && (
          <button disabled={listening} onClick={speak}>
            {speaking ? 'Stop reading' : 'Read question aloud'}
          </button>
        )}
        {support.hear && (
          <button disabled={speaking} className="av-btn light" onClick={listen}>
            {listening ? 'Stop listening' : 'Use microphone'}
          </button>
        )}
      </div>
      <small>
        {support.hear
          ? 'Optional voice input may send audio to your browser’s speech provider. Stop listening and check the transcript before submitting.'
          : 'Speech recognition is unavailable here. Type your reply or use device dictation.'}
      </small>
      {error && <p role="alert">{error}</p>}
      <label>
        Your answer
        <textarea
          rows={6}
          value={value}
          readOnly={listening}
          onChange={(e) => {
            started.current ??= Date.now()
            type(e.target.value)
          }}
        />
      </label>
      {listening && <p role="status">Listening… {partial}</p>}
      <div className="av-advice">
        <b>
          {s.words} words · {seconds}s
        </b>
        {s.fillers >= 2 && <p>Try a short pause instead of repeating filler words.</p>}
        {seconds > 90 && <p>Wrap up with the outcome and one lesson you learned.</p>}
        {s.words > 28 && !s.metric && (
          <p>If you measured an outcome, give the number and what you compared it with.</p>
        )}
        {s.words > 90 && <p>Trim background detail. Keep the decision, reason and result.</p>}
      </div>
      <button
        disabled={!value.trim() || listening}
        className="av-btn"
        onClick={() => onAnswer(value.trim(), seconds)}
      >
        Submit answer →
      </button>
    </>
  )
}

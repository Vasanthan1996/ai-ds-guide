import React, { useRef, useState, useEffect } from 'react'
import { linesFor } from './ta.mjs'
import { useStudy } from './Shell'

function Ink({ slug }) {
  const key = 'arivu-ink-' + slug
  const pad = useRef(),
    ink = useRef([]),
    draw = useRef(false)
  const [pen, color] = useState('#243e96'),
    [message, set] = useState('')
  function paint() {
    const ctx = pad.current.getContext('2d')
    ctx.fillStyle = '#fffdf4'
    ctx.fillRect(0, 0, 1200, 480)
    ctx.fillStyle = '#d8e1ef'
    for (let y = 39; y < 480; y += 40) ctx.fillRect(0, y, 1200, 2)
    ctx.lineWidth = 4
    ctx.lineCap = ctx.lineJoin = 'round'
    for (const [c, points] of ink.current) {
      ctx.strokeStyle = c
      ctx.beginPath()
      ctx.moveTo(...points[0])
      for (const p of points) ctx.lineTo(...p)
      ctx.stroke()
    }
  }
  useEffect(() => {
    try {
      ink.current = JSON.parse(localStorage.getItem(key)) || []
    } catch {}
    paint()
  }, [key])
  function save() {
    draw.current = false
    paint()
    try {
      localStorage.setItem(key, JSON.stringify(ink.current))
      set('Saved in this browser.')
    } catch {
      set('Storage full. Save a PNG before leaving.')
    }
  }
  function point(e) {
    const r = pad.current.getBoundingClientRect()
    return [
      Math.round(((e.clientX - r.left) * 1200) / r.width),
      Math.round(((e.clientY - r.top) * 480) / r.height),
    ]
  }
  return (
    <div className="av-pad">
      <div className="av-row av-no-print">
        <b>Write or draw</b>
        {['#243e96', '#b5263a', '#006453'].map((c, i) => (
          <button
            key={c}
            aria-label={['Blue ink', 'Red ink', 'Green ink'][i]}
            aria-pressed={pen === c}
            style={{ background: c }}
            onClick={() => color(c)}
          />
        ))}
        <button
          onClick={() => {
            ink.current.pop()
            save()
          }}
        >
          Undo
        </button>
        <button
          onClick={() => {
            const a = document.createElement('a')
            a.href = pad.current.toDataURL()
            a.download = slug + '-notes.png'
            a.click()
          }}
        >
          Save PNG ↓
        </button>
      </div>
      <canvas
        width="1200"
        height="480"
        aria-label="Drawing pad. For text use My notes below."
        ref={pad}
        onPointerDown={(e) => {
          if (!e.isPrimary) return
          pad.current.setPointerCapture(e.pointerId)
          draw.current = true
          ink.current.push([pen, [point(e)]])
          paint()
        }}
        onPointerMove={(e) => {
          if (draw.current && e.isPrimary) {
            ink.current.at(-1)[1].push(point(e))
            paint()
          }
        }}
        onLostPointerCapture={(e) => {
          if (draw.current && e.isPrimary) save()
        }}
      />
      <small className="av-no-print" role="status">
        {message || 'Use a pen, finger or mouse. Undo removes your last stroke.'}
      </small>
    </div>
  )
}
export default function Paper({ lab: l }) {
  const { t } = useStudy()
  const ta = linesFor(l)
  return (
    <>
      <div className="av-paper">
        <div className="av-row between">
          <b>Arivu　/　Field notes</b>
          <button onClick={() => window.print()}>{t('Print notes / PDF', 'குறிப்புகள் / PDF')} ↓</button>
        </div>
        <h2>{t(l.question, l.ta)}</h2>
        <p lang="ta">{l.tamil}</p>
        <p lang="en">{l.explain}</p>
        <h3>
          {l.retail
            ? t('Follow the steps', 'படிப்படியாக')
            : t('Follow the code', 'நிரலைப் புரிந்துகொள்ளுங்கள்')}{' '}
          ↓
        </h3>
        {l.steps.map((text, i) => (
          <div className="av-margin" key={i}>
            <code>{l.source.split('\n')[i]}</code>
            <div>
              <p lang="en">↳ {text}</p>
              <div lang="ta">{ta[i]}</div>
            </div>
          </div>
        ))}
        <h3>{t('What appears on screen?', 'திரையில் என்ன தெரியும்?')}</h3>
        <pre>{l.expected}</pre>
        <p>
          <mark>{t('Watch out', 'கவனம்')}</mark>　{t(l.trap, l.assessmentTa?.trap)}
        </p>
        <p>
          <mark>{t('Try it', 'முயன்று பாருங்கள்')}</mark>　{t(l.task, l.taskTa)}
        </p>
        <h3>{t('Interview check', 'நேர்முகத் தேர்வு')}</h3>
        <p>{t(l.quiz, l.assessmentTa?.quiz)}</p>
        <p>
          → {t(l.choices[l.answer], l.assessmentTa?.choices[l.answer])}　
          {t(l.reason, l.assessmentTa?.reason)}
        </p>
      </div>
      <Ink slug={l.slug} />
    </>
  )
}

import React, { useState, useRef, useEffect } from 'react'
import { useLocation } from '@docusaurus/router'
import Shell, { useStudy, Link, read, write, pad, Icon } from '../Shell'
import { Classroom, clock } from '../Classroom'
import { Editor } from '../Editor'
import { lessons } from '../lessons.mjs'
import { BikeTable } from './BikeTable'
import { colab } from '../study.mjs'
import times from '../../../scripts/studio/times.json'
import './workshop.css'
const labs = lessons.filter((l) => l.sql)
const duration = (list, lang) => list.reduce((sum, l) => sum + times[l.slug][lang].at(-1), 0)
const find = (slug) => labs.findIndex((l) => l.slug === slug)
function SQLRoom() {
  const { s, t } = useStudy()
  const { search } = useLocation()
  const requested = find(new URLSearchParams(search).get('lesson'))
  const [index, select] = useState(Math.max(requested, 0)),
    [lang, language] = useState('ta'),
    [cue, line] = useState(null)
  const [auto, play] = useState(false),
    [start, seek] = useState(0),
    [end, finish] = useState(false),
    [pause, hold] = useState(false),
    [loaded, ready] = useState(false)
  const player = useRef(),
    anchor = useRef(),
    last = useRef(-1)
  const lab = labs[index]
  const path = '/lessons/' + lab.slug
  const solved = s.solved || {}
  useEffect(() => {
    try {
      const prev = JSON.parse(localStorage.getItem('arivu-sql-place') || '{}')
      const audio = localStorage.getItem('arivu-class-language') === 'en' ? 'en' : 'ta'
      language(audio)
      if (requested < 0 && find(prev.slug) >= 0) {
        select(find(prev.slug))
        seek(prev.lang === audio && Number.isFinite(prev.seconds) ? prev.seconds : 0)
      }
    } catch {}
    ready(true)
  }, [requested])
  function remember(slug, seconds) {
    try {
      localStorage.setItem('arivu-sql-place', JSON.stringify({ slug, seconds, lang }))
    } catch {}
  }
  function jump(i, continuePlaying = false) {
    player.current?.pause()
    if (i >= labs.length) {
      finish(true)
      return
    }
    if (i < 0) return
    play(continuePlaying)
    line(null)
    finish(false)
    last.current = -1
    seek(0)
    select(i)
    remember(labs[i].slug, 0)
    if (i === index && player.current) {
      player.current.currentTime = 0
    }
    if (!continuePlaying) anchor.current?.scrollIntoView({ block: 'start' })
  }
  return (
    <div className="av-wrap av-workshop av-sql-room av-section">
      <div className="av-row between">
        <Link to="/courses/sql">← SQL &amp; databases</Link>
        <Link to="/projects/analyst">{t('Analyst assignment', 'செயல்திட்டம்')} →</Link>
      </div>
      <div className="av-class-header">
        <small className="av-overline">
          {t('Continuous class', 'தொடர் வகுப்பு')}　·　{clock(duration(labs, lang))}　·　DuckDB
        </small>
        <h1>{t('From a query to a staffing decision', 'வினாவிலிருந்து பணியாளர் திட்டம் வரை')}</h1>
        <p>
          {t(
            'Learn on four days of tea sales. Then investigate two years of bike rentals and test a weekly forecast. Pause anytime to run your own query.',
            'நான்கு நாட்களின் தேநீர் விற்பனையில் தொடங்குங்கள். பிறகு இரண்டு வருட மிதிவண்டித் தரவில் ஒரு வாரக் கணிப்பைச் சோதியுங்கள். எப்போது வேண்டுமானாலும் நிறுத்தி நீங்களே இயக்கலாம்.',
          )}
        </p>
      </div>
      <div className="av-session-bar av-row between" ref={anchor}>
        <div>
          <small>
            {pad(index + 1)} / 12　·　{clock(duration(labs.slice(0, index), lang))}
          </small>
          <h2>{lab.title}</h2>
        </div>
        <label>
          <input type="checkbox" checked={pause} onChange={(e) => hold(e.target.checked)} />{' '}
          {t('Pause after each chapter', 'ஒவ்வொரு பகுதியிலும் நிறுத்துக')}
        </label>
      </div>
      {loaded && (
        <div className="av-split" key={lab.slug}>
          <div>
            <Classroom
              lab={lab}
              player={player}
              onCue={line}
              startAt={start}
              autoPlay={auto}
              onLanguage={language}
              onTime={(time) => {
                const n = Math.floor(time)
                if (n !== last.current) {
                  last.current = n
                  remember(lab.slug, n)
                }
              }}
              onFinish={() => {
                if (index === labs.length - 1 || pause) finish(true)
                else jump(index + 1, true)
              }}
            />
            {end && (
              <section className="av-check-pass">
                {index === labs.length - 1 ? (
                  <Link to="/projects/analyst">
                    {t('Try the independent assignment', 'தனியாகப் பயிற்சி செய்யுங்கள்')} →
                  </Link>
                ) : (
                  <button onClick={() => jump(index + 1, true)}>
                    {t('Play next chapter', 'அடுத்த பகுதி')} →
                  </button>
                )}
              </section>
            )}
            <div className="av-row between av-chapter-links">
              <button disabled={index === 0} onClick={() => jump(index - 1)}>
                ← {t('Previous chapter', 'முந்தைய பகுதி')}
              </button>
              {index < labs.length - 1 && (
                <button onClick={() => jump(index + 1)}>{t('Next chapter', 'அடுத்த பகுதி')} →</button>
              )}
            </div>
            {lab.field ? (
              <BikeTable />
            ) : (
              <p>
                <a href="/studio/sales.csv" download>
                  sales(day, cups, price) ↓
                </a>
              </p>
            )}
            <Link to={path}>{t('Review notes & take the quiz', 'குறிப்புகள் மற்றும் வினாடி வினா')} →</Link>
          </div>
          <Editor
            lab={lab}
            cue={cue}
            initialCode={s.sqlDrafts?.[lab.slug]}
            onEdit={(code) => write({ sqlDrafts: { ...read().sqlDrafts, [lab.slug]: code } })}
            onRun={() => player.current?.pause()}
            onPass={() => write({ solved: { ...read().solved, [path]: true } })}
          />
        </div>
      )}
      <div className="av-row between">
        <h2>{t('Chapters', 'பகுதிகள்')}</h2>
        <small>
          {labs.filter((x) => solved['/lessons/' + x.slug]).length} / 12{' '}
          {t('challenges solved', 'பயிற்சிகள் முடிந்தன')}
        </small>
      </div>
      <div className="av-playlist">
        {labs.map((x, i) => (
          <button key={x.slug} aria-current={i === index ? 'step' : undefined} onClick={() => jump(i)}>
            <small>{clock(duration(labs.slice(0, i), lang))}</small>
            <span>{x.title}</span>
            {solved['/lessons/' + x.slug] ? '✓' : <Icon name="play" size={14} />}
          </button>
        ))}
      </div>
      <div className="av-row av-material">
        <a href="/studio/notebooks/sql.ipynb" download>
          SQL notebook ↓
        </a>
        <a href={colab + 'sql.ipynb'} target="_blank" rel="noreferrer">
          Open in Colab ↗
        </a>
        <Link to="/projects/analyst">Apply the skills →</Link>
      </div>
      <small>
        {t(
          'Your last position and class edits are saved in this browser. The separate lesson pages keep the original examples.',
          'இந்த உலாவியில் வகுப்பின் இடமும் உங்கள் நிரலும் சேமிக்கப்படும். தனிப் பாடங்களில் அசல் எடுத்துக்காட்டு இருக்கும்.',
        )}
      </small>
    </div>
  )
}
export default function SQLClass() {
  return (
    <Shell
      title="SQL workshop · Tamil and English"
      description="Write queries, audit data, use SQL windows and evaluate a forecast with 731 daily records."
    >
      <SQLRoom />
    </Shell>
  )
}

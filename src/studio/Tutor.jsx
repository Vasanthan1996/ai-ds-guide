import React, { useEffect, useState } from 'react'
import { useStudy, Link } from './Shell'
import { lessons } from './lessons.mjs'
import { labPath } from './courses.mjs'
import { linesFor } from './ta.mjs'

const terms = (s) =>
  [...new Set(s.toLowerCase().match(/[\p{L}\p{M}\p{N}_]+/gu) || [])].filter(
    (w) =>
      w.length > 1 &&
      !/^(the|where|which|what|how|when|is|does|why|do|in|can|we|it|to|use|an|this|of|for|explain|என்ன|எப்படி|ஏன்)$/.test(
        w,
      ),
  )
function find(question, lab) {
  const words = terms(question)
  return lessons
    .map((l) => {
      const title = terms(l.question + ' ' + l.title)
      const body = terms([l.explain, l.tamil, l.source, l.trap, ...l.steps, ...linesFor(l)].join(' '))
      const score = words.reduce((sum, w) => sum + (title.includes(w) ? 4 : body.includes(w) ? 1 : 0), 0)
      return { l, score: score && score + (l === lab ? 1 : 0) }
    })
    .sort((a, b) => b.score - a.score)[0]
}
export default function Tutor({ lab }) {
  const { t } = useStudy()
  const [q, ask] = useState(''),
    [result, set] = useState(null),
    [enabled, ready] = useState(false),
    [busy, wait] = useState(false)
  useEffect(() => {
    if (window.LanguageModel?.availability)
      window.LanguageModel.availability()
        .then((v) => ready(v === 'available'))
        .catch(() => {})
  }, [])
  async function submit(e) {
    e.preventDefault()
    const question = q.trim()
    if (!question) return
    const { l, score } = find(question, lab)
    const current = lab && /(?:line|வரி)\s*\d+/i.test(question) ? lab : score ? l : lab
    if (!current) return set({ empty: true })
    const n = Number(question.match(/(?:line|வரி)\s*(\d+)/i)?.[1]) - 1
    const i = current.steps[n] ? n : null
    set({ l: current, i, matched: !!score })
    if (!enabled || /[\u0b80-\u0bff]/.test(question)) return
    let session
    try {
      wait(true)
      session = await window.LanguageModel.create()
      const answer = await session.prompt(
        [
          'You are a patient English tutor. Use only the provided lesson. Give a hint with one example in under 90 words. Say when the lesson does not cover a question. Do not include links.',
          'Lesson',
          current.title,
          current.explain,
          current.source,
          ...current.steps,
          current.trap,
          'Question',
          question,
        ].join('\n'),
      )
      set({ l: current, i, answer, matched: !!score })
    } catch {
      ready(false)
    } finally {
      wait(false)
      session?.destroy()
    }
  }
  const l = result?.l,
    i = result?.i
  return (
    <details className="av-tutor">
      <summary>{t('Ask a study question', 'பாடத்தில் சந்தேகமா?')}</summary>
      <form onSubmit={submit}>
        <p>
          {enabled
            ? 'On-device AI for English questions. Check its answer against the lesson. Tamil questions use course search.'
            : 'Search the lesson explanations in Tamil or English. On-device AI is unavailable here.'}
        </p>
        <div className="av-row">
          <input
            type="search"
            className="av-find"
            aria-label="Study question"
            maxLength={350}
            value={q}
            placeholder={lab ? 'Explain line 1' : 'How do I fill missing values?'}
            onChange={(e) => ask(e.target.value)}
          />
          <button disabled={busy || !q.trim()} className="av-btn">
            {busy ? 'Thinking…' : t('Ask', 'கேளுங்கள்')}
          </button>
        </div>
      </form>
      <div aria-live="polite">
        {result?.empty && <p>No matching lesson yet. Try a short term like median or SQL.</p>}
        {l && (
          <>
            <p>
              {result.matched ? 'Closest lesson' : 'Current lesson'} ·{' '}
              <Link to={labPath(l)}>{l.title}</Link>
            </p>
            {result.answer && (
              <p>
                <b>AI hint</b> · {result.answer}
              </p>
            )}
            {i !== null && <pre>{l.source.split('\n')[i]}</pre>}
            <p lang="ta">{i !== null ? linesFor(l)[i] : l.tamil}</p>
            <p>{i !== null ? l.steps[i] : l.explain}</p>
            <p>
              <b>Watch for this</b> · {l.trap}
            </p>
          </>
        )}
      </div>
    </details>
  )
}

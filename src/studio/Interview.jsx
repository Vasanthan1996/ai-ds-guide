import React, { useState, useEffect, useRef } from 'react'
import { Link, useStudy, write } from './Shell'
import { byId, roles, courses, labPath, coursePath } from './courses.mjs'
import { lessons, matchesCourse } from './lessons.mjs'
import { Answer, Camera } from './Coaching'
import { download } from './Editor'
import { questions, matchSkills, projectOf, signals, feedback } from './questions.mjs'

const defaults = {
  analyst: ['07', '06', '09'],
  scientist: ['11', '05', '10'],
  ml: ['12', '22a', '21'],
  ai: ['18', '19', '22b'],
}
function Mock() {
  const { s, t } = useStudy()
  const [role, choose] = useState(defaults[s.role] ? s.role : 'analyst'),
    [ta, language] = useState(!!s.ta)
  const [resume, parse] = useState(''),
    [project, edit] = useState(''),
    [error, set] = useState(''),
    [busy, wait] = useState(false)
  const [session, begin] = useState(null),
    [answers, save] = useState([]),
    [done, end] = useState(false)
  useEffect(() => {
    if (defaults[s.role]) choose(s.role)
  }, [s.role])
  useEffect(() => {
    language(!!s.ta)
  }, [s.ta])
  const match = matchSkills(resume),
    picked = [...new Set([...match, ...defaults[role]])].slice(0, 3)
  const file = useRef(),
    heading = useRef()
  function update(text) {
    parse(text)
    edit(projectOf(text))
  }
  async function read(e) {
    const f = e.target.files[0]
    if (!f) return
    set('')
    wait(true)
    update('')
    try {
      const { extract } = await import(/* webpackIgnore: true */ '/studio/runtime/resume.mjs')
      const text = (await extract(f)).trim()
      if (!text) throw Error()
      update(text.slice(0, 40000))
    } catch {
      set(
        'Could not read the file. Use a text PDF, DOCX or TXT up to 6 MB and 12 PDF pages, or paste your project details.',
      )
    } finally {
      wait(false)
      if (file.current) file.current.value = ''
    }
  }
  const say = (en, tamil) => (ta ? tamil : en)
  const job = roles.find((r) => r.id === role)?.title
  function start() {
    const focus = project.trim() ? ' “' + project.trim() + '”' : ''
    const opening = {
      promptId: 'intro',
      en:
        'For this ' +
        job +
        ' role, explain one decision you personally made in ' +
        (focus ? 'this project.' : 'a recent project.') +
        focus +
        ' What was the outcome?',
      ta:
        job +
        ' பணிக்காக உங்கள் திட்டத்தைப் பற்றிச் சொல்லுங்கள்.' +
        focus +
        ' நீங்கள் எடுத்த ஒரு முடிவு என்ன? அதன் விளைவு என்ன?',
      example:
        'I checked where sales totals first diverged. I found a duplicate join, grouped payments by order and compared the revised total to the ledger. I would describe the actual discrepancy and the test I added.',
    }
    begin([opening, ...picked.map((id) => questions.find((q) => q.course === id))])
    parse('')
    edit('')
    set('')
  }
  const index = answers.length,
    turn = session?.[index]
  useEffect(() => {
    if (session) heading.current?.focus()
  }, [index, done])
  function submit(text, seconds) {
    if (!index) {
      const { metric, owner } = signals(text)
      const [en, ta, example] = !owner
        ? [
            'Which part was your own responsibility? How did you verify it?',
            'உங்கள் தனிப்பட்ட பொறுப்பு எது? அதை எப்படிச் சரிபார்த்தீர்கள்?',
            'I wrote the join and reconciled each order with the original export. A teammate reviewed the dashboard.',
          ]
        : !metric
          ? [
              'How would you measure the outcome and choose a baseline?',
              'விளைவை எப்படி அளப்பீர்கள்? எதை ஒப்பீட்டுக்கு எடுத்துக் கொள்வீர்கள்?',
              'I would compare the same type of orders before and after the change and report the mismatch rate.',
            ]
          : [
              'What else could have caused the change you measured? How would you check?',
              'முடிவு மாற வேறு என்ன காரணம் இருக்கலாம்? எப்படிச் சோதிப்பீர்கள்?',
              'A holiday can change sales. I would compare similar weeks, control for the promotion calendar and state remaining uncertainty.',
            ]
      begin([
        turn,
        { en, ta, example, promptId: !owner ? 'owner' : !metric ? 'baseline' : 'cause' },
        ...session.slice(1),
      ])
    }
    save([...answers, { q: turn, a: text, seconds, tip: feedback(text, turn, ta) }])
    if (index === 4) end(true)
  }
  function reset() {
    begin(null)
    end(false)
    save([])
    set('')
  }
  if (done)
    return (
      <div className="av-report">
        <h2 ref={heading} tabIndex={-1}>
          Interview review
        </h2>
        <p>
          {job} · {index} of 5 answered. Compare the reasoning in each answer. These suggestions use
          simple text cues and cannot determine whether an answer is correct.
        </p>
        <div className="av-row">
          {!!index && (
            <button
              className="av-btn"
              onClick={() =>
                download(
                  'arivu-review.txt',
                  answers
                    .map(({ q, a, tip }) => [say(q.en, q.ta), a, tip, q.example].join('\n'))
                    .join('\n\n'),
                )
              }
            >
              Save private review ↓
            </button>
          )}
          <button onClick={reset}>Clear & restart</button>
        </div>
        {answers.map(({ q, a, seconds, tip }, i) => (
          <section key={i} className="av-card">
            <b>
              {i + 1}. {say(q.en, q.ta)}
            </b>
            <p>{a}</p>
            <small>
              {seconds}s · {signals(a).words} words
            </small>
            <p className="av-advice">{tip}</p>
            <b>Example approach</b>
            <p>{q.example}</p>
            {q.course && <Link to={coursePath(byId(q.course))}>Review {byId(q.course).title} →</Link>}
          </section>
        ))}
      </div>
    )
  if (session)
    return (
      <div className="av-columns">
        <div className="av-card" ref={heading} tabIndex={-1}>
          <div className="av-overline">
            {job}　·　{index + 1} / 5
          </div>
          <h3 lang={ta ? 'ta' : 'en'}>{say(turn.en, turn.ta)}</h3>
          {!index && (
            <small>The audio asks the general opening question. Use your project shown above.</small>
          )}
          <Answer key={index} promptId={turn.promptId || turn.course} ta={ta} onAnswer={submit} />
        </div>
        <div>
          <Camera />
          {index > 0 && (
            <div className="av-advice">
              <b>On your last answer</b>
              <p>{answers.at(-1).tip}</p>
            </div>
          )}
          <button className="av-link" onClick={() => end(true)}>
            End interview
          </button>
        </div>
      </div>
    )
  return (
    <div className="av-columns">
      <div className="av-card">
        <div className="av-overline">01　/　{t('Set your goal', 'உங்கள் இலக்கு')}</div>
        <h2>{t('Meet your interviewer', 'நேர்காணலைத் தொடங்குங்கள்')}</h2>
        <div className="av-row">
          <label>
            Target role
            <select value={role} onChange={(e) => choose(e.target.value)}>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Question language
            <select value={ta ? 'ta' : 'en'} onChange={(e) => language(e.target.value === 'ta')}>
              <option value="en">English</option>
              <option value="ta">தமிழ்</option>
            </select>
          </label>
        </div>
        <label>
          Résumé · optional
          <input ref={file} type="file" disabled={busy} accept=".txt,.pdf,.docx" onChange={read} />
        </label>
        <small>
          Text PDF, DOCX or TXT · 6 MB max. Only the first 40,000 characters are used. Leave out contact
          details.
        </small>
        <p role="status">{busy ? 'Reading locally…' : error}</p>
        <label>
          Paste skills or project experience
          <textarea
            value={resume}
            rows="4"
            maxLength={40000}
            disabled={busy}
            placeholder="I built a sales dashboard with SQL and Power BI…"
            onChange={(e) => update(e.target.value)}
          />
        </label>
        <label>
          Project to discuss · edit before starting
          <input type="text" value={project} maxLength={180} onChange={(e) => edit(e.target.value)} />
        </label>
      </div>
      <div className="av-plan">
        <div className="av-overline">02　/　{t('Your practice round', 'உங்கள் பயிற்சி')}</div>
        <h2>{t('Five questions', 'ஐந்து கேள்விகள்')}</h2>
        <p>
          Start with a project. Your first answer determines the follow-up. Then work through three
          technical scenarios.
        </p>
        <ol>
          {picked.map((id) => (
            <li key={id}>
              {byId(id).title} <small>· {match.includes(id) ? 'Résumé' : 'Role'}</small>
            </li>
          ))}
        </ol>
        <button className="av-btn" onClick={start} disabled={busy}>
          {t('Start interview', 'தொடங்கு')} →
        </button>
        <p>
          Use your keyboard or microphone and optionally check your camera. The app keeps your résumé,
          answers and video out of storage. Switching tabs here clears this session.
        </p>
        <small>
          This is a rule-based practice coach. Spoken questions use prerecorded synthetic voices.
          Microphone support depends on the browser. No hiring score.
        </small>
      </div>
    </div>
  )
}
function Quiz({ group }) {
  const { s, t } = useStudy()
  const pool = lessons.filter((l) => matchesCourse(l, group))
  const [round, begin] = useState([]),
    [attempts, mark] = useState([]),
    [choice, choose] = useState(null)
  const l = round[attempts.length]
  const wrong = attempts.filter((v, i) => v !== round[i].answer)
  const retry = round.filter((l, i) => attempts[i] !== l.answer)
  function start(from) {
    const all = from.slice()
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[all[i], all[j]] = [all[j], all[i]]
    }
    begin(all.slice(0, 10))
    mark([])
    choose(null)
  }
  function next() {
    const a = [...attempts, choice]
    mark(a)
    choose(null)
    if (a.length === round.length)
      write({
        interviewResult: {
          total: a.length,
          correct: a.filter((v, i) => v === round[i].answer).length,
          topic: group ? byId(group).title : 'Mixed',
        },
      })
  }
  return (
    <section className="av-card">
      {!round.length ? (
        <>
          <h2>Interview warm-up</h2>
          <p>
            Answer up to ten questions. Explain your choice aloud, check why, then retry any mistakes.
          </p>
          {s.interviewResult && (
            <p>
              Last round · {s.interviewResult.topic} · {s.interviewResult.correct} /{' '}
              {s.interviewResult.total}
            </p>
          )}
          <button className="av-btn" onClick={() => start(pool)}>
            Start quiz · {Math.min(10, pool.length)}
          </button>
        </>
      ) : l ? (
        <div>
          <div className="av-overline">
            {attempts.length + 1} / {round.length}　·　{byId(l.course).title}
          </div>
          <h3>{t(l.quiz, l.assessmentTa?.quiz)}</h3>
          {l.choices.map((c, i) => (
            <button
              key={i}
              disabled={choice !== null}
              className={
                'av-option ' +
                (choice === null ? '' : i === l.answer ? 'correct' : i === choice ? 'retry' : '')
              }
              onClick={() => choose(i)}
            >
              {t(c, l.assessmentTa?.choices[i])}
            </button>
          ))}
          {choice !== null && (
            <div role="status">
              <p>
                <b>
                  {choice === l.answer ? 'Correct. ' : 'Review. '}
                  {t(l.choices[l.answer], l.assessmentTa?.choices[l.answer])}
                </b>{' '}
                · {t(l.reason, l.assessmentTa?.reason)}
              </p>
              <p lang="ta">{l.tamil}</p>
              <button className="av-btn" onClick={next}>
                {attempts.length + 1 === round.length ? 'See score' : 'Next question'} →
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          <h2>
            Score · {round.length - wrong.length} / {round.length}
          </h2>
          <div className="av-row">
            {retry.length > 0 && (
              <button className="av-btn" onClick={() => start(retry)}>
                Retry missed questions
              </button>
            )}
            <button onClick={() => start(pool)}>New round</button>
          </div>
          {retry.map((q) => (
            <p key={q.slug}>
              <Link to={labPath(q)}>{t(q.quiz, q.assessmentTa?.quiz)}</Link>　
              {t(q.reason, q.assessmentTa?.reason)}
            </p>
          ))}
        </>
      )}
    </section>
  )
}

function Bank({ group }) {
  const { s, t } = useStudy()
  const list = [
    ...questions.map((q) => ({ ...q, slug: 'case-' + q.course, link: coursePath(byId(q.course)) })),
    ...lessons.map((l) => ({
      slug: l.slug,
      course: l.course,
      en: t(l.discussion?.[0] ?? l.quiz, l.assessmentTa?.interview),
      example: l.discussion?.[1] ?? l.choices[l.answer] + ' · ' + l.reason,
      ta: l.discussion?.[2] ?? l.tamil,
      link: labPath(l),
    })),
  ].filter((q) => matchesCourse(q, group))
  return (
    <>
      <p>
        Answer aloud first. {list.filter((q) => s.ready?.[q.slug]).length} / {list.length} confident.
      </p>
      {list.map((q) => (
        <details key={q.slug}>
          <summary>
            {q.en} {s.ready?.[q.slug] ? '✓' : ''}
          </summary>
          <p lang="ta">{q.ta}</p>
          <p>{q.example}</p>
          <div className="av-row">
            <Link to={q.link}>{byId(q.course).title}</Link>
            <button onClick={() => write({ ready: { ...s.ready, [q.slug]: !s.ready?.[q.slug] } })}>
              {s.ready?.[q.slug] ? 'Review again' : 'Mark confident'}
            </button>
          </div>
        </details>
      ))}
    </>
  )
}
export default function Interviews() {
  const [view, show] = useState(0),
    [group, set] = useState('')
  const { t } = useStudy()
  return (
    <div className="av-interview">
      <div className="av-tabs">
        {[
          ['Mock interview', 'நேர்காணல்'],
          ['Questions & answers', 'கேள்வி பதில்'],
          ['Interview quiz', 'வினாடி வினா'],
        ].map((labels, i) => (
          <button key={i} aria-pressed={view === i} onClick={() => show(i)}>
            {t(...labels)}
          </button>
        ))}
      </div>
      {view === 0 ? (
        <Mock />
      ) : (
        <>
          <div className="av-row">
            <select aria-label="Topic" value={group} onChange={(e) => set(e.target.value)}>
              <option value="">All topics</option>
              {courses.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <Link to="/courses/career">Career guide</Link>
            <Link to="/learn/quiz-bank">Quiz bank</Link>
          </div>
          {view === 1 ? <Bank group={group} /> : <Quiz key={group} group={group} />}
        </>
      )}
    </div>
  )
}

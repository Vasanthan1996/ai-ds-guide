import React, { useState } from 'react'
import Shell, { Link, useStudy, write, read, Icon, pad, Progress } from '../Shell'
import { download } from '../Editor'
import { labPath } from '../courses.mjs'
import { notebooks, colab } from '../study.mjs'
import { forecast } from './forecast.mjs'
import report from '../../../static/studio/forecast/evaluation.json'
import './forecast.css'

const names = { weekly: 'Weekly', ridge: 'Ridge', relu: 'ReLU' }
const ids = Object.keys(names)
const lessonBook = 'rides-release.ipynb'
const count = (n) => n.toLocaleString('en-IN')
const diff = (row, id) => Math.abs(row[id] - row.actual)
function replay(pick, limit) {
  let losses = 0,
    active = pick
  return report.test.map((row) => {
    const route = active
    losses = diff(row, pick) > diff(row, 'weekly') ? losses + 1 : 0
    if (limit && losses >= limit) active = 'weekly'
    return {
      ...row,
      route,
      losses,
      changed: active !== route,
      error: diff(row, route),
      served: row[route],
    }
  })
}
const fileSet = [
  'README.md',
  'train.py',
  'serve.py',
  'verify.py',
  'evaluation.json',
  'model.json',
  'request.json',
]
async function collectFiles() {
  const files = await Promise.all(
    [...fileSet, 'bike-days.csv'].map(async (name) => {
      const r = await fetch('/studio/' + (name === 'bike-days.csv' ? '' : 'forecast/') + name)
      if (!r.ok) throw Error()
      const text = await r.text()
      if (text.trim().startsWith('<')) throw Error()
      return [name, text]
    }),
  )
  return Object.fromEntries(files)
}

function Chart({ rows, day, change }) {
  const { t } = useStudy()
  const x = (i) => 36 + (i * 720) / (rows.length - 1)
  const y = (v) => 216 - (v / 10000) * 200
  return (
    <div className="fc-chart">
      <div className="av-row between">
        <b>{t('Rentals per day', 'தினசரி வாடகை')}</b>
        <span>
          <i /> {t('Observed', 'உண்மை')}　<i /> {t('Served', 'கணிப்பு')}
        </span>
      </div>
      <svg
        viewBox="0 0 780 240"
        role="img"
        aria-label={t(
          'Daily actual and served counts. Use the date slider to read exact values.',
          'தினசரி எண்ணிக்கையும் கணிப்பும். சரியான மதிப்புகளைப் பார்க்க தேதியை நகர்த்துங்கள்.',
        )}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          change(
            Math.max(
              0,
              Math.min(89, Math.round(((((e.clientX - rect.left) / rect.width) * 780 - 36) * 89) / 720)),
            ),
          )
        }}
      >
        {[0, 2500, 5000, 7500, 10000].map((v) => (
          <g key={v}>
            <line x1={36} x2={756} y1={y(v)} y2={y(v)} stroke="var(--line)" />
            <text x="31" y={y(v) + 5} fontSize="13" fill="var(--muted)" textAnchor="end">
              {v ? v / 1000 + 'k' : '0'}
            </text>
          </g>
        ))}
        <line x1={x(day)} x2={x(day)} y1={8} y2={216} stroke="var(--ink)" strokeDasharray="4 4" />
        {['actual', 'served'].map((key, index) => (
          <g key={key} stroke={index ? 'var(--brand)' : 'var(--mint)'}>
            <polyline
              points={rows.map((r, i) => x(i) + ',' + y(r[key])).join(' ')}
              fill="none"
              strokeLinejoin="round"
              strokeWidth="2.8"
            />
            <circle cx={x(day)} cy={y(rows[day][key])} r="5.5" fill="var(--paper)" strokeWidth="3" />
          </g>
        ))}
        {[0, 29, 60, 89].map((i, j) => (
          <text
            key={i}
            x={x(i)}
            y={235}
            fontSize="14"
            textAnchor={!j ? 'start' : j === 3 ? 'end' : 'middle'}
            fill="var(--muted)"
          >
            {rows[i].date.slice(5)}
          </text>
        ))}
      </svg>
      <input
        aria-label={t('Test date', 'சோதனை தேதி')}
        type="range"
        min="0"
        max="89"
        value={day}
        aria-valuetext={rows[day].date}
        onChange={(e) => change(Number(e.target.value))}
      />
    </div>
  )
}

function Case() {
  const { s, t } = useStudy()
  const [busy, status] = useState(false),
    [error, fail] = useState(false)
  const saved = s.rideStudy || {}
  const pick = saved.pick
  const limit = saved.limit ?? 0,
    day = saved.day ?? 0
  const rows = replay(pick || report.selected, limit)
  const row = rows[day]
  const switched = rows.find((r) => r.changed)
  const worst = rows.reduce((best, r, i) => (r.error > rows[best].error ? i : best), 0)
  const mae = (rows.reduce((a, r) => a + r.error, 0) / rows.length).toFixed(2)
  const edit = (patch) => write({ rideStudy: { ...read().rideStudy, ...patch } })
  const chooseDate = (n) => edit({ day: n })
  async function packCase() {
    status(true)
    fail(false)
    try {
      const { pack } = await import(/* webpackIgnore: true */ '/studio/runtime/archive.js')
      const files = await collectFiles()
      if (pick) {
        files['my-review.json'] = JSON.stringify(
          {
            selectedOnValidation: report.selected,
            trial: pick,
            threshold: limit || null,
            firstChoice: saved.first,
            servedMAE: Number(mae),
            recommendation: saved.note || '',
            releaseMode: 'exploratory replay',
          },
          null,
          2,
        )
        files['replay.csv'] =
          [
            'date,actual,trial,weekly,route,served,error',
            ...rows.map((r) =>
              [r.date, r.actual, r[pick], r.weekly, r.route, r.served, r.error].join(','),
            ),
          ].join('\n') + '\n'
      }
      download('arivu-forecast.zip', pack(files), 'application/zip')
    } catch {
      fail(true)
    } finally {
      status(false)
    }
  }
  return (
    <div className="av-wrap fc">
      <Link to="/projects">← {t('Projects', 'செயல்திட்டங்கள்')}</Link>
      <div className="fc-top">
        <div>
          <span className="av-overline">ML　/　Deep Learning　/　MLOps</span>
          <h1>{t('Plan tomorrow’s bike rentals', 'நாளைய மிதிவண்டித் தேவை')}</h1>
          <p>
            {t(
              'The depot closes at midnight. How many rentals should the team prepare for tomorrow? Compare three forecasts, investigate a bad day and decide whether to run a monitored trial.',
              'இரவில் நிலையம் மூடுகிறது. நாளை எத்தனை வாடகைக்குத் தயாராக வேண்டும்? மூன்று கணிப்புகளை ஒப்பிட்டு அதிகப் பிழை வந்த நாளை ஆராய்ந்து அடுத்த முடிவை எடுங்கள்.',
            )}
          </p>
          <p>
            {t(
              'Advanced · 3–5 hours · Start after Python, statistics and regression.',
              'மேம்பட்ட பயிற்சி · 3–5 மணி · பைத்தான், புள்ளியியல், பின்னடைவு மாதிரிக்குப் பின் தொடங்குங்கள்.',
            )}
          </p>
          <div className="av-row">
            <a className="av-btn" download href={notebooks + lessonBook}>
              <Icon name="down" /> {t('Notebook', 'பயிற்சி ஏடு')}
            </a>
            <a href={colab + lessonBook}>Google Colab ↗</a>
            <a href="/studio/bike-days.csv" download>
              CSV ↓
            </a>
          </div>
        </div>
        <section className="av-card">
          <b>{t('Watch and code · 5 lessons', 'பார்த்து நிரல் எழுதுங்கள் · 5 பாடங்கள்')}</b>
          <Progress paths={forecast.map(labPath)} />
          {forecast.map((l, i) => (
            <Link className="fc-chapter" key={l.slug} to={labPath(l) + '?watch=1'}>
              <small>{pad(i + 1)}</small> {t(l.title, l.ta)} <span>↗</span>
            </Link>
          ))}
        </section>
      </div>
      <div className="fc-periods">
        {[
          ['544', t('Training days', 'பயிற்சி நாட்கள்'), '08 Jan 2011 – 04 Jul 2012'],
          ['90', t('Validation days', 'தேர்வு நாட்கள்'), '05 Jul – 02 Oct 2012'],
          ['90', t('Test days', 'சோதனை நாட்கள்'), '03 Oct – 31 Dec 2012'],
        ].map(([n, a, b]) => (
          <div key={a}>
            <b>{n}</b>
            <span>
              {a}
              <small>{b}</small>
            </span>
          </div>
        ))}
      </div>
      <section>
        <small className="av-overline">01　/　{t('Model selection', 'மாதிரித் தேர்வு')}</small>
        <h2>
          {t('Choose using only validation dates', 'தேர்வுக்கான நாட்களை மட்டும் பயன்படுத்துங்கள்')}
        </h2>
        <p>
          {t(
            'The first seven days initialise the history. Only yesterday, the same weekday last week and the past seven-day mean enter the fitted models. Each evening we add the latest actual count. We keep all learned weights fixed.',
            'முதல் ஏழு நாட்கள் ஆரம்பத் தரவு. நேற்று, போன வாரம் இதே நாள், கடந்த ஏழு நாட்களின் சராசரி ஆகிய மூன்றை மட்டுமே பயன்படுத்துகிறோம். தினமும் உண்மையான எண்ணிக்கையைச் சேர்க்கிறோம். எடைகள் மாறுவதில்லை.',
          )}
        </p>
        <p>
          {t(
            'Mean absolute error (MAE) counts how many rides we miss per day on average, ignoring the sign. Choose the smallest validation error before seeing the test dates.',
            'கணிப்புக்கும் உண்மைக்கும் இடையிலான வேறுபாட்டின் அளவைச் சராசரியாக எடுப்பதே எம் ஏ ஈ. சோதனை முடிவைப் பார்க்கும் முன் தேர்வில் குறைந்த பிழை உள்ள மாதிரியைத் தேர்ந்தெடுங்கள்.',
          )}
        </p>
        <div className="fc-models">
          {ids.map((id, i) => (
            <button
              key={id}
              aria-pressed={pick === id}
              onClick={() => edit({ pick: id, first: saved.first || id, day: 0, limit: 0 })}
            >
              <b>{names[id]} </b>
              <strong>{report.validation[id]}</strong>
              <span>
                {
                  [
                    t('Same weekday last week', 'கடந்த வாரம் இதே நாள்'),
                    t(
                      'Linear model with a weight penalty',
                      'எடைக்குக் கட்டுப்பாடு உள்ள நேர்கோட்டு மாதிரி',
                    ),
                    t('Network with 8 hidden units', '8 மறை அலகுகள் உள்ள நரம்பு வலை'),
                  ][i]
                }
              </span>
            </button>
          ))}
        </div>
        {pick && (
          <p role="status">
            {pick === report.selected
              ? t(
                  'Correct. Ridge has the lowest validation MAE.',
                  'சரி. தேர்வில் ரிட்ஜ் மாதிரிக்குப் பிழை குறைவு.',
                )
              : t(
                  'Ridge had the lowest validation error. You are now exploring an alternative.',
                  'தேர்வில் ரிட்ஜ் பிழை குறைவாக இருந்தது. இப்போது வேறு முறையை ஆராய்கிறீர்கள்.',
                )}{' '}
            {t(
              'Your first choice is saved. Further experiments are exploratory.',
              'முதல் தேர்வு சேமிக்கப்பட்டது. அடுத்த மாற்றங்கள் ஆய்வுக்கு மட்டுமே.',
            )}
          </p>
        )}
      </section>
      {pick && (
        <section className="av-card fc-replay">
          <small className="av-overline">
            02　/　{t('Out-of-time test', 'பிந்தைய நாட்களின் சோதனை')}
          </small>
          <h2>{t('Replay the last 90 days', 'கடைசி 90 நாட்களைப் பாருங்கள்')}</h2>
          <div className="fc-scores">
            {ids.map((id) => (
              <span key={id}>
                {names[id]} <b>{report.final[id]}</b>
              </span>
            ))}
          </div>
          <p>
            {t(
              'The figures above show test MAE for each fixed model. A rollback switches to Weekly from the next day after consecutive larger errors. Ties reset the counter. This replay keeps the fallback until the end.',
              'மேலே ஒவ்வொரு மாதிரிக்கும் சோதனைப் பிழை உள்ளது. தொடர்ந்து அதிகப் பிழை வந்தால் அடுத்த நாளிலிருந்து வாரக் கணிப்புக்கு மாறுவோம். சமமாக வந்தால் எண்ணிக்கை பூஜ்யம். மாறிய பின் கடைசி வரை அதே முறையில் தொடர்வோம்.',
            )}
          </p>
          <div className="av-row between">
            <label>
              {t('Rollback rule', 'பழைய முறைக்குத் திரும்புதல்')}{' '}
              <select
                disabled={pick === 'weekly'}
                value={limit}
                onChange={(e) => edit({ limit: Number(e.target.value) })}
              >
                <option value={0}>{t('Keep this model', 'மாற்ற வேண்டாம்')}</option>
                {[1, 2, 3, 5, 7, 10].map((n) => (
                  <option value={n} key={n}>
                    {n} {t('losses in a row', 'தொடர் தோல்விகள்')}
                  </option>
                ))}
              </select>
            </label>
            <span>
              {t('Policy MAE', 'விதியின் பிழை')}　<b data-testid="policy">{mae}</b>
            </span>
          </div>
          {!!limit && (
            <p role="status">
              {switched
                ? t('Switch after ', 'இந்த நாளுக்குப் பிறகு மாற்றம் ') + switched.date
                : t('No switch was triggered.', 'மாற்றம் தேவைப்படவில்லை.')}{' '}
              {t(
                'Review the served forecast for the next day.',
                'அடுத்த நாள் பயன்படுத்திய கணிப்பைப் பாருங்கள்.',
              )}
            </p>
          )}
          <Chart rows={rows} day={day} change={chooseDate} />
          <div className="av-row between">
            <button
              disabled={!day}
              aria-label={t('Previous day', 'முந்தைய நாள்')}
              onClick={() => chooseDate(day - 1)}
            >
              ←
            </button>
            <strong>
              {row.date} · {names[row.route]}
            </strong>
            <button
              disabled={day === 89}
              aria-label={t('Next day', 'அடுத்த நாள்')}
              onClick={() => chooseDate(day + 1)}
            >
              →
            </button>
            <button className="fc-jump" onClick={() => chooseDate(worst)}>
              {t('Largest miss', 'அதிகப் பிழை')} ↗
            </button>
          </div>
          <div className="fc-scores" aria-live="polite">
            <span>
              {t('Observed', 'உண்மை')} <b>{count(row.actual)}</b>
            </span>
            <span>
              {t('Served', 'கணிப்பு')} <b>{count(row.served)}</b>
            </span>
            <span>
              {t('Error', 'பிழை')} <b>{count(row.error)}</b>
            </span>
          </div>
          <p>
            {t(
              'Investigate 29 October. What would you ask the operator before excluding it? A low rental count alone cannot explain the cause.',
              'அக்டோபர் 29 அன்று என்ன நடந்தது என்று ஆராயுங்கள். அதை நீக்கும் முன் நிலைய அதிகாரியிடம் என்ன கேட்பீர்கள்? குறைந்த எண்ணிக்கை மட்டும் காரணத்தை விளக்காது.',
            )}
          </p>
          <label>
            {t(
              'Recommendation · cite the MAE, one failure and a safeguard for a pilot.',
              'பரிந்துரை · பிழை அளவு, ஒரு தோல்வி, சோதனைக்கான பாதுகாப்பு நடவடிக்கை ஆகியவற்றை எழுதுங்கள்.',
            )}
            <textarea
              rows="4"
              value={saved.note || ''}
              maxLength={3500}
              onChange={(e) => edit({ note: e.target.value })}
            />
          </label>
          <small>
            {t(
              'Notes stay in this browser. Export the current replay and notes below. Ask a reviewer to challenge your reasoning.',
              'குறிப்புகள் இந்த உலாவியில் சேமிக்கப்படும். கீழே அறிக்கையைப் பதிவிறக்கி மற்றொருவருடன் விவாதியுங்கள்.',
            )}
          </small>
        </section>
      )}
      <section>
        <small className="av-overline">03　/　{t('Deployment rehearsal', 'சேவைப் பயிற்சி')}</small>
        <h2>{t('Run a forecast service locally', 'உங்கள் கணினியில் கணிப்புச் சேவையை இயக்குங்கள்')}</h2>
        <ol>
          <li>
            {t(
              'Unzip the project. Follow README.md to create an environment, train and verify. The service uses the validation winner.',
              'கோப்புகளைப் பிரியுங்கள். வழிகாட்டியைப் படித்து சூழலை உருவாக்கி பயிற்சியும் சோதனையும் செய்யுங்கள். தேர்வில் வென்ற மாதிரியே சேவையில் பயன்படுத்தப்படும்.',
            )}
          </li>
          <li>
            {t(
              'Start the API. Send request.json with the previous seven dates. Check the version, model and result.',
              'சேவையை இயக்கி முந்தைய ஏழு நாட்களுடன் கோரிக்கையை அனுப்புங்கள். பதிப்பு, மாதிரி, கணிப்பு சரியா என்று பாருங்கள்.',
            )}
          </li>
          <li>
            {t(
              'Stop the process and restart with --fallback. Compare the two predictions. This is a local exercise, with no cloud deployment.',
              'சேவையை நிறுத்தி --fallback உடன் மீண்டும் தொடங்குங்கள். இரண்டு கணிப்புகளையும் ஒப்பிடுங்கள். இது கணினியில் செய்யும் பயிற்சி மட்டுமே.',
            )}
          </li>
        </ol>
        <button className="av-btn" disabled={busy} onClick={packCase}>
          <Icon name="down" />
          {busy
            ? t('Preparing…', 'தயாராகிறது…')
            : pick
              ? t('Download project & replay', 'திட்டமும் சோதனையும்')
              : t('Download project', 'திட்டம் பதிவிறக்க')}
        </button>
        {error && (
          <p role="alert">
            {t(
              'Could not retrieve the project. Reconnect and try again.',
              'கோப்பு கிடைக்கவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் முயலுங்கள்.',
            )}
          </p>
        )}
        <p>
          <small>
            <a href="https://doi.org/10.24432/C5W894">Bike Sharing · Hadi Fanaee-T · UCI</a> ·{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> ·{' '}
            {t(
              'Selected daily fields and derived forecasts. 2011–2012 historical study.',
              'தேர்ந்தெடுக்கப்பட்ட விவரங்களும் கணிப்புகளும். 2011–2012 தரவுகளின் ஆய்வு.',
            )}
          </small>
        </p>
      </section>
    </div>
  )
}
export default function Forecast() {
  return (
    <Shell
      title="Bike forecast and deployment lab"
      description="Train and compare Ridge and a neural network, inspect daily errors and rehearse an API rollback in Tamil and English."
    >
      <Case />
    </Shell>
  )
}

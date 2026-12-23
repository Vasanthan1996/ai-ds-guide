import React, { useState } from 'react'
import { Icon, useStudy } from '../Shell'
import { download } from '../Editor'
import { retail } from './catalog.mjs'
import { dashboard, exact, money, pct, pivot, total } from './metrics.mjs'
import { assess, canExport, cleanStats, dossier, linked } from './tasks.mjs'

function Table({ headers, rows, highlight = -1, caption }) {
  return (
    <div className="rt-table" tabIndex={0} role="region" aria-label={caption}>
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td className={j === highlight ? 'rt-focus' : ''} key={j}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function Pick({ label, field, state, edit, options, empty }) {
  return (
    <label>
      {label}
      <select value={state[field]} onChange={(e) => edit({ [field]: e.target.value })}>
        {empty && <option value="">{empty}</option>}
        {options.map((v) =>
          Array.isArray(v) ? (
            <option key={v[0]} value={v[0]}>
              {v[1]}
            </option>
          ) : (
            <option key={v}>{v}</option>
          ),
        )}
      </select>
    </label>
  )
}
function Answer({ field, label, state, edit, number = false }) {
  return (
    <label>
      {label}
      <input
        inputMode={number ? 'numeric' : 'text'}
        maxLength={32}
        value={state[field]}
        onChange={(e) => edit({ [field]: e.target.value })}
      />
    </label>
  )
}
function Filters({ model, ...props }) {
  const { t } = useStudy()
  return (
    <div className="rt-controls">
      <Pick
        {...props}
        label={t('Region', 'பகுதி')}
        field="region"
        options={model.regions}
        empty={t('All regions', 'அனைத்தும்')}
      />
      <Pick
        {...props}
        label={t('Category', 'வகை')}
        field="category"
        options={model.categories}
        empty={t('All categories', 'அனைத்தும்')}
      />
    </div>
  )
}
function Ledger({ data, lab, cue }) {
  const { t } = useStudy()
  const [offset, move] = useState(0)
  const id = lab.id,
    rows = data.sales.slice(offset, offset + 7)
  const calc = id === 'audit',
    lookup = id === 'lookup'
  const focus = { bill: [1, 2, 3, 4], audit: [1, 2, 3, 3], sumifs: [3, 1, 2, 3], lookup: [1, 1, 2, 2] }
  const headers = calc
    ? ['#', 'K · Exact', 'H · Sales', 'K − H', 'OrderID']
    : lookup
      ? ['#', 'D · ProductID', 'H · Sales', 'OrderID']
      : id === 'sumifs'
        ? ['#', 'D · Code', 'G · Off', 'H · Sales', 'J · Profit']
        : ['#', 'E · Qty', 'F · Price', 'G · Off', 'H · Sales']
  const table = rows.map((r, i) => {
    const n = i + offset + 2
    if (calc) return [n, exact(r).toFixed(2), r[7], (exact(r) - r[7]).toFixed(2), r[0]]
    if (lookup) return [n, r[3], r[7], r[0]]
    return id === 'sumifs' ? [n, r[3], pct(r[6]), r[7], r[9]] : [n, r[4], r[5], pct(r[6]), r[7]]
  })
  return (
    <>
      <div className="rt-data-title">
        <b>Sales</b>
        <span>
          {offset + 2}–{offset + 1 + rows.length} / 2401
        </span>
        <button
          disabled={!offset}
          onClick={() => move(Math.max(0, offset - 7))}
          aria-label="Previous rows"
        >
          ←
        </button>
        <button disabled={offset + 7 >= 2400} onClick={() => move(offset + 7)} aria-label="Next rows">
          →
        </button>
      </div>
      <Table caption="Sales preview" headers={headers} rows={table} highlight={focus[id]?.[cue] ?? -1} />
      <div className="rt-jump">
        {t('Go to row', 'வரியைத் தேர்வு செய்யுங்கள்')}{' '}
        {[2, 17, 37, 64, 2395].map((n) => (
          <button key={n} onClick={() => move(n - 2)}>
            {n}
          </button>
        ))}
      </div>
      {lookup && (
        <details open>
          <summary>Products · A2:C9</summary>
          <Table
            caption="Product lookup"
            headers={['A · ID', 'B · Product', 'C · Category']}
            rows={data.products}
            highlight={cue > 1 ? 2 : 0}
          />
        </details>
      )}
    </>
  )
}
function MetricCards({ scope }) {
  const { t } = useStudy()
  return (
    <div className="rt-figures">
      {[
        [t('Revenue', 'விற்பனை'), money(scope.revenue)],
        [t('Profit', 'லாபம்'), money(scope.profit)],
        [t('Margin', 'விகிதம்'), pct(scope.margin)],
      ].map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  )
}
function Report({ model, state, edit, lab }) {
  const { t } = useStudy()
  const [metric, sort] = useState('revenue')
  const view = dashboard(model.orders, state.region, state.category)
  const groups = view.groups.slice().sort((a, b) => b[metric] - a[metric])
  return (
    <>
      <Filters model={model} state={state} edit={edit} />
      <MetricCards scope={view} />
      <div className="rt-data-title">
        <span>
          {view.count.toLocaleString('en-IN')} {t('orders', 'ரசீதுகள்')}
        </span>
        <span>
          {t('Regional share', 'பகுதியின் பங்கு')} · {pct(view.share)}
        </span>
      </div>
      <div className="rt-bars">
        <div className="rt-tabs">
          {[
            ['revenue', 'Revenue', 'விற்பனை'],
            ['profit', 'Profit', 'லாபம்'],
            ['margin', 'Margin', 'விகிதம்'],
          ].map(([id, en, ta]) => (
            <button key={id} aria-pressed={metric === id} onClick={() => sort(id)}>
              {t(en, ta)}
            </button>
          ))}
        </div>
        {groups.map((r) => (
          <div className="rt-bar" key={r.label}>
            <span>{r.label}</span>
            <span>
              <i style={{ width: (100 * r[metric]) / groups[0][metric] + '%' }} />
            </span>
            <b>{metric === 'margin' ? pct(r.margin) : money(r[metric])}</b>
          </div>
        ))}
      </div>
      {lab.id === 'share' && (
        <p>
          {t('Regional sales across all categories', 'பகுதியின் மொத்த விற்பனை')} ·{' '}
          {money(view.all.revenue)}
        </p>
      )}
      {lab.id === 'review' && (
        <>
          <Table
            caption="Category breakdown"
            headers={['Category', 'Orders', 'Sales ₹', 'Profit ₹', 'Margin']}
            rows={view.groups.map((g) => [g.label, g.count, g.revenue, g.profit, pct(g.margin)])}
          />
          <div className="rt-controls">
            <Pick
              field="leader"
              label={t('Highest sales', 'அதிக விற்பனை')}
              empty="—"
              state={state}
              edit={edit}
              options={model.categories}
            />
            <Pick
              field="best"
              label={t('Highest margin', 'அதிக விகிதம்')}
              empty="—"
              state={state}
              edit={edit}
              options={model.categories}
            />
            <Answer
              number
              label={t('West revenue · ₹', 'மேற்கு விற்பனை · ₹')}
              field="amount"
              state={state}
              edit={edit}
            />
          </div>
        </>
      )}
    </>
  )
}
function Shape({ model, data, state, edit, lab }) {
  const { t } = useStudy()
  const props = { state, edit }
  if (lab.id === 'pivot') {
    const items = pivot(model.orders, state.dimension, state.metric)
    const fmt = (v) => (state.metric === 'count' ? v : money(v))
    return (
      <>
        <div className="rt-controls">
          <Pick
            {...props}
            label={t('Rows', 'வரிகள்')}
            field="dimension"
            options={[
              ['category', 'Category'],
              ['product', 'ProductID'],
              ['region', 'Region'],
            ]}
          />
          <Pick
            {...props}
            label={t('Values', 'மதிப்பு')}
            field="metric"
            options={[
              ['count', 'Count of OrderID'],
              ['profit', 'Sum of Profit'],
              ['revenue', 'Sum of Sales'],
            ]}
          />
        </div>
        <Table
          caption="PivotTable"
          headers={[state.dimension, state.metric]}
          rows={[
            ...items.map((row) => [row.label, fmt(row[state.metric])]),
            ['Grand total', fmt(total(model.orders)[state.metric])],
          ]}
        />
        <div className="rt-controls">
          <Answer {...props} label={t('Leading ProductID', 'முதல் பொருள் குறியீடு')} field="leader" />
          <Answer {...props} number label={t('Total profit · ₹', 'மொத்த லாபம் · ₹')} field="amount" />
        </div>
      </>
    )
  }
  if (lab.id === 'clean') {
    const stats = cleanStats(data, state)
    const choices = ['Text', 'Date', 'Whole', 'Decimal']
    return (
      <>
        <small>
          {t(
            'Practice copy · one code has extra spaces. The original stays unchanged.',
            'பயிற்சி நகலில் ஒரு குறியீட்டுக்கு இடைவெளிகள் சேர்க்கப்பட்டுள்ளன.',
          )}
        </small>
        <div className="rt-controls">
          {['kind', 'quantity', 'discount'].map((k, i) => (
            <Pick
              {...props}
              key={k}
              field={k}
              label={['OrderDate', 'Quantity', 'Discount'][i]}
              options={choices}
            />
          ))}
        </div>
        <label className="rt-trim">
          <input
            type="checkbox"
            checked={state.trim}
            onChange={(e) => edit({ trim: e.target.checked })}
          />{' '}
          {t('Trim ProductID', 'வெளிப்புற இடைவெளிகளை நீக்கவும்')}
        </label>
        <Table
          caption="Cleaning example"
          headers={['ProductID', 'Discount', 'Unmatched']}
          rows={[[JSON.stringify(stats.sample), stats.rate, stats.miss]]}
        />
        <p>
          {t(
            'Use Text for IDs. The preview shows the effect of rounding a fraction to a whole number.',
            'குறியீடுகளை எழுத்தாக வைக்கவும். தசம எண்ணை முழு எண்ணாக மாற்றினால் வரும் விளைவைப் பாருங்கள்.',
          )}
        </p>
      </>
    )
  }
  if (lab.id === 'model') {
    const rows = linked(model, state)
    return (
      <>
        {['Products', 'Customers'].map((name, i) => (
          <div className="rt-join" key={name}>
            <b>
              {name}
              <small>{i ? 'CustomerID' : 'ProductID'}</small>
            </b>
            <strong>1 → ∗</strong>
            <Pick
              {...props}
              label="Sales"
              field={i ? 'customerKey' : 'productKey'}
              empty="—"
              options={['OrderID', 'CustomerID', 'ProductID']}
            />
          </div>
        ))}
        <Filters {...props} model={model} />
        <h3>
          {rows.length.toLocaleString('en-IN')} {t('orders linked', 'இணைந்த ரசீதுகள்')}
        </h3>
        <MetricCards scope={total(rows)} />
        <small>
          {t(
            'An incorrect or missing link leaves that filter inactive in this model.',
            'சரியான இணைப்பு இல்லாத வடிகட்டி இங்கே வேலை செய்யாது.',
          )}
        </small>
      </>
    )
  }
  return <Report {...props} lab={lab} model={model} />
}
function Portfolio({ model, state, entries, edit }) {
  const { t } = useStudy()
  const [error, fail] = useState('')
  async function save() {
    try {
      const { pack } = await import(/* webpackIgnore: true */ '/studio/runtime/archive.js')
      download('arivu-retail.zip', pack(dossier(model, retail, entries)), 'application/zip')
      fail('')
    } catch {
      fail('Could not load the ZIP tool. Reconnect and retry.')
    }
  }
  return (
    <section className="rt-portfolio">
      <h3>{t('Write the handover', 'முடிவை விளக்குங்கள்')}</h3>
      {[
        [
          'decision',
          'Which action would you test? Include two figures.',
          'என்ன நடவடிக்கையைச் சோதிப்பீர்கள்? இரண்டு எண்களைச் சேருங்கள்.',
        ],
        [
          'limit',
          'What is uncertain and what would you check next?',
          'எது உறுதியில்லை? அடுத்து என்ன சரிபார்ப்பீர்கள்?',
        ],
      ].map(([key, en, ta]) => (
        <label key={key}>
          {t(en, ta)}
          <textarea
            rows={3}
            maxLength={3000}
            value={state[key]}
            onChange={(e) => edit({ [key]: e.target.value }, true)}
          />
        </label>
      ))}
      <p>
        {t(
          'Pass the dashboard check and write both responses. The ZIP includes your notes, verified exercises, measures and the West summary. Have a person review your reasoning.',
          'சோதனையில் தேர்ச்சி பெற்று இரு பதில்களையும் எழுதுங்கள். குறிப்புகள், பயிற்சி முடிவுகள், அளவீடுகள், மேற்கு விவரம் ஆகியவை பதிவிறக்கத்தில் சேரும். உங்கள் விளக்கத்தை ஒருவர் சரிபார்க்க வேண்டும்.',
        )}
      </p>
      <button className="av-btn" disabled={!canExport(entries)} onClick={save}>
        {t('Download portfolio', 'அறிக்கையைப் பதிவிறக்கவும்')} ↓
      </button>
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
const worked = {
  pivot: [
    'Set rows to ProductID and values to sum of profit. Sort descending. P01 leads and the grand total is ₹1,20,08,638. Check the total against the original profit column.',
    'வரிசையில் ProductID, மதிப்பில் மொத்த லாபம் என்று அமைத்து இறங்குவரிசையில் அடுக்குங்கள். P01 முதலிடம். மொத்தம் ₹1,20,08,638. மூல லாப நிரலின் கூட்டுத்தொகையுடன் ஒப்பிடுங்கள்.',
  ],
  clean: [
    'Select Date, Whole and Decimal in order. Trim the product keys to bring unmatched orders down to zero. The first discount should remain 0.05.',
    'முறையே Date, Whole, Decimal தேர்வு செய்யுங்கள். பொருள் குறியீடுகளின் ஓர இடைவெளிகளை நீக்கிய பின் பொருந்தாத வரிகள் பூஜ்யமாகும். முதல் தள்ளுபடி 0.05 ஆக இருக்க வேண்டும்.',
  ],
  model: [
    'Join on ProductID and CustomerID. With both links active, filter North by Electronics. You should see 36 orders out of the original 113.',
    'ProductID, CustomerID மூலம் இணைக்கவும். வடக்கில் மின்னணுப் பொருட்களைத் தேர்வு செய்தால் 113 ரசீதுகளில் 36 மட்டும் தெரியும்.',
  ],
  review: [
    'Choose West and all categories. Confirm 315 orders and ₹78,93,351 in sales. Sort first by revenue, then by margin. Electronics leads sales and Accessories leads margin. Explain which additional evidence you would need before acting.',
    'West பகுதியில் எல்லா வகைகளையும் சேர்த்தால் 315 ரசீதுகள், ₹78,93,351 விற்பனை. விற்பனையில் Electronics முதலிடம். லாப விகிதத்தில் Accessories முதலிடம். நடவடிக்கை எடுப்பதற்கு முன் இன்னும் என்ன தகவல் வேண்டும் என்று எழுதுங்கள்.',
  ],
}
export function Workspace({ lab, data, model, state, edit, entries, cue, pause }) {
  const { t } = useStudy()
  const [error, fail] = useState('')
  function update(patch, preserve = false) {
    fail('')
    edit(patch, preserve)
  }
  function check() {
    pause()
    try {
      const results = assess(lab, state, data, model)
      update({ results, passed: results.length > 0 && results.every((c) => c.pass) }, true)
    } catch (e) {
      fail(e.message)
    }
  }
  const props = { lab, data, model, state, edit: update, cue }
  return (
    <section className="av-work rt-work">
      <h2>
        <Icon name="flask" />
        {t('Your turn', 'உங்கள் பயிற்சி')}
      </h2>
      <p>{t(lab.task, lab.taskTa)}</p>
      {lab.cell && (
        <>
          <label className="rt-fx">
            <span>
              {lab.cell} <i>fx</i>
            </span>
            <textarea
              spellCheck={false}
              aria-label="Formula"
              rows={state.formula.length > 50 ? 3 : 2}
              value={state.formula}
              maxLength={300}
              onFocus={pause}
              onChange={(e) => update({ formula: e.target.value })}
            />
          </label>
          <small>
            {lab.group === 'Excel'
              ? t(
                  'Practice syntax · cell references, arithmetic, IF, ABS, ROUND, VLOOKUP, XLOOKUP, SUM, SUMIFS. Use commas.',
                  'பயிற்சியில் காட்டிய எக்செல் செயல்பாடுகள் மட்டும். காற்புள்ளி பயன்படுத்துங்கள்.',
                )
              : t(
                  'DAX practice subset · [Revenue] = SUM(Sales[Sales]) and [Earnings] = SUM(Sales[Profit]). Try DIVIDE, CALCULATE and REMOVEFILTERS.',
                  'இங்கே முன்பே அமைந்த அளவீடுகள் விற்பனையும் லாபமும். வகுத்தல் மற்றும் வடிகட்டி மாற்றங்களைப் பயிற்சி செய்யுங்கள்.',
                )}
          </small>
        </>
      )}
      {lab.cell && lab.group === 'Excel' ? <Ledger {...props} /> : <Shape {...props} />}
      <div className="av-row rt-actions">
        <button className="av-btn" onClick={check}>
          <Icon name="play" size={14} />
          {lab.cell ? t('Run & check', 'இயக்கிச் சரிபார்க்க') : t('Check my work', 'சரிபார்க்க')}
        </button>
        <button onClick={() => update({ reset: true })}>
          <Icon name="reset" size={15} /> {t('Reset', 'மீட்டமை')}
        </button>
      </div>
      <div aria-live="polite">
        {error && (
          <p role="alert" className="rt-error">
            {error}
          </p>
        )}
        {state.results && (
          <>
            <h3 className={state.passed ? 'rt-ok' : 'rt-error'}>
              {state.passed
                ? t('All checks passed', 'எல்லாச் சோதனைகளும் சரி')
                : t('Compare the results', 'விடைகளை ஒப்பிடுங்கள்')}
            </h3>
            <Table
              caption="Check results"
              headers={[t('Case', 'சோதனை'), t('Yours', 'விடை'), t('Expected', 'தேவை')]}
              rows={state.results.map((r) => [(r.pass ? '✓ ' : '× ') + r.label, r.got, r.want])}
            />
          </>
        )}
      </div>
      <details
        className="rt-tip"
        onToggle={(e) => {
          if (e.currentTarget.open && !state.assisted) update({ assisted: true }, true)
        }}
      >
        <summary>
          {t('Worked solution · marked as assisted', 'மாதிரி விடை · உதவி பெற்றதாகப் பதிவாகும்')}
        </summary>
        <p>{t(lab.trap, lab.assessmentTa.trap)}</p>
        {lab.cell ? (
          <>
            <pre>{lab.example}</pre>
            <button onClick={() => update({ formula: lab.example, assisted: true })}>
              {t('Load formula', 'சூத்திரத்தை ஏற்றவும்')} →
            </button>
          </>
        ) : (
          <>
            <ol>
              {lab.rows.map(([step, en, ta]) => (
                <li key={step}>{t(en, ta)}</li>
              ))}
            </ol>
            <p>{t(lab.result[1], lab.result[2])}</p>
            <p>{t(...worked[lab.id])}</p>
          </>
        )}
      </details>
      {lab.id === 'review' && <Portfolio {...props} entries={entries} />}
    </section>
  )
}

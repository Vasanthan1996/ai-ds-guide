import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { retailData } from '../scripts/studio/retail-data.mjs'
import { retail } from '../src/studio/retail/catalog.mjs'
import { project, dashboard, total, pct } from '../src/studio/retail/metrics.mjs'
import { assess, defaults, dossier, canExport } from '../src/studio/retail/tasks.mjs'

const data = retailData()
assert.deepEqual(data, JSON.parse(readFileSync('static/studio/runtime/retail.json')))
const model = project(data)
const rows = model.orders
assert.equal(rows.length, 2400)
assert.equal(rows[0].date, '2024-04-01')
assert.equal(rows.at(-1).date, '2026-03-31')
assert.equal(rows.filter((r) => r.variance === 0.5).length, 44)
assert.equal(rows.filter((r) => r.variance === -0.5).length, 30)
assert.equal(rows.filter((r) => Math.abs(r.variance) > 0.01).length, 74)
assert.equal(total(rows).revenue, 68794168)
assert.equal(total(rows).profit, 12008638)
assert.equal(pct(total(rows).margin), '17.46%')
assert.equal(pct(dashboard(rows, 'North', 'Electronics').share), '61.01%')
assert.equal(dashboard(rows, 'West').count, 315)
assert.equal(dashboard(rows, 'Empty').margin, null)
assert.equal(dashboard(rows, 'West', 'Furniture').revenue, 1934825)
assert.equal(retail.length, 10)
const answers = {
  pivot: { dimension: 'product', metric: 'profit', leader: 'P01', amount: '1,20,08,638' },
  clean: { kind: 'Date', trim: true, quantity: 'Whole', discount: 'Decimal' },
  model: { customerKey: 'CustomerID', productKey: 'ProductID' },
  review: {
    region: 'West',
    category: '',
    leader: 'Electronics',
    best: 'Accessories',
    amount: '7893351',
  },
}
const entries = {}
for (const l of retail) {
  const a = l.assessmentTa
  assert.equal(a.choices.length, l.choices.length)
  for (const sentence of [a.quiz, a.reason, a.interview, a.trap]) assert.match(sentence, /[அ-ஹ]/u)
  const state = defaults(l)
  const test = (s) => assess(l, s, data, model).every((t) => t.pass)
  assert(!test(state), l.id)
  const solution = { ...state, ...(answers[l.id] || { formula: l.example }) }
  assert(test(solution), l.id)
  const results = assess(l, solution, data, model)
  entries[l.id] = { ...solution, passed: true, results }
  assert.equal(l.sequence.length, 8)
  assert.equal(l.rows.length, l.steps.length)
  assert(l.discussion.length === 3 && l.choices[l.answer])
  assert(l.sequence.every((frame) => frame[2] && /[\u0b80-\u0bff]/.test(frame[3])))
  console.log(l.id, results.length, 'cases checked')
}
function pass(id, formula) {
  const lab = retail.find((l) => l.id === id)
  return assess(lab, { ...defaults(lab), formula }, data, model).every((t) => t.pass)
}
assert(pass('bill', '=F2*E2*(100%-G2)'))
assert(!pass('bill', '=H2'))
assert.throws(() => pass('bill', '=K2'), /circular reference/)
assert(!pass('bill', '=E2*F2*(1-$G$2)'))
assert(!pass('bill', '=49400'))
assert(pass('lookup', '=XLOOKUP(D2,Products!$A$2:$A$9,Products!$C$2:$C$9)'))
assert.throws(() => pass('lookup', '=VLOOKUP(D2,Products!A2:C9,3,FALSE)'))
assert(!pass('sumifs', '=17940000'))
assert.throws(() => pass('sumifs', '=SUMIFS(H2:H2400,D2:D2401,"P01")'))
assert(!pass('audit', '=IF(ABS(H2-K2)>0.05,"Review","OK")'))
assert(!pass('audit', '=IF(ABS(H2-K2)>=0.01,"Review","OK")'))
assert(pass('margin', 'divide(sum(Sales[Profit]),sum(Sales[Sales]))'))
assert.throws(() => pass('margin', 'Margin = DIVIDE([Revenue])'))
assert.throws(() =>
  pass('share', 'Share = DIVIDE([Revenue], CALCULATE([Revenue], REMOVEFILTERS(Customers[Region])))'),
)
assert.throws(() => pass('bill', '=H2:K3'))
assert.throws(() => pass('bill', 'E2*F2'))
assert.throws(() => pass('bill', '=E2*F2+(1-G2'))
assert(!canExport(entries))
entries.review.decision = 'சோதனை'
entries.review.limit = 'Verify after refresh'
assert(canExport(entries))
const files = dossier(model, retail, entries)
assert(files['README.md'].includes('சோதனை'))
assert.equal(JSON.parse(files['checks.json']).length, 10)
assert(files['west.csv'].includes('Electronics,87,4748550,521550,10.98'))
assert(files['measures.dax'].includes('Margin = DIVIDE'))
entries.review.passed = false
assert(!canExport(entries))
console.log('Workbook, classroom formulas, filter contexts and review ZIP contents verified.')

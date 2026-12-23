import { filter, money, pct, pivot, total } from './metrics.mjs'
import { verify } from './formula.mjs'
export function defaults(lab) {
  return {
    formula: lab.starter ?? '',
    dimension: 'category',
    metric: 'count',
    region: lab.id === 'review' ? 'South' : 'North',
    category: ['share', 'model'].includes(lab.id) ? 'Electronics' : '',
    productKey: '',
    customerKey: '',
    kind: 'Text',
    quantity: 'Decimal',
    discount: 'Whole',
    trim: false,
    leader: '',
    best: '',
    amount: '',
    decision: '',
    limit: '',
    assisted: false,
  }
}
export const cleanStats = (data, state) => {
  const ids = new Set(data.products.map((p) => p[0]))
  const rows = data.sales.map((r, i) => {
    const k = i === 0 ? ' ' + r[3] + ' ' : r[3]
    return state.trim ? k.trim() : k
  })
  return {
    miss: rows.filter((x) => !ids.has(x)).length,
    rate: state.discount === 'Whole' ? Math.round(data.sales[0][6]) : data.sales[0][6],
    sample: rows[0],
  }
}
export function linked(model, state) {
  return filter(
    model.orders,
    state.customerKey === 'CustomerID' ? state.region : '',
    state.productKey === 'ProductID' ? state.category : '',
  )
}
export function assess(lab, state, data, model) {
  const results = []
  const check = (label, a, b) =>
    results.push({ label, got: String(a || a === 0 ? a : '—'), want: String(b), pass: a === b })
  const amount = Number(state.amount.replace(/[,₹\s]/g, ''))
  const orders = model.orders
  if (lab.cell) return verify(lab, state.formula, data, model)
  switch (lab.id) {
    case 'pivot': {
      const rows = pivot(orders, 'product', 'profit')
      check('Rows', state.dimension, 'product')
      check('Values', state.metric, 'profit')
      check('Highest profit', state.leader.trim().toUpperCase(), rows[0].label)
      check('Grand total', amount, total(orders).profit)
      break
    }
    case 'clean': {
      const stats = cleanStats(data, state)
      check('OrderDate', state.kind, 'Date')
      check('Quantity', state.quantity, 'Whole')
      check('Discount', state.discount, 'Decimal')
      check('Unmatched keys', stats.miss, 0)
      break
    }
    case 'model': {
      check('Products', state.productKey, 'ProductID')
      check('Customers', state.customerKey, 'CustomerID')
      for (const [region, category] of [
        ['North', ''],
        ['North', 'Electronics'],
        ['South', 'Furniture'],
      ]) {
        check(
          [region, category].join(' '),
          linked(model, { ...state, region, category }).length,
          filter(orders, region, category).length,
        )
      }
      break
    }
    case 'review': {
      const west = filter(orders, 'West')
      check('Region', state.region, 'West')
      check('Category', state.category || 'All', 'All')
      check('Top sales', state.leader, pivot(west, 'category', 'revenue')[0].label)
      check('Highest margin', state.best, pivot(west, 'category', 'margin')[0].label)
      check('Sales · INR', amount, total(west).revenue)
      break
    }
    default:
      throw Error('Unknown task.')
  }
  return results
}
export function canExport(entry) {
  const v = entry.review
  return !!(v?.passed && v.decision?.trim() && v.limit?.trim())
}
export function dossier(model, retail, entries) {
  const rows = filter(model.orders, 'West')
  const scores = pivot(rows, 'category', 'revenue')
  const all = total(rows)
  const state = entries.review
  const evidence = retail.filter((l) => entries[l.id]?.passed)
  const measures = evidence.filter((l) => l.group === 'Power BI' && l.cell)
  const excel = evidence.filter((l) => l.group === 'Excel' && l.cell)
  return {
    'README.md': [
      '# Retail analysis · West',
      'April 2024 to March 2026 · Arivu training workbook · INR',
      '## Business question',
      'Which category leads on revenue and which leads on profit per rupee? Compare both before suggesting a test.',
      '## Findings',
      all.count +
        ' orders · ' +
        money(all.revenue) +
        ' recorded sales · ' +
        money(all.profit) +
        ' profit · ' +
        pct(all.margin) +
        ' overall margin.',
      'Largest sales total · ' + state.leader + '. Highest margin · ' + state.best + '.',
      '## My recommendation',
      state.decision,
      '## Limit and next check',
      state.limit,
      '## Reproduce',
      'Download the [original teaching workbook](https://ai-ds-guide.vercel.app/downloads/data/retail_sales.xlsx). Join Sales to Products and Customers on the corresponding unique IDs. Select West and clear Category. Sum Sales and Profit, then divide the totals. Reconcile each category with west.csv.',
      '## Review record',
      evidence.length +
        ' of ' +
        retail.length +
        ' workshop tasks passed the supplied practice checks. Written reasoning requires separate review. The practice workspace records opening worked solutions.',
      ...evidence.map((l) => '- ' + l.title + (entries[l.id].assisted ? ' · solution opened' : '')),
      '## Follow-up',
      'Refresh with a new reporting period, reconcile all three cards, inspect unmatched keys and test permissions. Attach your own Excel workbook or Power BI report before using this as a portfolio example.',
    ].join('\n\n'),
    'west.csv': [
      'Category,Orders,RevenueINR,ProfitINR,MarginPercent',
      ...scores.map((r) =>
        [r.label, r.count, r.revenue, r.profit, (100 * r.margin).toFixed(4)].join(','),
      ),
    ].join('\r\n'),
    'checks.json': JSON.stringify(
      evidence.map((l) => ({
        chapter: l.title,
        assisted: !!entries[l.id].assisted,
        checks: entries[l.id].results,
      })),
      null,
      2,
    ),
    'excel.txt': excel.length
      ? excel.map((l) => l.cell + '   ' + entries[l.id].formula).join('\n')
      : 'No Excel formula exercises passed in this browser.',
    'measures.dax': [
      'Revenue = SUM(Sales[Sales])',
      'Earnings = SUM(Sales[Profit])',
      ...measures.map((l) =>
        entries[l.id].formula.includes('=')
          ? entries[l.id].formula
          : l.cell + ' = ' + entries[l.id].formula,
      ),
    ].join('\n\n'),
  }
}

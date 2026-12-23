// Parse the documented classroom subset. No source strings are evaluated as JS.
import { exact, money, pct, dashboard, total } from './metrics.mjs'
const fail = (message) => {
  throw new Error(message)
}
const binary = { '=': 1, '<>': 1, '>': 1, '<': 1, '>=': 1, '<=': 1, '+': 2, '-': 2, '*': 3, '/': 3 }
const functions = {
  ABS: 1,
  IF: 3,
  ROUND: 2,
  VLOOKUP: 4,
  XLOOKUP: 3,
  SUM: 1,
  SUMIFS: null,
  DIVIDE: 2,
  CALCULATE: 2,
  REMOVEFILTERS: 1,
}
function parse(text, dax) {
  if (text.length > 300) fail('Try a shorter expression.')
  const lexer =
    /\s*(?:"([^"]*)"|((?:[A-Z]+!)?\$?[A-Z]\$?[0-9]+\b)|((?:[A-Z]+)?\[[A-Z ]+\])|([A-Z]+)|(\d*\.?\d+%?)|(<>|>=|<=|[+*/(),:<>=-]))/iy
  const tokens = []
  let index = 0
  text = text.trim()
  while (index < text.length) {
    lexer.lastIndex = index
    const m = lexer.exec(text)
    if (!m)
      fail(
        'Check the formula near “' +
          text.slice(index, index + 12) +
          '”. Use commas and ordinary double quotes.',
      )
    tokens.push(m[1] !== undefined ? { str: m[1] } : m[0].trim().toUpperCase())
    index = lexer.lastIndex
  }
  let i = 0
  const accept = (token) => (tokens[i] === token ? (i++, true) : false)
  const need = (token) => {
    if (!accept(token)) fail('Expected ' + token + '. Check the brackets and commas.')
  }
  if (dax && tokens[1] === '=') i++
  if (!dax || tokens[i] === '=') need('=')
  const ref = /^(?:(\w+)!)?\$?([A-Z])(\$?)(\d+)$/
  function expr(min = 1) {
    let node
    const token = tokens[i++]
    if (token === undefined) fail('A reference or number is missing.')
    if (token === '(') {
      node = expr()
      need(')')
    } else if (token === '-') node = { op: '*', args: [{ v: -1 }, expr(4)] }
    else if (typeof token === 'object') node = { v: token.str }
    else if (/^[.\d]/.test(token)) node = { v: parseFloat(token) / (token.endsWith('%') ? 100 : 1) }
    else if (token === 'FALSE' || token === 'TRUE') node = { v: token === 'TRUE' }
    else if (token.endsWith(']') && dax) node = { measure: token }
    else if (ref.test(token) && !dax) {
      node = { ref: token }
      if (accept(':')) {
        const end = tokens[i++]
        if (!ref.test(end)) fail('End a range with a cell address.')
        node.end = end
      }
    } else if (Object.hasOwn(functions, token) && accept('(')) {
      const args = [expr()]
      while (accept(',')) args.push(expr())
      need(')')
      if (
        token === 'SUMIFS' ? args.length < 3 || args.length % 2 === 0 : args.length !== functions[token]
      )
        fail('Check the number of arguments in ' + token + '.')
      node = { op: token, args }
    } else fail('Check “' + token + '”. Only the functions shown in this practice lab are available.')
    while (Object.hasOwn(binary, tokens[i]) && binary[tokens[i]] >= min) {
      const op = tokens[i++]
      node = { op, args: [node, expr(binary[op] + 1)] }
    }
    return node
  }
  const tree = expr()
  if (i !== tokens.length) fail('Unexpected text after the formula. Enter one expression.')
  return tree
}
function address(raw, offset, defaultSheet = 'SALES') {
  const [, sheet = defaultSheet, letter, locked, row] = raw.match(/^(?:(\w+)!)?\$?([A-Z])(\$?)(\d+)$/)
  return { sheet, col: letter.charCodeAt(0) - 65, row: Number(row) + (locked ? 0 : offset) }
}
function value(node, data, offset, rangeAllowed = false) {
  const { op, args, ref, end } = node
  if ('v' in node) return node.v
  if (ref) {
    const a = address(ref, offset)
    const table = a.sheet === 'SALES' ? data.sales : a.sheet === 'PRODUCTS' ? data.products : null
    if (!table) fail('Use Sales or Products as the sheet name.')
    const b = end ? address(end, offset, a.sheet) : a
    if (
      a.sheet !== b.sheet ||
      a.row < 2 ||
      b.row < a.row ||
      b.row > table.length + 1 ||
      b.col < a.col ||
      b.col >= (table === data.sales ? 11 : 3)
    )
      fail('Reference outside the practice data. Lock the Products range with $ before filling down.')
    const read = (i, j) => (j === 10 ? exact(table[i - 2]) : table[i - 2][j])
    if (!end) return read(a.row, a.col)
    if (!rangeAllowed) fail('Use a single cell for this step.')
    if (!data.aggregate && table === data.sales) fail('Use single Sales cells in a row formula.')
    return table
      .slice(a.row - 2, b.row - 1)
      .map((_, i) => Array.from({ length: b.col - a.col + 1 }, (_, j) => read(a.row + i, a.col + j)))
  }
  const get = (i, range = false) => value(args[i], data, offset, range)
  const range = (i) => {
    if (!args[i].end) fail('Supply a range with a colon.')
    return get(i, true)
  }
  const col = (i) => {
    const cells = range(i)
    if (cells[0].length !== 1) fail('Use one column for each range.')
    return cells.flat()
  }
  if (op === 'IF') return get(0) ? get(1) : get(2)
  if (op === 'VLOOKUP' || op === 'XLOOKUP') {
    const key = get(0),
      rows = range(1)
    const match = rows.findIndex((row) => row[0] === key)
    if (match < 0) fail('No exact match for ' + key + '. Check the product code and fixed ranges.')
    if (op === 'VLOOKUP') {
      if (get(3) !== false && get(3) !== 0) fail('Use FALSE to request an exact match.')
      const j = get(2)
      if (!Number.isInteger(j) || j < 1 || j > rows[0].length)
        fail('The return column must be inside the table.')
      return rows[match][j - 1]
    }
    const labels = col(2)
    if (rows[0].length !== 1 || rows.length !== labels.length)
      fail('XLOOKUP needs matching columns of the same length.')
    return labels[match]
  }
  if (op === 'SUMIFS' || op === 'SUM') {
    if (!data.aggregate) fail('Use a row formula here. Totals belong in the summary.')
    if (
      args.some((x, i) =>
        i === 0 || i % 2 === 1
          ? !x.end || address(x.ref, 0).row !== 2 || address(x.end, 0).row !== 2401
          : false,
      )
    )
      fail('Use the full data ranges from row 2 through 2401.')
    const amounts = col(0)
    if (!amounts.every(Number.isFinite)) fail('Sum a numeric column.')
    const checks = []
    for (let i = 1; i < args.length; i += 2) {
      const vals = col(i)
      if (vals.length !== amounts.length) fail('All SUMIFS ranges must have the same number of rows.')
      checks.push([vals, get(i + 1)])
    }
    return amounts.reduce(
      (sum, n, i) =>
        sum +
        (checks.every(([xs, test]) => String(xs[i]).toUpperCase() === String(test).toUpperCase())
          ? n
          : 0),
      0,
    )
  }
  const a = get(0)
  if (op === 'ABS') return Math.abs(a)
  const b = get(1)
  if (op === 'ROUND') return (Math.sign(a) * Math.round(Math.abs(a) * 10 ** b)) / 10 ** b
  if (op === '=') return a === b
  if (op === '<>') return a !== b
  if (!Number.isFinite(a) || !Number.isFinite(b)) fail('Choose numeric cells for arithmetic.')
  switch (op) {
    case '>':
      return a > b
    case '<':
      return a < b
    case '>=':
      return a >= b
    case '<=':
      return a <= b
    case '+':
      return a + b
    case '-':
      return Math.round((a - b) * 1e9) / 1e9
    case '*':
      return a * b
    case '/':
      return b ? a / b : fail('Cannot divide by zero.')
    default:
      fail('Use an Excel function from this chapter.')
  }
}
// Evaluate just the measures explicitly available in this two-slicer model.
function measure(node, ctx) {
  const { args, op } = node
  if (node.measure === '[REVENUE]') return ctx.revenue
  if (node.measure === '[EARNINGS]') return ctx.profit
  if (op === 'SUM' && args[0].measure === 'SALES[SALES]') return ctx.revenue
  if (op === 'SUM' && args[0].measure === 'SALES[PROFIT]') return ctx.profit
  if (op === 'DIVIDE') {
    const a = measure(args[0], ctx),
      b = measure(args[1], ctx)
    return !b || a === null ? null : a / b
  }
  if (op === 'CALCULATE' && args[1].op === 'REMOVEFILTERS') {
    if (args[1].args[0].measure !== 'PRODUCTS[CATEGORY]')
      fail('Revisit the denominator. Keep the region and clear Products[Category].')
    return measure(args[0], { ...ctx, ...ctx.all })
  }
  fail('Use [Revenue], [Earnings], SUM, DIVIDE or CALCULATE with REMOVEFILTERS(Products[Category]).')
}
const close = (a, b) =>
  a === b || (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 0.000001)
const check = (label, got, want, format = String) => ({
  label,
  got: format(got),
  want: format(want),
  pass: close(got, want),
})
export function verify(lab, code, data, model) {
  const dax = lab.group === 'Power BI'
  const tree = parse(code, dax)
  if (lab.id === 'bill' && /(?:^|[^A-Z])\$?K\$?\d/i.test(code))
    fail(
      'K2 is the output. Avoid a circular reference by using the quantity, price and discount columns.',
    )
  if (dax) {
    if (code.includes('=') && code.split('=')[0].trim().toLowerCase() !== lab.cell.toLowerCase())
      fail('Name the measure ' + lab.cell + '.')
    const cases = [
      ['All', '', ''],
      ['North', 'North', ''],
      ['North · Electronics', 'North', 'Electronics'],
      ['West · Furniture', 'West', 'Furniture'],
      ['South · Accessories', 'South', 'Accessories'],
    ]
    const out = cases.map(([name, r, c]) => {
      const view = dashboard(model.orders, r, c)
      return check(name, measure(tree, view), view[lab.id], pct)
    })
    const none = total([])
    return [...out, check('No sales', measure(tree, { ...none, all: none }), null, pct)]
  }
  if (lab.id === 'sumifs') {
    const run = (label, sales) =>
      check(
        label,
        value(tree, { ...data, sales, aggregate: true }, 0),
        sales.filter((row) => row[3] === 'P01' && row[6] === 0).reduce((s, r) => s + r[7], 0),
        money,
      )
    const changed = data.sales.map((row) => row.slice())
    changed[0][6] = 0
    changed[0][7] = 52000
    changed[1][3] = 'P01'
    changed[1][4] = 1
    changed[1][5] = 52000
    changed[1][7] = 52000
    changed[2399] = changed[1].slice()
    return [run('Original ledger', data.sales), run('Changed first and last orders · test', changed)]
  }
  const out = [],
    id = lab.id
  const categories = new Map(data.products.map(([k, _, c]) => [k, c]))
  const want = (r) =>
    id === 'bill'
      ? exact(r)
      : id === 'lookup'
        ? categories.get(r[3])
        : Math.abs(exact(r) - r[7]) > 0.01
          ? 'Review'
          : 'OK'
  const evaluate = (index, d) => check('Row ' + (index + 2), value(tree, d, index), want(d.sales[index]))
  for (let i = 0; i < data.sales.length; i++) out.push(evaluate(i, data))
  const inspected = id === 'audit' ? [0, 35, 62] : [0, 1, 2]
  const summary = check('Rows matching', out.filter((r) => r.pass).length, data.sales.length)
  const miss = out.findIndex((r) => !r.pass)
  if (miss >= 0 && !inspected.includes(miss)) inspected.push(miss)
  const result = [summary, ...inspected.map((i) => out[i])]
  if (id === 'bill') {
    // The stored result is deliberately stale after changing the quantity.
    const next = data.sales.slice()
    next[0] = [...next[0]]
    next[0][4] = 3
    result.push({ ...evaluate(0, { ...data, sales: next }), label: 'Three laptops · test' })
  }
  if (id === 'audit') {
    for (const delta of [0.01, 0.02, -0.02]) {
      const next = data.sales.slice()
      next[0] = [...next[0]]
      next[0][4] = 1
      next[0][5] = 1
      next[0][6] = 0
      next[0][7] = 1 + delta
      const row = value(tree, { ...data, sales: next }, 0)
      // Keep an exact one-paisa gap within the classroom tolerance.
      result.push(check('Difference ' + delta + ' · test', row, delta === 0.01 ? 'OK' : 'Review'))
    }
  }
  return result
}

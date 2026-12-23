export const money = (n) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
export const pct = (x) => (x == null ? '—' : (x * 100).toFixed(2) + '%')
export const exact = (r) => Math.round(r[4] * r[5] * (1 - r[6]) * 100) / 100
export function project(data) {
  const products = new Map(data.products.map(([id, name, category]) => [id, { name, category }]))
  const customers = new Map(data.customers)
  const orders = data.sales.map((r, i) => ({
    row: i + 2,
    order: r[0],
    date: new Date((r[1] - 25569) * 86400000).toISOString().slice(0, 10),
    customer: r[2],
    product: r[3],
    name: products.get(r[3]).name,
    category: products.get(r[3]).category,
    region: customers.get(r[2]),
    quantity: r[4],
    discount: r[6],
    sales: r[7],
    profit: r[9],
    variance: exact(r) - r[7],
  }))
  return {
    orders,
    regions: [...new Set(orders.map((r) => r.region))].sort(),
    categories: [...new Set(orders.map((r) => r.category))].sort(),
  }
}
export function total(rows) {
  const revenue = rows.reduce((s, r) => s + r.sales, 0)
  const profit = rows.reduce((s, r) => s + r.profit, 0)
  return { revenue, profit, count: rows.length, margin: revenue ? profit / revenue : null }
}
export const filter = (rows, region = '', category = '') =>
  rows.filter((r) => (!region || r.region === region) && (!category || r.category === category))
export function pivot(rows, field, metric) {
  const groups = new Map()
  for (const row of rows) {
    if (!groups.has(row[field])) groups.set(row[field], [])
    groups.get(row[field]).push(row)
  }
  return [...groups]
    .map(([label, items]) => ({ label, ...total(items) }))
    .sort((a, b) => b[metric] - a[metric] || a.label.localeCompare(b.label))
}
export function dashboard(orders, region, category = '') {
  const base = filter(orders, region)
  const rows = filter(base, '', category)
  const all = total(base),
    selected = total(rows)
  return {
    all,
    ...selected,
    share: all.revenue ? selected.revenue / all.revenue : null,
    groups: pivot(rows, 'category', 'revenue'),
  }
}

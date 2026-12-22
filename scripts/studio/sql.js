import * as db from '@duckdb/duckdb-wasm'
import bikeRows from '../../static/studio/bike-days.csv'
export function ledger(text) {
  const rows = text
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const [id, day, w, c, m, r] = line.split(',')
      if (!/^\d{4}-\d\d-\d\d$/.test(day) || ![id, w, c, m, r].every((x) => /^\d+$/.test(x)))
        throw Error('Unexpected rental record')
      return '(' + id + ",DATE '" + day + "'," + [w, c, m, r].join(',') + ')'
    })
  return (
    'CREATE TABLE rentals(id INTEGER,ride_date DATE,workday INTEGER,casual INTEGER,members INTEGER,rides INTEGER); INSERT INTO rentals VALUES ' +
    rows.join(',') +
    ';'
  )
}
export async function executeSQL(signal, onReady, exercise) {
  const base = '/studio/runtime/'
  signal.throwIfAborted()
  const worker = new Worker(base + 'duckdb-browser-mvp.worker.js')
  signal.addEventListener('abort', () => worker.terminate(), { once: true })
  try {
    const engine = new db.AsyncDuckDB(new db.VoidLogger(), worker)
    await engine.instantiate(base + 'duckdb-mvp.wasm')
    const conn = await engine.connect()
    await conn.query(
      "SET enable_external_access=false; SET memory_limit='128MB'; SET lock_configuration=true; CREATE TABLE sales(day VARCHAR, cups INTEGER, price INTEGER); INSERT INTO sales VALUES ('Mon',30,12),('Tue',50,12),('Wed',20,12),('Thu',40,12);",
    )
    await conn.query(
      ledger(bikeRows) +
        'CREATE TABLE targets(workday INTEGER, goal INTEGER); INSERT INTO targets VALUES (0,1000),(1,1400); CREATE TABLE reviews(id INTEGER); INSERT INTO reviews VALUES (1),(3),(6);',
    )
    onReady('Running SQL…', true)
    return await exercise(conn)
  } finally {
    worker.terminate()
  }
}
export async function query(code, signal, onReady = () => {}) {
  return executeSQL(signal, onReady, async (conn) => {
    const result = await conn.query(code)
    const fields = result.schema.fields
    const header = fields.map((f) => f.name).join(' | ')
    const rows = result
      .slice(0, 100)
      .toArray()
      .map((row) =>
        row
          .toArray()
          .map((v, i) =>
            v == null
              ? 'NULL'
              : /^Date/.test(String(fields[i].type))
                ? new Date(Number(v)).toISOString().slice(0, 10)
                : String(v),
          )
          .join(' | '),
      )
    return [header, ...rows, ...(result.numRows > 100 ? ['First 100 rows'] : [])].join('\n')
  })
}

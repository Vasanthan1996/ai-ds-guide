import * as db from '@duckdb/duckdb-wasm'
export async function query(code, signal, onReady = () => {}) {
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
    onReady('Running SQL…', true)
    const result = await conn.query(code)
    const header = result.schema.fields.map((f) => f.name).join(' | ')
    const rows = result
      .slice(0, 100)
      .toArray()
      .map((row) =>
        row
          .toArray()
          .map((v) => (v == null ? 'NULL' : String(v)))
          .join(' | '),
      )
    return [header, ...rows, ...(result.numRows > 100 ? ['First 100 rows'] : [])].join('\n')
  } finally {
    worker.terminate()
  }
}

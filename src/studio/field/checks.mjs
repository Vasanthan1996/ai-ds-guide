import { columns, sampleSQL } from './briefs.mjs'

// Run submitted functions in the existing disposable Pyodide worker. Keep result
// comparison outside the learner's namespace and report exceptions per case.
export function pythonCheck(task, code) {
  const name = task.starter.match(/def (\w+)/)[1]
  const inputs = JSON.stringify(task.cases.map((row) => row[1]))
  return (
    `import json as _json
_env = {}
exec(compile(` +
    JSON.stringify(code) +
    `, "submission.py", "exec"), _env)
_fn = _env[` +
    JSON.stringify(name) +
    `]
_results = []
for _args in _json.loads(` +
    JSON.stringify(inputs) +
    `):
    try:
        _value = _fn(*_args)
        _json.dumps(_value, allow_nan=False)
        _results.append({"value": _value})
    except Exception as _exc:
        _results.append({"raises":type(_exc).__name__, "detail":str(_exc)[:140]})
print(_json.dumps(_results, allow_nan=False))
`
  )
}
export function sqlText(code) {
  const q = code.trim().replace(/;$/, '')
  if (!/^(select|with)\b/i.test(q) || q.includes(';'))
    throw Error('Use one SELECT or WITH query on sample. Remove other statements and leading comments.')
  return q
}
// DuckDB returns BIGINT as JS bigint and SUM(INTEGER) as Arrow's 128-bit
// number. Its JSON representation is a quoted string, even for small sums.
function sqlValue(v, type) {
  if (v?.[Symbol.for('isArrowBigNum')]) return v.valueOf(type.scale ?? 0)
  if (typeof v !== 'bigint') return v
  return Number.isSafeInteger(Number(v)) ? Number(v) : String(v)
}
export async function sqlCheck(conn, task, code) {
  const query = sqlText(code)
  const values = []
  for (const [, input] of task.cases) {
    await conn.query('CREATE OR REPLACE TEMP VIEW sample AS ' + sampleSQL(input))
    const result = await conn.query('SELECT * FROM (\n' + query + '\n) AS report LIMIT 101')
    const headings = result.schema.fields.map((f) => f.name)
    if (JSON.stringify(headings) !== JSON.stringify(columns[task.id]))
      throw Error('Return ' + columns[task.id].join(', ') + '. Received ' + headings.join(', ') + '.')
    values.push({
      value: result
        .toArray()
        .map((row) => row.toArray().map((v, i) => sqlValue(v, result.schema.fields[i].type))),
    })
  }
  return values
}
export function compare(task, values) {
  if (!Array.isArray(values) || values.length !== task.cases.length)
    throw Error('Return a value from the requested function for each case.')
  return task.cases.map(([name, input, expected], i) => {
    const actual = values[i]
    const pass = expected?.raises
      ? actual?.raises === expected.raises
      : !actual?.raises && JSON.stringify(actual?.value) === JSON.stringify(expected)
    return { name, input, expected, actual: actual?.raises ? actual : actual?.value, pass }
  })
}
export const passed = (brief, entry = {}) =>
  brief.tasks.filter((task) => entry[task.id]?.checked && entry[task.id]?.version === 1).length
export const ready = (brief, entry = {}) =>
  passed(brief, entry) === brief.tasks.length && brief.prompts.every((_, i) => entry.notes?.[i]?.trim())

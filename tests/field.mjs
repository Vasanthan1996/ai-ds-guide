import { briefs } from '../src/studio/field/briefs.mjs'
import { portfolio } from '../src/studio/field/export.mjs'
import { pythonCheck, compare, ready } from '../src/studio/field/checks.mjs'
import { lessons } from '../src/studio/lessons.mjs'
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const ledger = readFileSync('static/studio/bike-days.csv', 'utf8')
const dir = mkdtempSync(join(tmpdir(), 'arivu-course-'))
try {
  for (const [role, brief] of Object.entries(briefs)) {
    const entry = { notes: brief.prompts.map((_, i) => 'Testing ' + i) }
    for (const task of brief.tasks) {
      assert(lessons.some((l) => l.slug === task.lab))
      assert(!ready(brief, entry))
      if (!brief.sql) {
        for (const code of [task.starter, task.example]) {
          const values = JSON.parse(
            execFileSync('python', ['-c', pythonCheck(task, code)], { encoding: 'utf8' }),
          )
          const rows = compare(task, values)
          assert.equal(
            rows.every((x) => x.pass),
            code === task.example,
            task.id + JSON.stringify(rows.filter((x) => !x.pass)),
          )
        }
      }
      entry[task.id] = { checked: true, code: task.example, version: 1 }
    }
    assert(ready(brief, entry))
    const files = portfolio(brief, entry, ledger)
    for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body)
    const result = execFileSync('python', ['check.py'], { cwd: dir, encoding: 'utf8' })
    console.log(role, result.trim().split('\n').at(-1))
    assert(
      JSON.parse(readFileSync(join(dir, 'report.json'))).length ===
        brief.tasks.flatMap((t) => t.cases).length,
    )
    const first = brief.tasks[0]
    writeFileSync(join(dir, first.id + (brief.sql ? '.sql' : '.py')), first.starter)
    assert.throws(() => execFileSync('python', ['check.py'], { cwd: dir, stdio: 'pipe' }))
    assert.throws(() => readFileSync(join(dir, 'report.json')))
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}

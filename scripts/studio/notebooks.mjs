import { caseStudies } from './case-studies.mjs'
import { linesFor } from '../../src/studio/ta.mjs'
import { courses } from '../../src/studio/courses.mjs'
import { forCourse, pythonLabs } from '../../src/studio/lessons.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const dir = 'static/studio/notebooks/'
mkdirSync(dir, { recursive: true })
for (const c of courses) {
  const labs = (c.id === '02' ? pythonLabs : forCourse(c)).filter((l) => !l.sql && !l.retail)
  if (!labs.length) continue
  const cells = []
  const add = (body, code = false) =>
    cells.push({
      cell_type: code ? 'code' : 'markdown',
      metadata: {},
      source: body.split(/(?<=\n)/),
      ...(code ? { outputs: [], execution_count: null } : {}),
    })
  add(
    '# ' +
      c.title +
      ' · Arivu\n\n' +
      c.ta +
      '\n\n' +
      c.goal +
      '\n\nRun cells in order. Make a copy to save changes. For input, enter 3.',
  )
  for (const l of labs) {
    add('## ' + l.question + '\n\n' + l.tamil + '\n\n' + l.explain)
    add(l.source, true)
    add(
      l.steps.map((s, i) => i + 1 + '. ' + s + ' — ' + linesFor(l)[i]).join('\n') +
        '\n\nExpected output\n\n    ' +
        l.expected.replaceAll('\n', '\n    ') +
        '\n\n**Practice** — ' +
        l.task +
        '\n\n' +
        l.trap,
    )
    add(l.source, true)
    add(
      '<details><summary>Check your result</summary>\n\n    ' +
        l.solution.replaceAll('\n', '\n    ') +
        '\n\nOutput — ' +
        l.target +
        '</details>',
    )
  }
  caseStudies(c.id, add)
  writeFileSync(
    dir + c.slug + '.ipynb',
    JSON.stringify({
      cells,
      metadata: { kernelspec: { name: 'python3', display_name: 'Python 3', language: 'python' } },
      nbformat: 4,
      nbformat_minor: 4,
    }) + '\n',
  )
}

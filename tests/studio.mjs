import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { courses, roles, labPath, coursePath, byId } from '../src/studio/courses.mjs'
import { chapters, pathsOf } from '../src/studio/study.mjs'
import { lessons, forCourse, pythonLabs, unitName } from '../src/studio/lessons.mjs'
import { linesFor } from '../src/studio/ta.mjs'
import talks from '../src/studio/talks.mjs'

const json = (path) => JSON.parse(readFileSync(path, 'utf8'))
const media = json('src/studio/generated/media.json')
const hasVideo = (slug) => media.some((m) => m.slug === slug)
const exists = (path) => assert(existsSync('build' + path), path)
const route = (path) => exists(path + '.html')
for (const role of roles) {
  route('/paths/' + role.id)
  route('/projects/' + role.id)
  role.steps.forEach((id, i) => {
    for (const req of byId(id).needs)
      assert(role.steps.slice(0, i).includes(req), role.id + ' needs ' + req)
  })
}
assert.equal(new Set(lessons.map(labPath)).size, lessons.length)
assert.equal(new Set(courses.map(coursePath)).size, courses.length)
for (const c of courses) {
  route(coursePath(c))
  assert(forCourse(c).length, c.slug)
  for (const path of pathsOf(c)) route(path)
  for (const clip of c.videos) assert(hasVideo(clip), clip)
  if (c.id !== '07') {
    const file = '/studio/notebooks/' + c.slug + '.ipynb'
    exists(file)
    const notebook = json('build' + file)
    for (const l of forCourse(c).filter((l) => !l.retail))
      assert(notebook.cells.some((cell) => cell.source.join('') === l.source))
  }
}
for (const m of chapters) {
  assert(
    courses.some((c) => c.chapters.includes(m.num)),
    m.num,
  )
  exists(m.pdf)
  assert(readFileSync('build' + m.path + '.html', 'utf8').includes('Mark this module'), m.path)
}
for (const l of lessons) {
  assert(l.choices[l.answer] && l.reason)
  assert(l.tamil && l.explain && l.trap && l.task)
  assert.equal(l.source.split('\n').length, l.steps.length, l.slug)
  assert.equal(linesFor(l).length, l.steps.length, l.slug)
  assert(
    linesFor(l).every((line) => /[\u0b80-\u0bff]/.test(line)),
    l.slug,
  )
  if (l.video) assert(hasVideo(l.video), l.video)
}
for (const m of media) {
  for (const url of [m.video, m.interactive, m.poster, m.audio].filter(Boolean)) exists(url)
  if (m.audio) {
    for (const ext of ['.json', '1.vtt', '2.vtt']) exists('/studio/runtime/' + m.slug + ext)
    const rows = json('build/studio/runtime/' + m.slug + '.json')
    rows.forEach(([t, ta, en], i) => assert(ta && en && t >= 0 && (!i || rows[i - 1][0] < t), m.slug))
  }
}
for (const { video, start } of talks)
  assert(/^[\w-]{11}$/.test(video) && Number.isInteger(start) && start >= 0)
for (const id of ['bike-forecast', 'shop-report', 'bike-monitor'])
  exists('/studio/notebooks/' + id + '.ipynb')
for (const path of [
  '/courses',
  '/videos',
  '/interviews',
  '/projects',
  '/my-learning',
  '/paths',
  '/practice',
  '/explore',
  '/search',
  '/visuals',
])
  route(path)
console.log({
  stages: courses.length,
  chapters: chapters.length,
  labs: lessons.length,
  videos: media.length,
  tamilChapters: talks.length,
})

import { scenes } from '../scripts/studio/film-script.mjs'
import { questions, matchSkills, projectOf } from '../src/studio/questions.mjs'
const times = json('scripts/studio/times.json')
for (const l of lessons) {
  const script = scenes(l)
  assert.deepEqual(
    script.filter((scene) => scene[0] === 'line').map((scene) => scene[5]),
    l.steps.map((_, i) => i),
  )
  for (const lang of ['ta', 'en']) {
    const path = '/studio/class/' + l.slug + '-' + lang
    exists(path + '.mp4')
    const cue = times[l.slug][lang]
    assert(cue.length === script.length + 1 && cue[0] === 0 && cue.every((n, i) => !i || cue[i - 1] < n))
    for (const track of ['ta', 'en'])
      exists('/studio/runtime/' + l.slug + '-' + lang + '-' + track + '.vtt')
  }
}
assert.deepEqual(
  questions.map((q) => q.course),
  courses.map((c) => c.id),
)
assert.deepEqual(matchSkills('Built SQL reports in Power BI and Python'), ['07', '06', '02'])
assert.equal(projectOf('Contact 9876543210\nI built an order dashboard.'), 'I built an order dashboard.')
console.log('Verified bilingual scripts, tracks and interview coverage.')
import { prompts } from '../scripts/studio/prompts.mjs'
for (const lang of ['ta', 'en']) {
  const track = json('scripts/studio/prompts-' + lang + '.json')
  for (const q of prompts) {
    const [id, a, b] = track[q.course]
    assert(a >= 0 && b > a)
    exists('/studio/class/interview-' + id + '-' + lang + '.mp3')
  }
}

assert.deepEqual(
  [...new Set(pythonLabs.map(unitName))],
  [
    'Getting started',
    'Collections',
    'Decisions & loops',
    'Functions & programs',
    'NumPy',
    'pandas',
    'Matplotlib',
    'Seaborn',
  ],
)
const fullBook = json('build/studio/notebooks/python.ipynb')
for (const l of pythonLabs)
  assert(
    fullBook.cells.some((cell) => cell.source.join('') === l.source),
    l.slug,
  )
const packages = json('build/studio/runtime/pyodide-lock.json').packages
for (const name of ['matplotlib', 'seaborn']) assert(packages[name].file_name && packages[name].sha256)

route('/workshops/sql')
exists('/studio/runtime/archive.js')
exists('/studio/bike-days.csv')
exists('/studio/notebooks/sql.ipynb')
assert.equal(lessons.filter((l) => l.field).length, 19)
assert.equal(lessons.filter((l) => l.sql).length, 12)
for (const l of lessons.filter((l) => l.field)) assert.equal(l.discussion.length, 3)

route('/projects/forecast')
for (const path of ['train.py', 'serve.py', 'verify.py', 'evaluation.json', 'model.json', 'README.md'])
  exists('/studio/forecast/' + path)
exists('/studio/notebooks/rides-release.ipynb')

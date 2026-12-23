import { retailData } from './retail-data.mjs'
import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const runtime = '../../static/studio/runtime/'
const output = '../../src/studio/generated/'
for (const dir of [runtime, output]) mkdirSync(dir, { recursive: true })
const copy = (from, names) =>
  names.forEach((name) => copyFileSync('node_modules/' + from + '/' + name, runtime + name))
copy('pyodide', [
  'pyodide.js',
  'pyodide.asm.js',
  'pyodide.asm.wasm',
  'pyodide-lock.json',
  'python_stdlib.zip',
])
copy('@duckdb/duckdb-wasm/dist', ['duckdb-browser-mvp.worker.js', 'duckdb-mvp.wasm'])
for (const [family, subset, weights] of [
  ['caveat', 'latin', [600]],
  ['dm-sans', 'latin', [800]],
  ['noto-sans-tamil', 'tamil', [400, 600, 800]],
])
  copy(
    '@fontsource/' + family + '/files',
    weights.map((w) => family + '-' + subset + '-' + w + '-normal.woff2'),
  )
const libraries = JSON.parse(readFileSync(runtime + 'pyodide-lock.json')).packages
const dependencies = new Set()
function include(name) {
  if (dependencies.has(name)) return
  dependencies.add(name)
  libraries[name].depends.forEach(include)
}
// The pure Python Seaborn wheel uses the same pinned NumPy, pandas and Matplotlib as the runtime.
const seabornUrl =
  'https://files.pythonhosted.org/packages/83/11/00d3c3dfc25ad54e731d91449895a79e4bf2384dc3ac01809010ba88f6d5/seaborn-0.13.2-py3-none-any.whl'
libraries.seaborn = {
  name: 'seaborn',
  version: '0.13.2',
  imports: ['seaborn'],
  depends: ['numpy', 'pandas', 'matplotlib'],
  file_name: seabornUrl.split('/').at(-1),
  install_dir: 'site',
  package_type: 'package',
  unvendored_tests: false,
  sha256: '636f8336facf092165e27924f223d3c62ca560b1f2bb5dff7ab7fad265361987',
}
include('seaborn')
include('pandas')
include('scikit-learn')
// Only advanced labs request these packages. Verify against the installed Pyodide lock.
const cdn = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
await Promise.all(
  [...dependencies].map(async (name) => {
    const { file_name: file, sha256 } = libraries[name]
    const url = name === 'seaborn' ? seabornUrl : cdn + file
    if (existsSync(runtime + file) && hash(readFileSync(runtime + file)) === sha256) return
    for (let attempt = 0; attempt < 3; attempt++)
      try {
        const resp = await fetch(url, { signal: AbortSignal.timeout(40000) })
        if (!resp.ok) throw Error(String(resp.status))
        const bytes = Buffer.from(await resp.arrayBuffer())
        if (hash(bytes) !== sha256) throw Error('Digest mismatch for ' + file)
        writeFileSync(runtime + file, bytes)
        return
      } catch (error) {
        if (attempt === 2) {
          console.warn('Will load ' + file + ' from the package host on demand.', error.message)
          libraries[name].file_name = url
        }
      }
  }),
)
const lock = JSON.parse(readFileSync(runtime + 'pyodide-lock.json'))
lock.packages = libraries
writeFileSync(runtime + 'pyodide-lock.json', JSON.stringify(lock))
copyFileSync('python.js', runtime + 'python.js')
await build({
  absWorkingDir: process.cwd(),
  entryPoints: ['editor.js', 'sql.js', 'archive.js'],
  loader: { '.csv': 'text' },
  format: 'esm',
  bundle: true,
  minify: true,
  outdir: runtime,
})
const media = []
function write(path, data) {
  writeFileSync(path, JSON.stringify(data))
}
for (const course of ['python-course', 'stats-made-simple', '']) {
  const dir = '../../static/' + (course ? course + '/' : '')
  for (const file of readdirSync(dir + 'videos')
    .filter((f) => f.endsWith('.mp4'))
    .sort()) {
    const stem = file.slice(0, -4)
    const prefix = course ? '/' + course : ''
    const slug =
      course === 'python-course'
        ? stem.slice(0, 4)
        : course
          ? 'st' + stem.slice(3, 5)
          : 'ai' + stem.slice(0, 2)
    const stemURL = prefix + '/videos/' + stem
    const asset = {
      slug,
      video: stemURL + '.mp4',
      poster: prefix + (course ? '/posters/' : '/videos/posters/') + stem + '.jpg',
      interactive: prefix + (course ? '/interactive/' : '/animations/') + stem + '.html',
      title: stem.replace(/^(py|d\d-)?\d+-/, '').replaceAll('-', ' '),
    }
    if (course) {
      const script = readFileSync(dir + 'scripts/' + stem + '.txt', 'utf8').trim()
      asset.title = script
        .split('\n')[0]
        .replace(/^#\s*| — narration script.*/g, '')
        .trim()
      asset.audio = prefix + '/audio/' + stem + '.mp3'
      const lines = script
        .split('\n')
        .filter((line) => /^\|\s*\d+\s*\|/.test(line))
        .map((line) => {
          const [, scene, time, ...parts] = line.split('|').map((s) => s.trim())
          const [m, s] = time.split(':')
          return [60 * Number(m) + Number(s), parts[0], parts.slice(1, -1).join('|')]
        })
      if (!lines.length || lines.some((l) => !Number.isFinite(l[0]) || !l[1] || !l[2])) throw Error(stem)
      write(runtime + slug + '.json', lines)
      const stamp = (t) => new Date(t * 1000).toISOString().slice(11, 23)
      for (const i of [1, 2])
        writeFileSync(
          runtime + slug + i + '.vtt',
          'WEBVTT\n\n' +
            lines
              .map(
                ([t, ...txt], j) =>
                  stamp(t) +
                  ' --> ' +
                  stamp(lines[j + 1]?.[0] ?? t + 18) +
                  '\n' +
                  txt[i - 1].replaceAll('<', '&lt;') +
                  '\n\n',
              )
              .join(''),
        )
    }
    for (const path of [asset.video, asset.poster, asset.audio, asset.interactive].filter(Boolean))
      if (!existsSync('../../static' + path)) throw Error(path)
    media.push(asset)
  }
}
write(runtime + 'retail.json', retailData())
write(output + 'media.json', media)
console.log('Indexed', media.length, 'lessons')

import { lessons as labs } from '../../src/studio/lessons.mjs'
import { scenes } from './film-script.mjs'
copy('pdfjs-dist/legacy/build', ['pdf.mjs', 'pdf.worker.mjs'])
await build({
  absWorkingDir: process.cwd(),
  entryPoints: ['resume.js'],
  external: ['/studio/runtime/*'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: runtime + 'resume.mjs',
})
const timeline = JSON.parse(readFileSync('times.json'))
const timestamp = (seconds) => new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23)
for (const lab of labs) {
  const script = scenes(lab)
  for (const sound of ['ta', 'en']) {
    const times = timeline[lab.slug][sound]
    if (times.length !== script.length + 1) throw Error('Missing cue for ' + lab.slug)
    for (const [lang, slot] of [
      ['ta', 3],
      ['en', 2],
    ]) {
      let track = 'WEBVTT\n\n'
      script.forEach((item, i) => {
        const sentence = item[slot].trim()
        const chunks = []
        for (const word of sentence.split(/\s+/)) {
          if (!chunks.length || chunks.at(-1).length + word.length > 68) chunks.push(word)
          else chunks[chunks.length - 1] += ' ' + word
        }
        const at = (length) => timestamp(times[i] + (length / sentence.length) * (times[i + 1] - times[i]))
        let length = 0
        for (const [j, chunk] of chunks.entries()) {
          const next =
            j === chunks.length - 1 ? sentence.length : Math.min(sentence.length, length + chunk.length + 1)
          track +=
            at(length) +
            ' --> ' +
            at(next) +
            '\n' +
            chunk.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
            '\n\n'
          length = next
        }
      })
      writeFileSync(runtime + lab.slug + '-' + sound + '-' + lang + '.vtt', track)
    }
  }
}

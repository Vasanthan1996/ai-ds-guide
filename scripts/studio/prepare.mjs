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
include('pandas')
include('scikit-learn')
// Only advanced labs request these packages. Verify against the installed Pyodide lock.
const cdn = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
await Promise.all(
  [...dependencies].map(async (name) => {
    const { file_name: file, sha256 } = libraries[name]
    if (existsSync(runtime + file) && hash(readFileSync(runtime + file)) === sha256) return
    for (let attempt = 0; attempt < 3; attempt++)
      try {
        const resp = await fetch(cdn + file, { signal: AbortSignal.timeout(40000) })
        if (!resp.ok) throw Error(String(resp.status))
        const bytes = Buffer.from(await resp.arrayBuffer())
        if (hash(bytes) !== sha256) throw Error('Digest mismatch for ' + file)
        writeFileSync(runtime + file, bytes)
        return
      } catch (error) {
        if (attempt === 2) {
          console.warn('Will load ' + file + ' from jsDelivr on demand.', error.message)
          libraries[name].file_name = cdn + file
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
  entryPoints: ['editor.js', 'sql.js'],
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
write(output + 'media.json', media)
console.log('Indexed', media.length, 'lessons')

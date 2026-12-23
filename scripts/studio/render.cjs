// Run from the project root after prepare:studio and voice.py. See STUDIO.md.
const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas')
const fs = require('node:fs'),
  { join } = require('node:path'),
  { spawnSync } = require('node:child_process')
const root = process.argv[2],
  slug = process.argv[3],
  lang = process.argv[4]
const story = JSON.parse(fs.readFileSync(join(root, 'story.json'))).find((l) => l.slug === slug)
const name = slug + '-' + lang,
  work = fs.mkdtempSync(join(require('node:os').tmpdir(), 'arivu-' + name + '-')),
  voice = join(root, 'speaking', name),
  dest = 'static/studio/class/' + name
let chart
const cues = JSON.parse(fs.readFileSync(voice + '.json'))
fs.mkdirSync('static/studio/class', { recursive: true })
const w = 960,
  h = 540,
  canvas = createCanvas(w, h),
  g = canvas.getContext('2d')
const ink = '#192345',
  violet = '#5943d7',
  mint = '#087765',
  gold = '#ffc444',
  paper = '#fffdf8',
  ta = lang === 'ta'
GlobalFonts.registerFromPath('static/studio/runtime/caveat-latin-600-normal.woff2', 'Notes')
GlobalFonts.registerFromPath('node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2', 'Board')
function box(x, y, b, d, r, fill) {
  g.beginPath()
  g.roundRect(x, y, b, d, r)
  g.fillStyle = fill
  g.fill()
}
function line(x, y, a, b, stroke, width = 3) {
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(a, b)
  g.lineWidth = width
  g.strokeStyle = stroke
  g.stroke()
}
function font(size, family = 'Board') {
  g.font = size + 'px "' + family + '", "Noto Sans Tamil", "Noto Sans"'
}
function text(s, x, y, size, max = 900, fill = ink, family = 'Board', align = 'left') {
  if (family === 'Board' && /[→≤≥√≈−]/.test(s)) family = 'DejaVu Sans'
  font(size, family)
  while (g.measureText(s).width > max && size > 12) font(--size, family)
  g.textAlign = align
  g.fillStyle = fill
  g.textBaseline = 'middle'
  g.fillText(s, x, y, max)
}
function mid(s, y, size, max, fill, family) {
  text(s, 480, y, size, max, fill, family, 'center')
}
function under(x, y, b, v) {
  g.strokeStyle = gold
  g.beginPath()
  g.moveTo(x, y)
  g.quadraticCurveTo(x + b * v * 0.45, y - 9, x + b * v, y - 2)
  g.lineWidth = 6
  g.lineCap = 'round'
  g.stroke()
}
function cup(x, y, s) {
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.fillStyle = '#d7d2ec'
  g.beginPath()
  g.ellipse(0, 64, 82, 16, 0, 0, Math.PI * 2)
  g.fill()
  box(22, -28, 57, 66, 28, '#efd9ab')
  box(40, -14, 26, 36, 12, '#fff8e8')
  box(-53, -49, 106, 106, 26, '#e7ab45')
  box(-51, -47, 94, 95, 22, gold)
  g.fillStyle = '#854224'
  g.beginPath()
  g.ellipse(0, -43, 50, 12, 0, 0, Math.PI * 2)
  g.fill()
  for (const a of [-15, 7]) {
    g.beginPath()
    g.moveTo(a, -70)
    g.bezierCurveTo(a - 16, -84, a + 10, -90, a, -106)
    g.strokeStyle = '#9385cc'
    g.lineWidth = 5
    g.stroke()
  }
  g.restore()
}
function draw(i, k) {
  const [type, label, en, tamil, value, n] = story.scenes[i]
  const p = k / 7,
    progress = 1 - Math.pow(1 - p, 3)
  g.fillStyle = '#f7f6ff'
  g.fillRect(0, 0, w, h)
  for (let j = 12; j < 950; j += 22) for (let a = 14; a < 539; a += 22) box(j, a, 2, 2, 1, '#e3dff6')
  box(0, 0, 960, 76, 0, ink)
  text('Arivu', 35, 38, 32, 110, '#fff')
  line(145, 20, 145, 56, '#616282', 2)
  text(story.title, 169, 39, 24, 576, '#fff')
  text(ta ? 'தமிழ்' : 'English', 921, 38, 22, 134, '#aeeedc', 'Board', 'right')
  g.save()
  g.translate(0, Math.round(13 * (1 - progress)))
  const title = {
    story: 'கடை உதாரணம்',
    concept: 'புரிந்து கொள்வோம்',
    line: (story.retail ? 'படி ' : 'நிரல் வரி ') + (n + 1),
    output: 'விடையைப் பார்ப்போம்',
    predict: 'விடையைக் கணியுங்கள்',
    try: 'நீங்களே முயலுங்கள்',
  }
  const heading = ta ? (type === 'story' ? 'ஓர் உதாரணம்' : title[type]) : label
  box(40, 100, 15, 34, 7, violet)
  text(heading, 70, 118, 28, 735, violet)
  text(
    String(i + 1).padStart(2, '0') + ' / ' + story.scenes.length,
    913,
    119,
    22,
    106,
    '#636580',
    'Board',
    'right',
  )
  if (story.retail && type === 'line') {
    require('./retail-frame.cjs')({story, n, progress, k, box, line, text, mid, ink, mint, violet, gold, paper, ta})
  } else if (type === 'line') {
    const all = story.source.split('\n'),
      start = Math.max(0, n - 3),
      ys = 201
    box(39, 158, 882, 217, 22, ink)
    for (let j = start; j <= n; j++) {
      let y = ys + (j - start) * 45
      if (j === n) box(54, y - 22, 852, 44, 10, '#343361')
      text('' + (j + 1), 77, y, 21, 36, '#bcbbdd')
      const src = all[j],
        part = j < n ? src : src.slice(0, Math.max(1, Math.ceil(src.length * progress)))
      let size = 30
      font(size, 'DejaVu Sans Mono')
      while (g.measureText(src).width > 757 && size > 13) font(--size, 'DejaVu Sans Mono')
      text(part, 119, y, size, 757, j === n ? '#ffe292' : '#e7edff', 'DejaVu Sans Mono')
      if (j === n && k < 7) box(Math.min(886, 124 + g.measureText(part).width), y - 14, 3, 28, 1, gold)
    }
    mid(value, 432, 42, 820, mint)
    under(347, 468, 266, progress)
  } else if (type === 'story') {
    box(40, 161, 880, 304, 28, paper)
    const tea = [
      'print',
      'variables',
      'first-steps',
      'input',
      'comments',
      'receipts',
      'basket',
      'types',
      'vectors',
      'strings',
      'retrieve',
      'generation',
      'mcp-tools',
    ].includes(slug)
    if (tea) {
      cup(170, 331, 0.87 + progress * 0.1)
      text(label, 303, 240, 40, 563, violet)
      text(value, 303, 323, 46, 573, ink)
      under(303, 369, 274, progress)
      text(ta ? 'முதலில் யோசியுங்கள்' : 'Think before you type', 305, 415, 26, 550, mint, 'Notes')
    } else {
      mid(label, 215, 36, 790, violet)
      if (
        [
          'sql-filter',
          'pandas',
          'baseline',
          'missing',
          'outliers',
          'edges',
          'drift',
          'latency',
          'sql-total',
        ].includes(slug)
      ) {
        const bars = {
          'sql-filter': [30, 50, 20, 40],
          pandas: [30, 50, 20],
          baseline: [30, 50, 20, 40],
          missing: [30, 0, 50, 100],
          outliers: [30, 40, 50, 60, 200],
          edges: [10, 10, 90, 90],
          latency: [80, 70, 110, 75, 250],
          drift: [2, 3, 4, 4, 5, 6],
          'sql-total': [30, 50, 20, 40],
        }[slug]
        const bw = Math.min(112, 655 / bars.length)
        bars.forEach((v, j) => {
          const a = 480 + (j - bars.length / 2) * bw
          const h = ((104 * v) / Math.max(...bars)) * progress
          box(
            a + 7,
            365 - h,
            bw - 14,
            h || 1,
            Math.min(7, h / 2),
            [violet, '#159b88', '#eca926', '#6696ef'][j % 4],
          )
          if (!v) text('?', a + bw / 2 - 10, 326, 34)
        })
        mid(value, 414, 31, 801, ink)
      } else {
        mid(value, 305, 45, 801, ink)
        under(290, 352, 380, progress)
        mid(ta ? 'படிப்படியாகப் பார்ப்போம்' : 'Let’s work it out', 410, 31, 750, mint, 'Notes')
      }
    }
  } else if (chart && type === 'output') {
    box(48, 155, 864, 318, 18, paper)
    g.drawImage(chart, 60, 162, 480, 304)
    text(ta ? 'விடை' : 'OUTPUT', 580, 256, 28, 285, violet)
    text(value, 580, 326, 55, 270, mint)
    under(580, 380, 200, progress)
  } else if (type === 'output') {
    box(40, 163, 880, 287, 22, ink)
    text(ta ? 'திரையில்' : 'OUTPUT', 79, 206, 22, 350, '#bfb8ff')
    const parts = value.split('\n')
    parts.forEach((s, j) =>
      mid(
        s.slice(0, Math.max(1, Math.ceil(s.length * progress))),
        321 + (j - (parts.length - 1) / 2) * 53,
        parts.length === 1 ? 60 : 36,
        785,
        '#85efd3',
        'DejaVu Sans Mono',
      ),
    )
  } else if (type === 'concept') {
    box(40, 161, 880, 310, 22, paper)
    const tokens = [
      ['print', 'show a value', 'திரையில் காட்டு'],
      ['(  )', 'what goes inside?', 'உள்ளே என்ன வரும்?'],
      ['"Vanakkam"', 'text • a string', 'எழுத்துத் தொடர்'],
    ]
    mid(value, 258, 74, 772, ink, 'DejaVu Sans Mono')
    const widths = [247, 99, 416]
    under(480 - widths[i - 1] / 2, 317, widths[i - 1], progress)
    mid(tokens[i - 1][ta ? 2 : 1], 396, 45, 812, mint, 'Notes')
  } else {
    box(40, 160, 880, 308, 24, paper)
    mid(type === 'predict' ? '?' : '↗', 225, 68, 800, violet, 'DejaVu Sans')
    const note = type === 'try' && ta ? tamil : value
    const words = note.split(' '),
      lines = ['']
    font(35, 'Board')
    for (const s of words) {
      const a = lines.at(-1)
      if (a && g.measureText(a + ' ' + s).width > 771) lines.push(s)
      else lines[lines.length - 1] = (a + ' ' + s).trim()
    }
    lines.forEach((s, j) => mid(s, 330 + (j - (lines.length - 1) / 2) * 52, 38, 796, ink))
    under(335, 429, 290, progress)
  }
  g.restore()
  const gap = 7,
    b = (880 - (story.scenes.length - 1) * gap) / story.scenes.length
  story.scenes.forEach((_, j) => box(40 + j * (b + gap), 507, b, 8, 4, j <= i ? violet : '#d6d1ea'))
}
async function render() {
  if (story.plot) {
    chart = await loadImage(fs.readFileSync(join(root, slug + '.png')))
    if (!chart.width) throw Error('Render the plot reference first')
  }
  const files = []
  for (let i = 0; i < story.scenes.length; i++) {
    const seconds = cues[i + 1] - cues[i]
    const interval = Math.min(seconds * 0.075, 0.17)
    for (let k = 0; k < 8; k++) {
      draw(i, k)
      const file = i + '-' + k + '.jpg'
      fs.writeFileSync(join(work, file), canvas.toBuffer('image/jpeg', 97))
      files.push(
        "file '" +
          file +
          "'\\n".replace('\\n', '\n') +
          'duration ' +
          (k === 7 ? seconds - 7 * interval : interval),
      )
    }
  }
  files.push("file '" + (story.scenes.length - 1) + "-7.jpg'")
  fs.writeFileSync(join(work, 'frames.txt'), files.join('\n') + '\n')
  const args = [
    '-loglevel',
    'error',
    '-y',
    '-filter_threads',
    '1',
    '-threads',
    '1',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    join(work, 'frames.txt'),
    '-i',
    voice + '.wav',
    '-fps_mode',
    'vfr',
    '-c:v',
    'libx264',
    '-threads',
    '2',
    '-preset',
    'veryfast',
    '-bf',
    '0',
    '-crf',
    '26',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '40k',
    '-ac',
    '1',
    '-ar',
    '22050',
    '-movflags',
    '+faststart',
    dest + '.mp4',
  ]
  const result = spawnSync('ffmpeg', args, { stdio: 'inherit' })
  if (result.status !== 0) process.exit(1)
  console.log(name, fs.statSync(dest + '.mp4').size, cues.at(-1))
  fs.rmSync(work, { recursive: true, force: true })
}
render().catch((err) => {
  console.error(err)
  process.exitCode = 1
})

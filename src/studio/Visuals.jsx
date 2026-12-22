import React, { useState, useEffect } from 'react'
import { Link, useStudy } from './Shell'

const topics = [
  [
    'Python execution',
    'variables',
    'Instruction',
    0,
    4,
    0,
    1,
    'Watch names acquire values one instruction at a time.',
    'ஒவ்வொரு வரிக்கும் பிறகு எந்த மாறி மாறுகிறது?',
  ],
  [
    'Binary search',
    'variables',
    'Search for',
    1,
    15,
    10,
    1,
    'A sorted list lets us throw away one side after each comparison.',
    'நடுவிலுள்ள எண்ணுடன் ஒப்பிட்டு மீதிப் பகுதியைத் தேடுங்கள்.',
  ],
  [
    'Matrix multiplication',
    'vectors',
    'Tea price',
    6,
    24,
    12,
    1,
    'Multiply each row of quantities by a column of prices. Each dot product is one bill.',
    'ஒவ்வொரு வரியும் ஒரு பில். ஒரே விலை மாற்றம் இரண்டையும் எப்படிப் பாதிக்கிறது?',
  ],
  [
    'Probability distribution',
    'probability',
    'Chance of tea (%)',
    0,
    100,
    40,
    5,
    'How many tea orders in four independent orders? Each bar is a binomial probability.',
    'நான்கு பேரில் எத்தனை பேர் டீ வாங்கலாம்? ஒவ்வொரு எண்ணுக்கும் உள்ள வாய்ப்பைப் பாருங்கள்.',
  ],
  [
    'Gradient descent',
    'gradient',
    'Learning rate',
    0,
    1,
    0.25,
    0.05,
    'Start at 2. Minimise (w − 6)². Each step subtracts the learning rate times 2(w − 6). Try 0.5 and 1.',
    'ஒவ்வொரு அடியிலும் பிழை குறைகிறதா? கற்றல் வேகத்தை மாற்றிப் பாருங்கள்.',
  ],
  [
    'Linear regression',
    'validation',
    'Slope',
    0,
    4,
    1,
    0.1,
    'Fit y = slope × x to three observed points by hand. Aim for the smallest mean squared error.',
    'கோட்டிற்கும் புள்ளிகளுக்கும் இடையே உள்ள பிழையைக் குறைக்க முயலுங்கள்.',
  ],
  [
    'Logistic regression',
    'classification',
    'Score',
    -6,
    6,
    1,
    0.25,
    'A sigmoid maps a score to a probability. Compare it with a 50% decision threshold.',
    'மதிப்பெண் மாறும்போது எந்த இடத்தில் முடிவு மாறுகிறது?',
  ],
  [
    'Decision tree',
    'classification',
    'Split at cups',
    15,
    55,
    35,
    5,
    'A one-split tree sends smaller orders to the left branch. Equality goes right.',
    'எல்லைக்கு சமமான எண்ணிக்கை எந்தப் பக்கம் வரும்?',
  ],
  [
    'K-means clustering',
    'scaling',
    'Second centre',
    4,
    10,
    9,
    1,
    'Assign each point to its nearest centre. Break ties to the left. Average each group for the next centres.',
    'அருகில் உள்ள மையத்தைத் தேர்ந்தெடுத்து ஒவ்வொரு குழுவின் சராசரியையும் கண்டுபிடியுங்கள்.',
  ],
  [
    'Neural network & backprop',
    'gradient',
    'First weight',
    0,
    3,
    2,
    0.1,
    'Two linear layers with input 1 and second weight 2. Send the squared-error gradient backwards through both layers.',
    'கணிப்பில் உள்ள பிழை முதல் எடையை எப்படிப் பாதிக்கிறது?',
  ],
  [
    'CNN edge filter',
    'edges',
    'Right pixel brightness',
    0,
    255,
    210,
    5,
    'Slide a two-pixel kernel [−1, 1] across a single row. A negative response means the image gets darker.',
    'அடுத்தடுத்த புள்ளிகளின் ஒளி வேறுபாட்டைக் காணுங்கள்.',
  ],
  [
    'Transformer attention',
    'attention',
    'First attention score',
    -4,
    4,
    1,
    0.25,
    'Softmax turns two scores into weights. The second score is zero. Mix values 4 and 12 using the weights.',
    'ஒரு சொல்லின் மதிப்பெண் உயர்ந்தால் மற்ற சொல்லின் பங்கு என்னவாகும்?',
  ],
  [
    'LLM next token',
    'generation',
    'Temperature',
    0.1,
    2,
    1,
    0.1,
    'A tiny next-token example with logits 2, 1 and 0. Divide by temperature before softmax. Lower values favour the most likely token.',
    'வெப்பநிலையைக் குறைத்தால் அதிக வாய்ப்புள்ள சொல்லின் பங்கு கூடும்.',
  ],
  [
    'RAG retrieval',
    'retrieve',
    'Minimum similarity',
    0,
    1,
    0.7,
    0.05,
    'A toy menu retriever scores two passages. Keep only matches above or equal to the threshold. Abstain when none qualify.',
    'பொருத்தம் போதவில்லை என்றால் பதிலுக்குப் பதிலாக விளக்கம் கேட்போம்.',
  ],
  [
    'Agent workflow',
    'approval',
    'Workflow step',
    0,
    4,
    0,
    1,
    'A checkout assistant proposes an order. Only an approved request reaches the simulated tool. No real order is placed.',
    'அனுமதி இல்லாமல் கருவி இயங்குகிறதா என்று சோதியுங்கள்.',
  ],
]
const fmt = (n) => Number(n.toFixed(3))
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length
function Bars({ data, max = 1, percent = false }) {
  return (
    <div className="av-bars">
      {data.map(([label, v]) => (
        <div key={label}>
          <b>{label}</b>
          <div>
            <span style={{ width: (100 * Math.abs(v)) / max + '%' }} />
          </div>
          <strong>{percent ? fmt(100 * v) + '%' : fmt(v)}</strong>
        </div>
      ))}
    </div>
  )
}
function Flow({ nodes }) {
  return (
    <div className="av-flow">
      {nodes.map((n, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span>→</span>}
          <b>{n}</b>
        </React.Fragment>
      ))}
    </div>
  )
}
function Plot({ values, dots, label }) {
  const xy = ([x, y]) => [28 + 434 * x, 214 - 185 * y]
  return (
    <svg width="100%" viewBox="0 0 490 250" role="img" aria-label={label}>
      <path d="M28 22V214H466" fill="none" stroke="currentColor" strokeWidth="2" />
      <polyline
        points={values.map((p) => xy(p).join(',')).join(' ')}
        stroke="var(--brand)"
        strokeWidth="4"
        fill="none"
      />
      {dots.map((p, i) => (
        <circle key={i} cx={xy(p)[0]} cy={xy(p)[1]} r="7" fill="#ffb322" stroke="#61350e" strokeWidth="2" />
      ))}
    </svg>
  )
}
function Diagram({ id, x }) {
  const [approved, allow] = useState(false)
  if (id === 0)
    return (
      <>
        <pre>
          {['cups = 3', 'price = 12', 'total = cups * price', 'print(total)'].map((line, i) => (
            <div key={line}>
              {x === i + 1 ? '▶ ' : '  '}
              {line}
            </div>
          ))}
        </pre>
        <Flow nodes={['Start', 'cups = 3', 'price = 12', 'total = 36', 'Output 36'].slice(0, x + 1)} />
      </>
    )
  if (id === 1) {
    let a = 1,
      b = 15,
      nodes = []
    while (a <= b) {
      let m = Math.floor((a + b) / 2)
      nodes.push('[' + a + ' … ' + b + '] test ' + m)
      if (m === x) break
      if (m < x) a = m + 1
      else b = m - 1
    }
    return (
      <>
        <Flow nodes={nodes} />
        <p>
          Found {x} in {nodes.length} comparisons.
        </p>
      </>
    )
  }
  if (id === 2)
    return (
      <>
        <pre>{'Quantities       Prices\n[2  3]           [' + x + ']\n[4  1]     ×     [8 ]'}</pre>
        <Bars
          max={104}
          data={[
            ['Bill A · ₹', 2 * x + 24],
            ['Bill B · ₹', 4 * x + 8],
          ]}
        />
        <p>Bill A = 2 × {x} + 3 × 8</p>
      </>
    )
  if (id === 3) {
    const p = x / 100
    return (
      <>
        <Bars percent data={[1, 4, 6, 4, 1].map((c, i) => [i + ' tea', c * p ** i * (1 - p) ** (4 - i)])} />
        <p>
          Expected number of tea orders = 4 × {p} = {fmt(4 * p)}
        </p>
      </>
    )
  }
  if (id === 4) {
    const w = [2]
    for (let i = 0; i < 6; i++) w.push(w[i] - x * 2 * (w[i] - 6))
    return (
      <>
        <Plot
          label="Loss by update, steps zero to six"
          values={w.map((v, i) => [i / 6, (v - 6) ** 2 / 16])}
          dots={w.map((v, i) => [i / 6, (v - 6) ** 2 / 16])}
        />
        <p>Loss by step · {w.map((v) => fmt((v - 6) ** 2)).join(' → ')}</p>
        <p>Weight after 6 steps = {fmt(w[6])}</p>
      </>
    )
  }
  if (id === 5) {
    const ys = [2, 5, 6]
    return (
      <>
        <Plot
          label="Graph from x zero to three and y zero to twelve"
          values={[
            [0, 0],
            [1, x / 4],
          ]}
          dots={ys.map((y, i) => [(i + 1) / 3, y / 12])}
        />
        <p>Points (1, 2), (2, 5), (3, 6) · MSE = {fmt(mean(ys.map((v, i) => (v - x * (i + 1)) ** 2)))}</p>
      </>
    )
  }
  if (id === 6) {
    const f = (v) => 1 / (1 + Math.exp(-v))
    return (
      <>
        <Plot
          label="Sigmoid from score −6 to 6"
          values={Array.from({ length: 61 }, (_, i) => [i / 60, f(i / 5 - 6)])}
          dots={[[(x + 6) / 12, f(x)]]}
        />
        <p>
          Probability {fmt(100 * f(x))}% · class {x >= 0 ? 1 : 0}
        </p>
      </>
    )
  }
  if (id === 7) {
    const a = [30, 50, 20, 40]
    return (
      <>
        <b>Cups &lt; {x}?</b>
        <Flow
          nodes={[
            'Yes · ' + (a.filter((v) => v < x).join(', ') || 'empty'),
            'No · ' + (a.filter((v) => v >= x).join(', ') || 'empty'),
          ]}
        />
        <p>How many days need extra stock in the right branch?</p>
      </>
    )
  }
  if (id === 8) {
    const a = [1, 2, 3, 6, 8, 10]
    return [true, false].map((flag, i) => {
      let g = a.filter((v) => Math.abs(v - 2) <= Math.abs(v - x) === flag)
      return <Flow key={i} nodes={['Centre ' + (flag ? 2 : x), g.join(', '), 'New ' + fmt(mean(g))]} />
    })
  }
  if (id === 9) {
    let y = 2 * x,
      d = 2 * (y - 4)
    return (
      <>
        <Flow nodes={['Input 1', 'Hidden ' + x, 'Output ' + y, 'Target 4']} />
        <p>
          Loss = {fmt((y - 4) ** 2)}. Output gradient = 2 × ({y} − 4) = {fmt(d)}.
        </p>
        <Flow
          nodes={['Output gradient ' + fmt(d), 'Multiply by 2', 'First weight gradient ' + fmt(2 * d)]}
        />
      </>
    )
  }
  if (id === 10)
    return (
      <>
        <div className="av-flow">
          {[50, 50, x, x].map((v, i) => (
            <b
              key={i}
              style={{ background: 'rgb(' + [v, v, v].join(',') + ')', color: v > 128 ? 'black' : 'white' }}
            >
              {v}
            </b>
          ))}
        </div>
        <p>Filter output [0, {x - 50}, 0]</p>
      </>
    )
  if (id === 11) {
    const w = 1 / (1 + Math.exp(-x))
    return (
      <>
        <Bars
          percent
          data={[
            ['Token A', w],
            ['Token B', 1 - w],
          ]}
        />
        <p>
          Weighted value = 4 × {fmt(w)} + 12 × {fmt(1 - w)} ≈ {fmt(4 * w + 12 * (1 - w))}
        </p>
      </>
    )
  }
  if (id === 12) {
    const logits = [2, 1, 0].map((v) => Math.exp(v / x))
    return (
      <>
        <p>“I would like a cup of …”</p>
        <Bars
          percent
          data={['tea', 'coffee', 'water'].map((w, i) => [w, logits[i] / (3 * mean(logits))])}
        />
      </>
    )
  }
  if (id === 13) {
    const docs = [
      ['Tea ₹12', 0.85],
      ['Coffee ₹18', 0.3],
    ]
    return (
      <>
        <Bars data={docs} />
        <Flow
          nodes={[
            'Tea price?',
            ...docs.filter((a) => a[1] >= x).map((a) => 'Source · ' + a[0]),
            x > 0.85 ? 'Ask for context' : 'Tea costs ₹12 [1]',
          ]}
        />
      </>
    )
  }
  return (
    <>
      <label>
        <input type="checkbox" checked={approved} onChange={(e) => allow(e.target.checked)} /> Customer
        approved
      </label>
      <Flow
        nodes={[
          'Order tea',
          'Look up price',
          'Propose ₹12',
          approved ? 'Authorised' : 'Await approval',
          approved ? 'Simulate order' : 'Stop',
        ].slice(0, x + 1)}
      />
    </>
  )
}
export default function Visuals() {
  const { t } = useStudy(),
    [id, select] = useState(0),
    [x, set] = useState(0),
    [playing, play] = useState(false)
  const [title, lab, label, min, max, initial, interval, en, ta] = topics[id]
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(
      () => set((v) => (v >= max ? min : Math.min(max, fmt(v + interval)))),
      id === 0 || id === 14 ? 1350 : 650,
    )
    return () => clearInterval(timer)
  }, [playing, id])
  return (
    <div className="av-columns av-visuals">
      <div>
        <label>
          Choose a demonstration
          <select
            value={id}
            onChange={(e) => {
              play(false)
              select(+e.target.value)
              set(topics[e.target.value][5])
            }}
          >
            {topics.map(([name], i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <h3>{title}</h3>
        <p>{t(en, ta)}</p>
        <p lang={t('ta', 'en')}>{t(ta, en)}</p>
        <Link to={'/lessons/' + lab}>Related practice →</Link>
      </div>
      <div className="av-card">
        <label>
          {label} · {x}
          <input
            type="range"
            min={min}
            max={max}
            step={interval}
            value={x}
            onChange={(e) => {
              play(false)
              set(+e.target.value)
            }}
          />
        </label>
        <div className="av-row">
          <button className="av-btn" onClick={() => play(!playing)}>
            {playing ? 'Pause' : 'Animate'}
          </button>
          <button
            onClick={() => {
              play(false)
              set(initial)
            }}
          >
            Reset
          </button>
        </div>
        <div className="av-simulation">
          <Diagram key={id} id={id} x={x} />
        </div>
      </div>
    </div>
  )
}

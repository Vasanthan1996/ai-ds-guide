import React, {useMemo, useState} from 'react';
import {motion} from 'framer-motion';
import styles from './styles.module.css';

// Exact CPython slice semantics (PySlice_AdjustIndices).
export function sliceIndices(len, start, stop, step) {
  if (step === 0) return {error: 'ValueError: slice step cannot be zero'};
  const lower = step > 0 ? 0 : -1;
  const upper = step > 0 ? len : len - 1;
  const norm = (v, dflt) => {
    if (v === null) return dflt;
    if (v < 0) return Math.max(v + len, lower);
    return Math.min(v, upper);
  };
  const s = norm(start, step > 0 ? lower : upper);
  const e = norm(stop, step > 0 ? upper : lower);
  const idx = [];
  if (step > 0) for (let i = s; i < e; i += step) idx.push(i);
  else for (let i = s; i > e; i += step) idx.push(i);
  return {idx};
}

const PRESETS = [
  {label: 's[1:4]', start: 1, stop: 4, step: 1},
  {label: 's[:3]', start: null, stop: 3, step: 1},
  {label: 's[-3:]', start: -3, stop: null, step: 1},
  {label: 's[::2]', start: null, stop: null, step: 2},
  {label: 's[::-1]', start: null, stop: null, step: -1},
  {label: 's[4:1:-1]', start: 4, stop: 1, step: -1},
];

/** Interactive Python slicing visualizer for strings / lists. */
export default function SlicingPlayground({value = 'PYTHON', name = 's'}) {
  const items = typeof value === 'string' ? value.split('') : value;
  const n = items.length;
  const [start, setStart] = useState(1);
  const [stop, setStop] = useState(4);
  const [step, setStep] = useState(1);
  const {idx, error} = useMemo(() => sliceIndices(n, start, stop, step), [n, start, stop, step]);
  const order = new Map((idx || []).map((v, k) => [v, k]));
  const fmt = (v) => (v === null ? '' : String(v));
  const expr = `${name}[${fmt(start)}:${fmt(stop)}${step === 1 ? '' : ':' + step}]`;
  const result =
    error ||
    (typeof value === 'string'
      ? `'${idx.map((i) => items[i]).join('')}'`
      : `[${idx.map((i) => JSON.stringify(items[i])).join(', ')}]`);
  const opts = [];
  for (let v = -n; v <= n; v += 1) opts.push(v);
  const Select = ({val, set, label, allowNone = true, values = opts}) => (
    <label className={styles.ctrl}>
      <span>{label}</span>
      <select value={val === null ? 'none' : val} onChange={(e) => set(e.target.value === 'none' ? null : Number(e.target.value))}>
        {allowNone && <option value="none">(blank)</option>}
        {values.map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className={styles.box}>
      <div className={styles.boxTitle}>🔪 Slicing Playground — {typeof value === 'string' ? `${name} = '${value}'` : `${name} = ${JSON.stringify(value)}`}</div>
      <div className={styles.cells}>
        {items.map((ch, i) => {
          const k = order.get(i);
          const picked = k !== undefined;
          return (
            <div key={i} className={styles.cellCol}>
              <span className={styles.posIdx}>{i}</span>
              <motion.div
                className={`${styles.cell} ${picked ? styles.picked : ''}`}
                animate={picked ? {y: [0, -8, 0], scale: [1, 1.12, 1]} : {y: 0, scale: 1}}
                transition={{delay: picked ? k * 0.12 : 0, duration: 0.4}}>
                {String(ch)}
                {picked && <span className={styles.order}>{k + 1}</span>}
              </motion.div>
              <span className={styles.negIdx}>{i - n}</span>
            </div>
          );
        })}
      </div>
      <div className={`${styles.controls} no-print`}>
        <Select val={start} set={setStart} label="start" />
        <Select val={stop} set={setStop} label="stop" />
        <Select val={step} set={setStep} label="step" allowNone={false} values={[-3, -2, -1, 1, 2, 3]} />
      </div>
      <div className={`${styles.presets} no-print`}>
        {PRESETS.map((p) => (
          <button
            type="button"
            key={p.label}
            onClick={() => {
              setStart(p.start);
              setStop(p.stop);
              setStep(p.step);
            }}>
            {p.label.replace('s[', `${name}[`)}
          </button>
        ))}
      </div>
      <div className={styles.result}>
        <code>{expr}</code> <span>→</span> <code className={error ? styles.err : styles.ok}>{result}</code>
      </div>
      <div className={styles.hint}>
        Top row = positive index, bottom row = negative index. Numbers on picked cells show the order Python visits them. The <b>stop</b> index is never included.
      </div>
    </div>
  );
}

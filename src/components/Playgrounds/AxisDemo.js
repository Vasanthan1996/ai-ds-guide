import React, {useState} from 'react';
import {motion} from 'framer-motion';
import styles from './styles.module.css';

const ARR = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
  [9, 10, 11, 12],
];
const COLORS = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b'];
const OPS = {
  sum: (xs) => xs.reduce((a, b) => a + b, 0),
  mean: (xs) => +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2),
  max: (xs) => Math.max(...xs),
};

/** Visual explanation of NumPy/Pandas `axis=0` vs `axis=1`. */
export default function AxisDemo() {
  const [axis, setAxis] = useState(0);
  const [op, setOp] = useState('sum');
  const groups = axis === 0 ? ARR[0].map((_, c) => ARR.map((r) => r[c])) : ARR;
  const result = groups.map(OPS[op]);
  return (
    <div className={styles.box}>
      <div className={styles.boxTitle}>🧭 axis explorer — arr.{op}(axis={axis})</div>
      <div className={`${styles.presets} no-print`}>
        <button type="button" className={`${styles.btn} ${axis === 0 ? styles.btnActive : ''}`} onClick={() => setAxis(0)}>
          axis=0 ⬇ (down the rows → one result per column)
        </button>
        <button type="button" className={`${styles.btn} ${axis === 1 ? styles.btnActive : ''}`} onClick={() => setAxis(1)}>
          axis=1 ➡ (across the columns → one result per row)
        </button>
      </div>
      <div className={`${styles.presets} no-print`}>
        {Object.keys(OPS).map((k) => (
          <button type="button" key={k} className={`${styles.btn} ${op === k ? styles.btnActive : ''}`} onClick={() => setOp(k)}>
            .{k}()
          </button>
        ))}
      </div>
      <div className={styles.row}>
        <div className={styles.grid} style={{gridTemplateColumns: `repeat(4, 2.6rem)`}}>
          {ARR.flatMap((row, r) =>
            row.map((v, c) => {
              const g = axis === 0 ? c : r;
              return (
                <motion.div
                  key={`${r}-${c}-${axis}`}
                  className={styles.gcell}
                  style={{borderColor: COLORS[g], background: `${COLORS[g]}22`}}
                  initial={{scale: 0.7, opacity: 0.3}}
                  animate={{scale: 1, opacity: 1}}
                  transition={{delay: g * 0.25 + (axis === 0 ? r : c) * 0.05}}>
                  {v}
                </motion.div>
              );
            }),
          )}
        </div>
        <span className={styles.op}>{axis === 0 ? '⬇' : '➡'}</span>
        <div
          className={styles.grid}
          style={{gridTemplateColumns: axis === 0 ? 'repeat(4, 2.6rem)' : '2.6rem'}}>
          {result.map((v, i) => (
            <motion.div
              key={`${axis}-${op}-${i}`}
              className={styles.gcell}
              style={{borderColor: COLORS[i], background: COLORS[i], color: '#fff'}}
              initial={{opacity: 0, y: axis === 0 ? -16 : 0, x: axis === 1 ? -16 : 0}}
              animate={{opacity: 1, y: 0, x: 0}}
              transition={{delay: 0.4 + i * 0.25}}>
              {v}
            </motion.div>
          ))}
        </div>
      </div>
      <div className={styles.result} style={{marginTop: '0.8rem'}}>
        <code>
          arr.{op}(axis={axis})
        </code>{' '}
        → <code className={styles.ok}>[{result.join(', ')}]</code> &nbsp;shape{' '}
        <code>({result.length},)</code>
      </div>
      <div className={styles.hint}>
        Memory trick: <b>axis=0 collapses the rows</b> (the result has one value per column); <b>axis=1 collapses the columns</b> (one value per row).
      </div>
    </div>
  );
}

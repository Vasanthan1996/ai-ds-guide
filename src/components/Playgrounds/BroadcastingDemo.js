import React, {useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import styles from './styles.module.css';

const A = [1, 2, 3]; // shape (3, 1)
const B = [10, 20, 30, 40]; // shape (1, 4)
const TEXT = [
  'Start: a has shape (3, 1) and b has shape (1, 4). NumPy compares shapes from the RIGHT: (1 vs 4) ✓ one of them is 1, (3 vs 1) ✓ one of them is 1 → compatible!',
  'Step 1: a\'s single column is virtually repeated across 4 columns → (3, 4). No memory is copied — NumPy just re-uses the same values (stride trick).',
  'Step 2: b\'s single row is virtually repeated down 3 rows → (3, 4).',
  'Step 3: now both are (3, 4), so NumPy adds element-by-element. Result shape = (3, 4).',
];

function Grid({rows, cols, value, ghost, color, show = () => true}) {
  return (
    <div className={styles.grid} style={{gridTemplateColumns: `repeat(${cols}, 2.5rem)`}}>
      {Array.from({length: rows * cols}).map((_, k) => {
        const r = Math.floor(k / cols);
        const c = k % cols;
        const visible = show(r, c);
        const isGhost = ghost(r, c);
        return (
          <AnimatePresence key={k}>
            {visible ? (
              <motion.div
                className={`${styles.gcell} ${isGhost ? styles.ghost : ''}`}
                style={{borderColor: color, background: isGhost ? `${color}14` : `${color}26`}}
                initial={{opacity: 0, scale: 0.6}}
                animate={{opacity: 1, scale: 1}}
                transition={{delay: (r + c) * 0.06}}>
                {value(r, c)}
              </motion.div>
            ) : (
              <div className={styles.gcell} style={{visibility: 'hidden'}} />
            )}
          </AnimatePresence>
        );
      })}
    </div>
  );
}

export default function BroadcastingDemo() {
  const [step, setStep] = useState(0);
  return (
    <div className={styles.box}>
      <div className={styles.boxTitle}>📡 Broadcasting visualizer — a + b</div>
      <div className={styles.row}>
        <div>
          <div className={styles.label}>a {step >= 1 ? '(3,1) → (3,4)' : '(3,1)'}</div>
          <Grid rows={3} cols={4} color="#6366f1" value={(r) => A[r]} ghost={(r, c) => c > 0} show={(r, c) => c === 0 || step >= 1} />
        </div>
        <span className={styles.op}>+</span>
        <div>
          <div className={styles.label}>b {step >= 2 ? '(1,4) → (3,4)' : '(1,4)'}</div>
          <Grid rows={3} cols={4} color="#ec4899" value={(r, c) => B[c]} ghost={(r) => r > 0} show={(r) => r === 0 || step >= 2} />
        </div>
        <span className={styles.op}>=</span>
        <div>
          <div className={styles.label}>result (3,4)</div>
          <Grid rows={3} cols={4} color="#16a34a" value={(r, c) => A[r] + B[c]} ghost={() => false} show={() => step >= 3} />
        </div>
      </div>
      <div className={styles.stepText}>{TEXT[step]}</div>
      <div className={`${styles.presets} no-print`} style={{marginTop: '0.7rem'}}>
        <button type="button" className={styles.btn} onClick={() => setStep((s) => Math.max(0, s - 1))}>
          ⏮ Back
        </button>
        <button type="button" className={styles.btn} onClick={() => setStep((s) => Math.min(3, s + 1))}>
          Next step ⏭
        </button>
        <button type="button" className={styles.btn} onClick={() => setStep(3)}>
          ⏩ Show result
        </button>
        <button type="button" className={styles.btn} onClick={() => setStep(0)}>
          ↻ Reset
        </button>
      </div>
    </div>
  );
}

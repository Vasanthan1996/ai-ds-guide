import React, {useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import styles from './styles.module.css';
import own from './aliasing.module.css';

const STEPS = ['a = [1, 2, 3]', 'b = …', 'b.append(4)', 'print(a)'];

/** Shows why `b = a` shares one list while `b = a.copy()` creates a new one. */
export default function AliasingDemo() {
  const [mode, setMode] = useState('alias'); // 'alias' | 'copy'
  const [step, setStep] = useState(0);
  const second = mode === 'alias' ? 'b = a' : 'b = a.copy()';
  const appended = step >= 2;
  const listA = appended && mode === 'alias' ? [1, 2, 3, 4] : [1, 2, 3];
  const listB = appended ? [1, 2, 3, 4] : [1, 2, 3];
  const code = [STEPS[0], second, STEPS[2], STEPS[3]];
  const out = mode === 'alias' ? '[1, 2, 3, 4]   😱 a changed too!' : '[1, 2, 3]      ✅ a is untouched';

  const Obj = ({items, id, highlightLast}) => (
    <motion.div layout className={own.obj} initial={{opacity: 0, scale: 0.8}} animate={{opacity: 1, scale: 1}}>
      <span className={own.objId}>list object {id}</span>
      <span className={own.items}>
        [
        {items.map((v, i) => (
          <motion.span
            key={i}
            className={highlightLast && i === items.length - 1 && appended ? own.newItem : undefined}
            initial={highlightLast && i === 3 ? {opacity: 0, y: -10} : false}
            animate={{opacity: 1, y: 0}}>
            {v}
            {i < items.length - 1 ? ', ' : ''}
          </motion.span>
        ))}
        ]
      </span>
    </motion.div>
  );

  return (
    <div className={styles.box}>
      <div className={styles.boxTitle}>🔗 Names vs objects — aliasing playground</div>
      <div className={`${styles.presets} no-print`}>
        <button type="button" className={`${styles.btn} ${mode === 'alias' ? styles.btnActive : ''}`} onClick={() => { setMode('alias'); setStep(0); }}>
          b = a
        </button>
        <button type="button" className={`${styles.btn} ${mode === 'copy' ? styles.btnActive : ''}`} onClick={() => { setMode('copy'); setStep(0); }}>
          b = a.copy()
        </button>
      </div>
      <div className={own.layout}>
        <pre className={own.code}>
          {code.map((c, i) => (
            <div key={i} className={i <= step ? own.lineOn : own.lineOff}>
              {i === step ? '▶ ' : '  '}
              {c}
            </div>
          ))}
        </pre>
        <div className={own.memory}>
          <div className={own.memTitle}>🧠 Memory</div>
          <div className={own.row}>
            <span className={own.name}>a</span>
            <span className={own.arrow}>──▶</span>
            <Obj items={listA} id="#1" highlightLast={mode === 'alias'} />
          </div>
          <AnimatePresence>
            {step >= 1 && (
              <motion.div className={own.row} initial={{opacity: 0, x: -20}} animate={{opacity: 1, x: 0}} exit={{opacity: 0}}>
                <span className={own.name}>b</span>
                {mode === 'alias' ? (
                  <span className={own.arrowUp}>──▶ same object #1 ⤴</span>
                ) : (
                  <>
                    <span className={own.arrow}>──▶</span>
                    <Obj items={listB} id="#2" highlightLast />
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {step >= 3 && (
        <motion.div className={styles.result} initial={{opacity: 0}} animate={{opacity: 1}}>
          <code>print(a)</code> → <code className={mode === 'alias' ? styles.err : styles.ok}>{out}</code>
        </motion.div>
      )}
      <div className={`${styles.presets} no-print`} style={{marginTop: '0.8rem'}}>
        <button type="button" className={styles.btn} onClick={() => setStep((s) => Math.max(0, s - 1))}>
          ⏮ Back
        </button>
        <button type="button" className={styles.btn} onClick={() => setStep((s) => Math.min(3, s + 1))}>
          Next line ⏭
        </button>
        <button type="button" className={styles.btn} onClick={() => setStep(0)}>
          ↻ Reset
        </button>
      </div>
    </div>
  );
}

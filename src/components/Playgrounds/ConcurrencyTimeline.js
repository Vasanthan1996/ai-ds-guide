import React, {useEffect, useRef, useState} from 'react';
import {motion} from 'framer-motion';
import styles from './styles.module.css';
import own from './concurrency.module.css';

const TASKS = [
  {name: 'call_llm("summarise")', dur: 1.0, color: '#6366f1'},
  {name: 'call_llm("translate")', dur: 1.4, color: '#ec4899'},
  {name: 'call_llm("classify")', dur: 0.8, color: '#14b8a6'},
];

/** Sequential vs asyncio.gather — animated timeline (scaled 1s → 1s). */
export default function ConcurrencyTimeline() {
  const [mode, setMode] = useState('seq');
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const raf = useRef(null);
  const total = mode === 'seq' ? TASKS.reduce((s, x) => s + x.dur, 0) : Math.max(...TASKS.map((x) => x.dur));
  const scaleMax = TASKS.reduce((s, x) => s + x.dur, 0);

  useEffect(() => {
    if (!running) return undefined;
    const t0 = performance.now();
    const loop = (now) => {
      const el = (now - t0) / 1000;
      if (el >= total) {
        setT(total);
        setRunning(false);
        return;
      }
      setT(el);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [running, total]);

  let offset = 0;
  const bars = TASKS.map((task) => {
    const start = mode === 'seq' ? offset : 0;
    offset += task.dur;
    const progress = Math.max(0, Math.min(task.dur, t - start));
    return {...task, start, progress};
  });

  return (
    <div className={styles.box}>
      <div className={styles.boxTitle}>⏱️ 3 simulated LLM API calls — sequential vs concurrent</div>
      <div className={`${styles.presets} no-print`}>
        <button type="button" className={`${styles.btn} ${mode === 'seq' ? styles.btnActive : ''}`} onClick={() => { setMode('seq'); setT(0); setRunning(false); }}>
          for loop + await (sequential)
        </button>
        <button type="button" className={`${styles.btn} ${mode === 'con' ? styles.btnActive : ''}`} onClick={() => { setMode('con'); setT(0); setRunning(false); }}>
          asyncio.gather (concurrent)
        </button>
        <button type="button" className={styles.btn} onClick={() => { setT(0); setRunning(true); }}>
          ▶ Run
        </button>
      </div>
      <div className={own.chart}>
        {bars.map((b) => (
          <div key={b.name} className={own.lane}>
            <span className={own.task}>{b.name}</span>
            <div className={own.track}>
              <div
                className={own.ghost}
                style={{left: `${(b.start / scaleMax) * 100}%`, width: `${(b.dur / scaleMax) * 100}%`, borderColor: b.color}}
              />
              <motion.div
                className={own.bar}
                style={{left: `${(b.start / scaleMax) * 100}%`, width: `${(b.progress / scaleMax) * 100}%`, background: b.color}}
              />
            </div>
          </div>
        ))}
        <div className={own.axis}>
          {[0, 1, 2, 3].map((s) => (
            <span key={s} style={{left: `${(s / scaleMax) * 100}%`}}>
              {s}s
            </span>
          ))}
        </div>
      </div>
      <div className={styles.result}>
        ⏳ elapsed <code>{t.toFixed(2)}s</code> · total for this strategy <code className={mode === 'seq' ? styles.err : styles.ok}>{total.toFixed(1)}s</code>
      </div>
      <div className={styles.hint}>
        Sequential time = sum of all calls ({scaleMax.toFixed(1)}s). Concurrent time ≈ the slowest call ({Math.max(...TASKS.map((x) => x.dur)).toFixed(1)}s), because the program waits on all network calls at once.
      </div>
    </div>
  );
}

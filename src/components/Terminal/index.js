import React, {useEffect, useRef, useState} from 'react';
import {useInView} from 'framer-motion';
import styles from './styles.module.css';

/**
 * Animated terminal that "types" commands when scrolled into view.
 * <Terminal title="Windows PowerShell" prompt="PS C:\\>" lines={[{cmd:'python --version'}, {out:'Python 3.12.4'}]} />
 * Lines: {cmd} = typed command, {out} = printed output, {comment} = grey comment.
 */
export default function Terminal({title = 'Terminal', prompt = '$', lines = [], speed = 28}) {
  const ref = useRef(null);
  const inView = useInView(ref, {once: true, amount: 0.4});
  const [shown, setShown] = useState({line: 0, chars: 0, done: false});
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    let cancelled = false;
    let line = 0;
    let chars = 0;
    setShown({line: 0, chars: 0, done: false});
    const tick = () => {
      if (cancelled) return;
      if (line >= lines.length) {
        setShown({line, chars: 0, done: true});
        return;
      }
      const l = lines[line];
      if (l.cmd !== undefined && chars < l.cmd.length) {
        chars += 1;
        setShown({line, chars, done: false});
        setTimeout(tick, speed);
      } else {
        line += 1;
        chars = 0;
        setShown({line, chars, done: false});
        setTimeout(tick, l.cmd !== undefined ? 260 : 90);
      }
    };
    const t = setTimeout(tick, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [inView, run, lines, speed]);

  const renderLine = (l, i, partial) => {
    if (l.comment !== undefined)
      return (
        <div key={i} className={styles.comment}>
          # {l.comment}
        </div>
      );
    if (l.cmd !== undefined)
      return (
        <div key={i}>
          <span className={styles.prompt}>{prompt}</span>{' '}
          <span className={styles.cmd}>{partial !== undefined ? l.cmd.slice(0, partial) : l.cmd}</span>
          {partial !== undefined && <span className={styles.cursor}>▋</span>}
        </div>
      );
    return (
      <div key={i} className={styles.out}>
        {l.out}
      </div>
    );
  };

  return (
    <div ref={ref} className={styles.term}>
      <div className={styles.bar}>
        <span className={styles.dots} />
        <span className={styles.barTitle}>{title}</span>
        <button type="button" className={`${styles.replay} no-print`} onClick={() => setRun((r) => r + 1)}>
          ↻ replay
        </button>
      </div>
      {/* Screen version (animated) */}
      <pre className={`${styles.body} no-print`}>
        {lines.slice(0, shown.line).map((l, i) => renderLine(l, i))}
        {!shown.done && shown.line < lines.length && renderLine(lines[shown.line], shown.line, lines[shown.line].cmd !== undefined ? shown.chars : undefined)}
        {shown.done && (
          <div>
            <span className={styles.prompt}>{prompt}</span> <span className={styles.cursor}>▋</span>
          </div>
        )}
      </pre>
      {/* Print / no-JS version (static, complete) */}
      <pre className={`${styles.body} print-only`}>{lines.map((l, i) => renderLine(l, i))}</pre>
    </div>
  );
}

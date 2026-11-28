import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import {motion, AnimatePresence} from 'framer-motion';
import pdfs from '@site/src/data/pdfs.json';
import styles from './styles.module.css';

/** Expandable list of every part and module with live status. */
export default function CurriculumList({parts, done, defaultOpen = 1}) {
  const [open, setOpen] = useState(new Set([defaultOpen]));
  const toggle = (n) =>
    setOpen((s) => {
      const next = new Set(s);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
  return (
    <div className={styles.curList}>
      <div className={`${styles.curTools} no-print`}>
        <button type="button" onClick={() => setOpen(new Set(parts.map((p) => p.num)))}>
          ⊕ Expand all
        </button>
        <button type="button" onClick={() => setOpen(new Set())}>
          ⊖ Collapse all
        </button>
      </div>
      {parts.map((p) => {
        const isOpen = open.has(p.num);
        const pdf = pdfs[p.pdf];
        return (
          <div key={p.slug} className={styles.curPart} style={{'--c1': p.color, '--c2': p.color2}}>
            <button type="button" className={styles.curHead} onClick={() => toggle(p.num)} aria-expanded={isOpen}>
              <span className={styles.curEmoji}>{p.emoji}</span>
              <span className={styles.curTitle}>
                <span className={styles.curKicker}>{p.num === 15 ? 'Reference' : `Part ${p.num}`}</span>
                {p.title}
              </span>
              <span className={styles.curCount}>
                {p.readyCount}/{p.modules.length}
              </span>
              <motion.span animate={{rotate: isOpen ? 90 : 0}} className={styles.curChevron}>
                ▸
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{height: 0, opacity: 0}}
                  animate={{height: 'auto', opacity: 1}}
                  exit={{height: 0, opacity: 0}}
                  className={styles.curBody}>
                  <ul>
                    {p.modules.map((m) => (
                      <li key={m.slug} className={m.ready ? '' : styles.curSoon}>
                        <span className={styles.curNum}>{m.num}</span>
                        {m.ready ? <Link to={m.path}>{m.title}</Link> : <span>{m.title}</span>}
                        <span className={styles.curState}>
                          {!m.ready ? '🔨 soon' : done[m.path] ? '🎉 done' : '📖'}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {pdf && (
                    <a className={styles.curPdf} href={`/pdf/${p.pdf}`} download>
                      📥 Download Part {p.num} PDF ({pdf.pages} pages)
                    </a>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

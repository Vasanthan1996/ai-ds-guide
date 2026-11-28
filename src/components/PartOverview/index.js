import React from 'react';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import {motion} from 'framer-motion';
import {useCurriculum, useProgress} from '@site/src/hooks/useCourse';
import pdfs from '@site/src/data/pdfs.json';
import styles from './styles.module.css';

/** Banner + module map for a part's landing page. */
export default function PartOverview({part: partNum}) {
  const curriculum = useCurriculum();
  const {done} = useProgress();
  const part = curriculum.find((p) => p.num === Number(partNum));
  if (!part) return null;
  const pdf = pdfs[part.pdf];
  const doneCount = part.modules.filter((m) => m.ready && done[m.path]).length;
  return (
    <div className={styles.wrap}>
      <motion.header
        className={`${styles.banner} anim`}
        initial={{opacity: 0, y: 16}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.5}}>
        <motion.span
          className={styles.bigEmoji}
          aria-hidden="true"
          animate={{y: [0, -10, 0], rotate: [0, 6, 0]}}
          transition={{duration: 7, repeat: Infinity}}>
          {part.emoji}
        </motion.span>
        <div className={styles.kicker}>
          {part.num === 15 ? 'Reference' : `Part ${part.num}`} · {part.modules.length} modules
        </div>
        <Heading as="h1" className={styles.title}>
          {part.emoji} {part.title}
        </Heading>
        <p className={styles.blurb}>{part.blurb}</p>
        <div className={`${styles.actions} no-print`}>
          {part.modules[0]?.ready && (
            <Link className={styles.primary} to={part.modules[0].path}>
              ▶ Start Module {part.modules[0].num}
            </Link>
          )}
          {pdf && (
            <a className={styles.secondary} href={`/pdf/${part.pdf}`} download>
              📥 Download PDF · {pdf.pages} pages
            </a>
          )}
          <span className={styles.progress}>
            ✅ {doneCount}/{part.modules.length} completed
          </span>
        </div>
      </motion.header>
      <div className={styles.grid}>
        {part.modules.map((m, i) => {
          const isDone = Boolean(done[m.path]);
          const inner = (
            <>
              <span className={styles.num}>{m.num}</span>
              <span className={styles.mTitle}>{m.title}</span>
              <span className={styles.status}>
                {!m.ready ? '🔨 coming soon' : isDone ? '🎉 completed' : '📖 ready'}
              </span>
            </>
          );
          return (
            <motion.div
              key={m.slug}
              className="anim"
              initial={{opacity: 0, y: 12}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true}}
              transition={{delay: i * 0.04}}>
              {m.ready ? (
                <Link to={m.path} className={`${styles.card} ${isDone ? styles.done : ''}`}>
                  {inner}
                </Link>
              ) : (
                <div className={`${styles.card} ${styles.soon}`}>{inner}</div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

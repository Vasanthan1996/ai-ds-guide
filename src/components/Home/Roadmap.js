import React from 'react';
import Link from '@docusaurus/Link';
import {motion} from 'framer-motion';
import styles from './styles.module.css';

const STATUS = {
  ready: {label: '✅ Ready', cls: 'ready'},
  progress: {label: '🔨 In progress', cls: 'progress'},
  soon: {label: '🔒 Coming soon', cls: 'soon'},
};

/** Animated "metro map" of the 15 parts. */
export default function Roadmap({parts, done}) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2 className={styles.h2}>🗺️ Your learning journey</h2>
        <p className={styles.lead}>15 stations from your first line of Python to deploying multi-agent systems.</p>
      </div>
      <div className={styles.roadmap}>
        <motion.div
          className={styles.rail}
          initial={{scaleY: 0}}
          whileInView={{scaleY: 1}}
          viewport={{once: true, amount: 0.1}}
          transition={{duration: 1.6, ease: 'easeInOut'}}
        />
        {parts.map((p, i) => {
          const st = STATUS[p.status];
          const completed = p.modules.filter((m) => m.ready && done[m.path]).length;
          const card = (
            <>
              <div className={styles.stationTop}>
                <span className={styles.stationNum}>{p.num === 15 ? '📎' : `Part ${p.num}`}</span>
                <span className={`${styles.statusPill} ${styles[st.cls]}`}>{st.label}</span>
              </div>
              <div className={styles.stationTitle}>
                {p.emoji} {p.title}
              </div>
              <div className={styles.stationBlurb}>{p.blurb}</div>
              <div className={styles.stationMeta}>
                {p.modules.length} modules · {p.readyCount} written
                {completed > 0 ? ` · ${completed} done by you` : ''}
              </div>
              <div className={styles.miniBar}>
                <span style={{width: `${(p.readyCount / p.modules.length) * 100}%`}} />
              </div>
            </>
          );
          return (
            <motion.div
              key={p.slug}
              className={`${styles.station} ${i % 2 ? styles.stationRight : styles.stationLeft}`}
              style={{'--c1': p.color, '--c2': p.color2}}
              initial={{opacity: 0, x: i % 2 ? 40 : -40}}
              whileInView={{opacity: 1, x: 0}}
              viewport={{once: true, amount: 0.3}}
              transition={{duration: 0.5}}>
              <motion.span
                className={styles.node}
                whileInView={{scale: [0.4, 1.25, 1]}}
                viewport={{once: true}}
                transition={{duration: 0.6}}>
                {p.emoji}
              </motion.span>
              {p.readyCount > 0 && p.hasIndex ? (
                <Link to={p.path} className={styles.stationCard}>
                  {card}
                </Link>
              ) : (
                <div className={`${styles.stationCard} ${styles.locked}`}>{card}</div>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

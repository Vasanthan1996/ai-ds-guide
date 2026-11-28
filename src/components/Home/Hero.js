import React, {useEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import {motion, AnimatePresence} from 'framer-motion';
import styles from './styles.module.css';

const WORDS = [
  '🐍 Python',
  '🗄️ SQL Server',
  '📐 Statistics',
  '🤖 Machine Learning',
  '🧠 Deep Learning',
  '💬 NLP',
  '✨ Generative AI',
  '🔎 RAG',
  '🕹️ AI Agents',
  '🚀 MLOps',
];
const ORBS = ['🐍', '🗄️', '📊', '🤖', '🧠', '💬', '✨', '🔎', '🕹️', '🚀', '📐', '🧹'];

export default function Hero({stats}) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % WORDS.length), 1900);
    return () => clearInterval(t);
  }, []);
  return (
    <header className={styles.hero}>
      <div className={styles.mesh} aria-hidden="true" />
      {ORBS.map((e, k) => (
        <motion.span
          key={k}
          className={styles.orb}
          aria-hidden="true"
          style={{left: `${(k * 83) % 100}%`, top: `${(k * 37) % 90}%`}}
          animate={{y: [0, -18, 0], rotate: [0, 10, -10, 0]}}
          transition={{duration: 6 + (k % 5), repeat: Infinity, ease: 'easeInOut', delay: k * 0.3}}>
          {e}
        </motion.span>
      ))}
      <div className={styles.heroInner}>
        <motion.div
          className={styles.badge}
          initial={{opacity: 0, y: -10}}
          animate={{opacity: 1, y: 0}}>
          📚 Complete study guide · Beginner → Advanced · Real code & outputs
        </motion.div>
        <motion.h1
          className={styles.heroTitle}
          initial={{opacity: 0, y: 20}}
          animate={{opacity: 1, y: 0}}
          transition={{delay: 0.1}}>
          AI &amp; Data Science
          <br />
          <span className={styles.heroGrad}>Zero → Agentic AI</span>
        </motion.h1>
        <div className={styles.rotator}>
          Master{' '}
          <span className={styles.rotWrap}>
            <AnimatePresence mode="wait">
              <motion.span
                key={i}
                className={styles.rotWord}
                initial={{opacity: 0, y: 18, filter: 'blur(4px)'}}
                animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
                exit={{opacity: 0, y: -18, filter: 'blur(4px)'}}
                transition={{duration: 0.35}}>
                {WORDS[i]}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
        <motion.p
          className={styles.heroSub}
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          transition={{delay: 0.3}}>
          Colorful, structured notes with animated diagrams, interactive playgrounds, quizzes and
          code that was actually executed — every chart and output you see is real.
        </motion.p>
        <motion.div
          className={styles.ctas}
          initial={{opacity: 0, y: 10}}
          animate={{opacity: 1, y: 0}}
          transition={{delay: 0.4}}>
          <Link className={styles.ctaPrimary} to="/learn/orientation">
            🚀 Start Learning
          </Link>
          <Link className={styles.ctaGhost} to="/curriculum">
            🗺️ View Curriculum
          </Link>
          <Link className={styles.ctaGhost} to="/downloads">
            📥 PDFs
          </Link>
        </motion.div>
        <div className={styles.stats}>
          {stats.map((s, k) => (
            <motion.div
              key={s.label}
              className={styles.stat}
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{delay: 0.5 + k * 0.1}}>
              <span className={styles.statNum}>{s.value}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </header>
  );
}

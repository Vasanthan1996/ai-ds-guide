import React from 'react';
import {motion} from 'framer-motion';
import Heading from '@theme/Heading';
import {getPart, SOURCES, LEVELS} from '@site/src/data/curriculum';
import {renderInline} from '@site/src/components/inline';
import styles from './styles.module.css';

export default function ModuleHeader({frontMatter, title}) {
  const part = getPart(frontMatter.part) || {};
  const level = LEVELS[frontMatter.level] || LEVELS.Beginner;
  const sources = (frontMatter.sources || []).map((s) => SOURCES[s]).filter(Boolean);
  const goals = frontMatter.goals || [];
  return (
    <div className={styles.wrap}>
      <motion.header
        className={`${styles.banner} anim`}
        initial={{opacity: 0, y: 18}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.55, ease: 'easeOut'}}>
        <motion.span
          className={styles.bigEmoji}
          aria-hidden="true"
          animate={{rotate: [0, 8, -6, 0], y: [0, -6, 0]}}
          transition={{duration: 9, repeat: Infinity, ease: 'easeInOut'}}>
          {part.emoji}
        </motion.span>
        <div className={styles.kicker}>
          <span>
            {part.emoji} Part {part.num} · {part.title}
          </span>
          <span className={styles.moduleNum}>Module {frontMatter.module}</span>
        </div>
        <Heading as="h1" className={styles.title}>
          {title}
        </Heading>
        {frontMatter.description && (
          <p className={styles.description}>{frontMatter.description}</p>
        )}
        <div className={styles.chips}>
          <span className={styles.chip}>
            {level.emoji} {frontMatter.level || 'Beginner'}
          </span>
          {frontMatter.time && <span className={styles.chip}>⏱️ {frontMatter.time}</span>}
          {sources.map((s) => (
            <span key={s.label} className={styles.chip}>
              {s.emoji} {s.label}
            </span>
          ))}
        </div>
      </motion.header>
      {goals.length > 0 && (
        <motion.section
          className={`${styles.goals} anim`}
          initial={{opacity: 0, y: 14}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.5, delay: 0.15}}>
          <div className={styles.goalsTitle}>🎯 What you&apos;ll be able to do</div>
          <ul>
            {goals.map((g, i) => (
              <motion.li
                key={i}
                className="anim"
                initial={{opacity: 0, x: -10}}
                animate={{opacity: 1, x: 0}}
                transition={{delay: 0.25 + i * 0.07}}>
                {renderInline(g)}
              </motion.li>
            ))}
          </ul>
        </motion.section>
      )}
    </div>
  );
}

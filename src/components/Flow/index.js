import React, {useEffect, useRef, useState} from 'react';
import {motion, AnimatePresence, useInView} from 'framer-motion';
import {renderInline} from '@site/src/components/inline';
import styles from './styles.module.css';

/**
 * Animated step-by-step process diagram.
 * <Flow title="ML workflow" steps={[{icon:'📥', title:'Collect', text:'…', detail:'…'}]} loop />
 */
export default function Flow({title, steps = [], loop = false, interval = 2200, compact = false}) {
  const ref = useRef(null);
  const inView = useInView(ref, {amount: 0.35});
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!inView || !playing) return undefined;
    const t = setInterval(() => {
      setActive((a) => (a + 1) % steps.length);
    }, interval);
    return () => clearInterval(t);
  }, [inView, playing, interval, steps.length]);

  const go = (d) => {
    setPlaying(false);
    setActive((a) => (a + d + steps.length) % steps.length);
  };
  const current = steps[active] || {};

  return (
    <div ref={ref} className={`${styles.flow} ${compact ? styles.compact : ''}`}>
      <div className={styles.head}>
        <div className={styles.title}>{title ? renderInline(title) : '🔄 Process'}</div>
        <div className={`${styles.controls} no-print`}>
          <button type="button" onClick={() => go(-1)} aria-label="Previous step">
            ⏮
          </button>
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label="Play or pause">
            {playing ? '⏸' : '▶'}
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next step">
            ⏭
          </button>
        </div>
      </div>
      <div className={styles.track}>
        {steps.map((s, i) => {
          const isActive = i === active;
          const visited = i < active;
          return (
            <React.Fragment key={i}>
              <motion.button
                type="button"
                className={`${styles.step} ${isActive ? styles.active : ''} ${visited ? styles.visited : ''}`}
                onClick={() => {
                  setPlaying(false);
                  setActive(i);
                }}
                initial={{opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true}}
                animate={{scale: isActive ? 1.06 : 1}}
                transition={{type: 'spring', stiffness: 260, damping: 18, delay: i * 0.05}}>
                <span className={styles.num}>{i + 1}</span>
                <span className={styles.icon}>{s.icon}</span>
                <span className={styles.stepTitle}>{renderInline(s.title)}</span>
                {s.text && <span className={styles.text}>{renderInline(s.text)}</span>}
              </motion.button>
              {(i < steps.length - 1 || loop) && (
                <span className={`${styles.arrow} ${i === steps.length - 1 ? styles.loopArrow : ''}`} aria-hidden="true">
                  <span className={styles.arrowLine} />
                  {(active === i + 1 || (loop && i === steps.length - 1 && active === 0)) && (
                    <motion.span
                      className={styles.dot}
                      initial={{left: '0%', opacity: 0}}
                      animate={{left: '100%', opacity: [0, 1, 1, 0]}}
                      transition={{duration: 0.7, ease: 'easeInOut'}}
                    />
                  )}
                  <span className={styles.arrowHead}>{i === steps.length - 1 ? '↺' : '➜'}</span>
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>
      {steps.some((s) => s.detail) && (
        <>
          <div className={`${styles.detail} no-print`}>
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={{duration: 0.25}}>
                <strong>
                  {current.icon} Step {active + 1} · {renderInline(current.title)}
                </strong>
                <div>{renderInline(current.detail || current.text)}</div>
              </motion.div>
            </AnimatePresence>
          </div>
          <ol className={`${styles.printList} print-only`}>
            {steps.map((s, i) => (
              <li key={i}>
                <strong>
                  {s.icon} {s.title}:
                </strong>{' '}
                {renderInline(s.detail || s.text)}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

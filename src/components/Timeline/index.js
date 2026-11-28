import React from 'react';
import {motion} from 'framer-motion';
import {renderInline} from '@site/src/components/inline';
import styles from './styles.module.css';

/** <Timeline items={[{year:'1956', icon:'🎓', title:'…', text:'…'}]} /> */
export default function Timeline({items = []}) {
  return (
    <div className={styles.timeline}>
      {items.map((it, i) => (
        <motion.div
          key={i}
          className={`${styles.item} ${i % 2 ? styles.right : styles.left} anim`}
          initial={{opacity: 0, x: i % 2 ? 30 : -30}}
          whileInView={{opacity: 1, x: 0}}
          viewport={{once: true, amount: 0.3}}
          transition={{duration: 0.45}}>
          <span className={styles.dot}>{it.icon}</span>
          <div className={styles.card}>
            <span className={styles.year}>{it.year}</span>
            <div className={styles.title}>{renderInline(it.title)}</div>
            {it.text && <div className={styles.text}>{renderInline(it.text)}</div>}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

import React from 'react';
import {motion} from 'framer-motion';
import {renderInline} from '@site/src/components/inline';
import styles from './styles.module.css';

/**
 * Animated grid of concept cards.
 * <CardGrid cards={[{icon:'🐍', title:'Python', text:'…', tag:'Language', color:'#2563eb'}]} />
 */
export default function CardGrid({cards = [], min = 210}) {
  return (
    <div className={styles.grid} style={{gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))`}}>
      {cards.map((c, i) => (
        <motion.div
          key={i}
          className={`${styles.card} anim`}
          style={c.color ? {'--c': c.color} : undefined}
          initial={{opacity: 0, y: 18, scale: 0.97}}
          whileInView={{opacity: 1, y: 0, scale: 1}}
          viewport={{once: true, amount: 0.2}}
          whileHover={{y: -4}}
          transition={{duration: 0.4, delay: (i % 6) * 0.06}}>
          <div className={styles.top}>
            <span className={styles.icon}>{c.icon}</span>
            {c.tag && <span className={styles.tag}>{c.tag}</span>}
          </div>
          <div className={styles.title}>{renderInline(c.title)}</div>
          {c.text && <div className={styles.text}>{renderInline(c.text)}</div>}
          {c.items && (
            <ul className={styles.items}>
              {c.items.map((it, j) => (
                <li key={j}>{renderInline(it)}</li>
              ))}
            </ul>
          )}
        </motion.div>
      ))}
    </div>
  );
}

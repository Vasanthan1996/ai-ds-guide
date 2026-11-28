import React, {useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {motion, AnimatePresence} from 'framer-motion';
import styles from './styles.module.css';

/** Image with caption + click-to-zoom. Used for real generated charts. */
export default function Figure({src, caption, alt, width}) {
  const url = useBaseUrl(src);
  const [zoom, setZoom] = useState(false);
  return (
    <figure className={styles.figure}>
      <motion.img
        src={url}
        alt={alt || caption || 'figure'}
        loading="lazy"
        className={`${styles.img} anim`}
        style={width ? {maxWidth: width} : undefined}
        initial={{opacity: 0, scale: 0.98}}
        whileInView={{opacity: 1, scale: 1}}
        viewport={{once: true}}
        onClick={() => setZoom(true)}
      />
      {caption && <figcaption className={styles.caption}>📊 {caption}</figcaption>}
      <AnimatePresence>
        {zoom && (
          <motion.div
            className={`${styles.overlay} no-print`}
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={() => setZoom(false)}>
            <motion.img src={url} alt={alt || caption || 'figure'} initial={{scale: 0.9}} animate={{scale: 1}} />
          </motion.div>
        )}
      </AnimatePresence>
    </figure>
  );
}

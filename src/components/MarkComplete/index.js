import { courses, coursePath } from '../../studio/courses.mjs'
import React from 'react'
import Link from '@docusaurus/Link'
import { motion, AnimatePresence } from 'framer-motion'
import { useProgress, useCurriculum } from '@site/src/hooks/useCourse'
import pdfs from '@site/src/data/pdfs.json'
import styles from './styles.module.css'

export default function MarkComplete({ path, partNum }) {
  const { done, toggle } = useProgress()
  const curriculum = useCurriculum()
  const part = curriculum.find((p) => p.num === Number(partNum))
  const moduleNumber = part?.modules.find((m) => m.path === path)?.num
  const isDone = Boolean(done[path])
  const partDone = part ? part.modules.filter((m) => m.ready && done[m.path]).length : 0
  const pdf = part && pdfs[part.pdf]
  return (
    <section className={`${styles.box} no-print`}>
      <div className={styles.row}>
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          whileHover={{ scale: 1.03 }}
          className={`${styles.btn} ${isDone ? styles.done : ''}`}
          onClick={() => toggle(path)}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDone ? 'y' : 'n'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              {isDone ? '🎉 Completed — nice work!' : '✅ Mark this module complete'}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        {part && (
          <div className={styles.meta}>
            <div className={styles.metaLabel}>
              {part.emoji} Part {part.num} progress: {partDone}/{part.modules.length}
            </div>
            <div className={styles.bar}>
              <motion.div
                className={styles.fill}
                initial={false}
                animate={{ width: `${(partDone / part.modules.length) * 100}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </div>
          </div>
        )}
      </div>
      <div className={styles.links}>
        {courses
          .filter((c) => c.chapters.includes(moduleNumber))
          .map((c) => (
            <Link className={styles.link} key={c.id} to={coursePath(c)}>
              Back to {c.title} labs
            </Link>
          ))}
        {pdf && (
          <a className={styles.link} href={`/pdf/${part.pdf}`} download>
            📥 Download Part {part.num} PDF ({pdf.pages} pages)
          </a>
        )}
        <Link className={styles.link} to="/curriculum">
          🗺️ Full curriculum
        </Link>
      </div>
    </section>
  )
}

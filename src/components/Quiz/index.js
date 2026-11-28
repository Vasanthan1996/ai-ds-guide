import React, {useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import {renderInline} from '@site/src/components/inline';
import styles from './styles.module.css';

const LETTERS = 'ABCDEFGH';

function Question({item, index, picked, onPick}) {
  const answered = picked !== undefined;
  return (
    <div className={styles.q}>
      <div className={styles.qText}>
        <span className={styles.qNum}>Q{index + 1}</span>
        <span>{renderInline(item.q)}</span>
      </div>
      {item.code && (
        <pre className={styles.code}>
          <code>{item.code}</code>
        </pre>
      )}
      <div className={styles.options}>
        {item.options.map((opt, i) => {
          const isCorrect = i === item.answer;
          const isPicked = i === picked;
          let cls = styles.opt;
          if (answered && isCorrect) cls += ` ${styles.correct}`;
          else if (answered && isPicked) cls += ` ${styles.wrong}`;
          return (
            <motion.button
              key={i}
              type="button"
              className={cls}
              disabled={answered}
              whileHover={answered ? {} : {x: 4}}
              animate={answered && isPicked && !isCorrect ? {x: [0, -6, 6, -4, 4, 0]} : {}}
              transition={{duration: 0.35}}
              onClick={() => onPick(i)}>
              <span className={styles.letter}>{LETTERS[i]}</span>
              <span>{renderInline(String(opt))}</span>
              {answered && isCorrect && <span className={styles.mark}>✔</span>}
              {answered && isPicked && !isCorrect && <span className={styles.mark}>✘</span>}
            </motion.button>
          );
        })}
      </div>
      <AnimatePresence>
        {answered && (
          <motion.div
            className={`${styles.explain} ${picked === item.answer ? styles.explainOk : styles.explainBad}`}
            initial={{opacity: 0, height: 0}}
            animate={{opacity: 1, height: 'auto'}}
            exit={{opacity: 0, height: 0}}>
            <strong>{picked === item.answer ? '🎯 Correct! ' : '💭 Not quite. '}</strong>
            {renderInline(item.explain || '')}
          </motion.div>
        )}
      </AnimatePresence>
      <div className={`${styles.printAnswer} print-only`}>
        <strong>Answer: {LETTERS[item.answer]}</strong> — {renderInline(item.explain || '')}
      </div>
    </div>
  );
}

/**
 * Interactive self-check quiz.
 * <Quiz questions={[{q:'…', options:['a','b'], answer:1, explain:'…', code:'optional'}]} />
 */
export default function Quiz({title = '🧩 Self-Check Quiz', questions = []}) {
  const [picked, setPicked] = useState({});
  const answered = Object.keys(picked).length;
  const score = Object.entries(picked).filter(([i, p]) => questions[i].answer === p).length;
  const finished = answered === questions.length && questions.length > 0;
  return (
    <section className={styles.quiz}>
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        <span className={`${styles.score} no-print`}>
          {answered}/{questions.length} answered · ⭐ {score}
        </span>
      </div>
      {questions.map((item, i) => (
        <Question
          key={i}
          item={item}
          index={i}
          picked={picked[i]}
          onPick={(p) => setPicked((s) => ({...s, [i]: p}))}
        />
      ))}
      <AnimatePresence>
        {finished && (
          <motion.div
            className={`${styles.result} no-print`}
            initial={{opacity: 0, scale: 0.9}}
            animate={{opacity: 1, scale: 1}}>
            {score === questions.length
              ? '🏆 Perfect score! You have mastered this module.'
              : score >= questions.length * 0.6
                ? `👏 ${score}/${questions.length} — solid! Re-read the explanations for the ones you missed.`
                : `📚 ${score}/${questions.length} — revisit the sections above and try again.`}
            <button type="button" className={styles.reset} onClick={() => setPicked({})}>
              ↻ Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

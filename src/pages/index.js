import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import Hero from '@site/src/components/Home/Hero';
import Roadmap from '@site/src/components/Home/Roadmap';
import CurriculumList from '@site/src/components/Home/CurriculumList';
import Flow from '@site/src/components/Flow';
import CardGrid from '@site/src/components/CardGrid';
import {useCurriculum, useProgress} from '@site/src/hooks/useCourse';
import {TOTAL_MODULES} from '@site/src/data/curriculum';
import styles from '@site/src/components/Home/styles.module.css';

const LEGEND = [
  {emoji: '💡', name: 'Pro Tip', text: 'Shortcuts and habits used by working engineers.', c: '#16a34a'},
  {emoji: '⚠️', name: 'Common Mistake', text: 'Traps that beginners (and interviewers) love.', c: '#f59e0b'},
  {emoji: '🏭', name: 'Industry Use Case', text: 'Where the concept is used in real companies.', c: '#7c3aed'},
  {emoji: '🧠', name: 'Analogy', text: 'Everyday comparisons that make ideas click.', c: '#f97316'},
  {emoji: '🎤', name: 'Interview Question', text: 'Frequently asked questions with crisp answers.', c: '#db2777'},
  {emoji: '📓', name: 'From Your Class Notes', text: 'Your handwritten notes — clarified and corrected.', c: '#4f46e5'},
  {emoji: '🧪', name: 'Try It Yourself', text: 'Small exercises to practise right away.', c: '#06b6d4'},
  {emoji: '✅', name: 'Quick Recap', text: 'The whole module in a few bullet points.', c: '#14b8a6'},
];

export default function Home() {
  const parts = useCurriculum();
  const {done} = useProgress();
  const ready = parts.reduce((n, p) => n + p.readyCount, 0);
  const completed = Object.keys(done).length;
  return (
    <Layout
      title="AI & Data Science — Zero to Agentic AI"
      description="Colorful, interactive study notes: Python, SQL Server, statistics, ML, deep learning, NLP, GenAI, RAG, agents and MLOps.">
      <Hero
        stats={[
          {value: '15', label: 'Parts'},
          {value: String(TOTAL_MODULES), label: 'Modules planned'},
          {value: String(ready), label: 'Modules ready'},
          {value: '100%', label: 'Executed code & real outputs'},
        ]}
      />
      <main className={styles.pageWrap}>
        {completed > 0 && (
          <div className={styles.progressStrip}>
            <strong>🏁 Your progress</strong>
            <div className={styles.bigBar}>
              <span style={{width: `${Math.min(100, (completed / TOTAL_MODULES) * 100)}%`}} />
            </div>
            <span>
              {completed} / {TOTAL_MODULES} modules completed
            </span>
          </div>
        )}

        <Roadmap parts={parts} done={done} />

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className={styles.h2}>🧩 How every module works</h2>
            <p className={styles.lead}>The same predictable rhythm, so you always know where you are.</p>
          </div>
          <Flow
            title="📖 Module template"
            steps={[
              {icon: '🎯', title: 'Goals', text: 'What you will be able to do', detail: 'Every module opens with clear, checkable learning goals.'},
              {icon: '📖', title: 'Concepts', text: 'Step-by-step explanations', detail: 'Plain-language explanations that build from simple to advanced, with analogies.'},
              {icon: '🖼️', title: 'Visuals', text: 'Animated diagrams', detail: 'Animated flows, diagrams and interactive playgrounds you can click and explore.'},
              {icon: '💻', title: 'Code', text: 'Executed, real output', detail: 'Clean, commented Python. Every snippet marked with an OUTPUT panel was actually run to produce what you see.'},
              {icon: '🏭', title: 'Use cases', text: 'Industry examples', detail: 'Where companies actually use the idea — finance, retail, manufacturing, healthcare, SaaS.'},
              {icon: '💡', title: 'Tips & traps', text: 'Pro tips, mistakes', detail: 'Pro tips, common mistakes and interview questions in colorful callouts.'},
              {icon: '✅', title: 'Quiz', text: 'Self-check', detail: 'An interactive quiz with explanations, then a one-click "mark complete" to track progress.'},
            ]}
          />
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className={styles.h2}>🎨 Built for learning, not just reading</h2>
          </div>
          <CardGrid
            min={230}
            cards={[
              {icon: '🎬', title: 'Animated diagrams', text: 'Processes play step by step — pause, rewind, click any step.', color: '#6366f1'},
              {icon: '🕹️', title: 'Interactive playgrounds', text: 'Slice strings, broadcast arrays, run joins — see it happen.', color: '#ec4899'},
              {icon: '▶️', title: 'Real outputs & charts', text: 'Code is executed when the notes are built. No fake outputs.', color: '#10b981'},
              {icon: '🧩', title: 'Quizzes', text: 'Instant feedback with explanations after every module.', color: '#f59e0b'},
              {icon: '📈', title: 'Progress tracking', text: 'Mark modules complete; your progress is saved in your browser.', color: '#0ea5e9'},
              {icon: '📥', title: 'PDF downloads', text: 'Every part is available as a printable, colorful PDF.', color: '#a855f7'},
              {icon: '🔍', title: 'Full-text search', text: 'Find any concept, function or formula instantly.', color: '#14b8a6'},
              {icon: '🌙', title: 'Light & dark mode', text: 'Comfortable reading day or night, on any device.', color: '#64748b'},
            ]}
          />
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h2 className={styles.h2}>🖍️ Callout legend</h2>
            <p className={styles.lead}>Color tells you what kind of note you are reading.</p>
          </div>
          <div className={styles.legend}>
            {LEGEND.map((l) => (
              <div key={l.name} className={styles.legendItem} style={{'--lc': l.c}}>
                <span className={styles.legendEmoji}>{l.emoji}</span>
                <div>
                  <div className={styles.legendName}>{l.name}</div>
                  <div className={styles.legendText}>{l.text}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section} id="curriculum">
          <div className={styles.sectionHead}>
            <h2 className={styles.h2}>📚 Full curriculum</h2>
            <p className={styles.lead}>
              {ready} of {TOTAL_MODULES} modules written so far — new modules appear here automatically.
            </p>
          </div>
          <CurriculumList parts={parts} done={done} />
        </section>

        <div className={styles.finalCta}>
          <h2>Ready to begin? 🚀</h2>
          <p>Start with the orientation — it takes 20 minutes and sets up everything you need.</p>
          <Link className={styles.ctaPrimary} to="/learn/orientation">
            Start Part 0 →
          </Link>
        </div>
      </main>
    </Layout>
  );
}

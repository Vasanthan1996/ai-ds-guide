import React from 'react';
import Layout from '@theme/Layout';
import CurriculumList from '@site/src/components/Home/CurriculumList';
import {useCurriculum, useProgress} from '@site/src/hooks/useCourse';
import {TOTAL_MODULES, SOURCES} from '@site/src/data/curriculum';
import styles from '@site/src/components/Home/styles.module.css';

export default function CurriculumPage() {
  const parts = useCurriculum();
  const {done} = useProgress();
  const ready = parts.reduce((n, p) => n + p.readyCount, 0);
  return (
    <Layout title="Curriculum" description="Master table of contents for the AI & Data Science study guide.">
      <main className={styles.pageWrap}>
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h1 className={styles.h2}>🗺️ Master Table of Contents</h1>
            <p className={styles.lead}>
              15 parts · {TOTAL_MODULES} modules · {ready} ready to study. Built from class notes, two course
              syllabi and extended material.
            </p>
            <p>
              {Object.values(SOURCES).map((s) => (
                <span key={s.label} style={{marginRight: '1rem', fontWeight: 700}}>
                  {s.emoji} {s.label}
                </span>
              ))}
            </p>
          </div>
          <CurriculumList parts={parts} done={done} defaultOpen={-1} />
        </section>
      </main>
    </Layout>
  );
}

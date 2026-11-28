import React from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {PARTS} from '@site/src/data/curriculum';
import pdfs from '@site/src/data/pdfs.json';
import styles from '@site/src/components/Home/styles.module.css';

export default function Downloads() {
  const {siteConfig} = useDocusaurusContext();
  const completeUrl = siteConfig.customFields.completePdfUrl;
  const complete = pdfs['ai-ds-mastery-complete.pdf'];
  return (
    <Layout title="PDF downloads" description="Download every part of the study guide as a printable PDF.">
      <main className={styles.pageWrap}>
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <h1 className={styles.h2}>📥 PDF downloads</h1>
            <p className={styles.lead}>
              Printable, colorful PDFs of each part — the same content as the website, ready for offline study.
            </p>
          </div>
          {complete && (
            <div className={styles.finalCta} style={{margin: '0 0 2rem'}}>
              <h2>📚 The complete guide in one PDF</h2>
              <p>
                Every finished part, with bookmarks for each module · {complete.pages} pages · {complete.sizeMB} MB ·
                updated {complete.updated}
              </p>
              {completeUrl ? (
                <a className={styles.ctaPrimary} href={completeUrl}>
                  ⬇ Download complete guide
                </a>
              ) : (
                <p style={{opacity: 0.9}}>
                  The all-in-one file is too large to host here — download the parts below, or get it from the
                  project's GitHub Releases page.
                </p>
              )}
            </div>
          )}
          <div className={styles.downloads}>
            {PARTS.map((p) => {
              const pdf = pdfs[p.pdf];
              return (
                <div key={p.slug} className={styles.dlCard} style={{'--c1': p.color, '--c2': p.color2}}>
                  <span style={{fontSize: '2rem'}}>{p.emoji}</span>
                  <div className={styles.dlTitle}>
                    {p.num === 15 ? 'Appendices' : `Part ${p.num}`} · {p.title}
                  </div>
                  <div style={{fontSize: '0.85rem', color: 'var(--muted)'}}>{p.blurb}</div>
                  {pdf ? (
                    <a className={styles.dlBtn} href={`/pdf/${p.pdf}`} download>
                      ⬇ Download · {pdf.pages} pages · {pdf.sizeMB} MB
                    </a>
                  ) : (
                    <div className={styles.dlSoon}>🔨 PDF coming with this part</div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </Layout>
  );
}

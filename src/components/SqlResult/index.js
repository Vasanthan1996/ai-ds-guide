import React, {useState} from 'react';
import styles from './styles.module.css';

/**
 * SSMS-style result pane (Results / Messages tabs + status bar).
 * data = {sets: [{columns, rows, total}], messages: [string], database?}
 * Produced automatically by scripts/run_code.py for ```sql run``` blocks.
 */
export default function SqlResult({data, database = 'RetailDB'}) {
  const sets = data?.sets || [];
  const messages = data?.messages || [];
  const [tab, setTab] = useState(sets.length ? 'results' : 'messages');
  const totalRows = sets.reduce((n, s) => n + s.total, 0);
  return (
    <div className={styles.pane}>
      <div className={styles.tabs}>
        {sets.length > 0 && (
          <button type="button" className={tab === 'results' ? styles.active : ''} onClick={() => setTab('results')}>
            <span className={styles.gridIcon}>▦</span> Results
          </button>
        )}
        <button type="button" className={tab === 'messages' ? styles.active : ''} onClick={() => setTab('messages')}>
          💬 Messages
        </button>
        <span className={styles.verified} title="This result was produced by executing the query against the RetailDB sample data">
          ▶ executed
        </span>
      </div>
      <div className={`${styles.body} ${tab === 'results' ? '' : styles.screenHidden}`}>
        {sets.map((s, k) => (
          <div key={k} className={styles.gridWrap}>
            <table className={styles.grid}>
              <thead>
                <tr>
                  <th className={styles.rowNum} />
                  {s.columns.map((c, i) => (
                    <th key={i}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {s.rows.map((r, i) => (
                  <tr key={i}>
                    <td className={styles.rowNum}>{i + 1}</td>
                    {r.map((v, j) => (
                      <td key={j} className={v === 'NULL' ? styles.null : undefined}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {s.total > s.rows.length && (
              <div className={styles.more}>… {s.total - s.rows.length} more rows</div>
            )}
          </div>
        ))}
      </div>
      <div className={`${styles.messages} ${tab === 'messages' ? '' : styles.screenHidden} ${styles.printMessages}`}>
        {messages.map((m, i) => (
          <div key={i}>{m}</div>
        ))}
      </div>
      <div className={styles.status}>
        <span>✅ Query executed successfully.</span>
        <span className={styles.statusRight}>
          localhost (16.0) &nbsp;|&nbsp; {database} &nbsp;|&nbsp; {totalRows} row{totalRows === 1 ? '' : 's'}
        </span>
      </div>
    </div>
  );
}

import React, {useState} from 'react';
import {motion} from 'framer-motion';
import styles from './styles.module.css';

const KEYWORDS = /\b(SELECT|FROM|WHERE|ORDER|BY|GROUP|HAVING|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AS|AND|OR|NOT|NULL|IS|IN|TOP|DESC|ASC|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|USE|GO|DISTINCT|COUNT|SUM|AVG|MIN|MAX|CASE|WHEN|THEN|ELSE|END)\b/g;

function highlight(line) {
  const parts = [];
  let last = 0;
  const re = /('[^']*'|--.*$|\b\d+(?:\.\d+)?\b|\b[A-Z_]+\b)/g;
  let m;
  while ((m = re.exec(line))) {
    if (m.index > last) parts.push(line.slice(last, m.index));
    const tok = m[0];
    let cls = null;
    if (tok.startsWith("'")) cls = styles.str;
    else if (tok.startsWith('--')) cls = styles.cmt;
    else if (/^\d/.test(tok)) cls = styles.num;
    else if (tok.match(KEYWORDS)) cls = styles.kw;
    parts.push(cls ? <span key={m.index} className={cls}>{tok}</span> : tok);
    last = m.index + tok.length;
  }
  if (last < line.length) parts.push(line.slice(last));
  return parts;
}

const CALLOUTS = [
  {n: 1, title: 'Object Explorer', text: 'Browse servers, databases, tables, views and stored procedures. Right-click a table → "Select Top 1000 Rows".'},
  {n: 2, title: 'Available databases', text: 'The database the query runs against. Always check it — or write USE RetailDB; at the top.'},
  {n: 3, title: 'Execute (F5)', text: 'Runs the whole script — or only the highlighted part if you select text first.'},
  {n: 4, title: 'Query editor', text: 'Write T-SQL here. Ctrl+N opens a new query window; IntelliSense suggests table and column names.'},
  {n: 5, title: 'Results grid', text: 'Rows returned by SELECT. Right-click → "Save Results As…" exports to CSV.'},
  {n: 6, title: 'Status bar', text: 'Success/failure, server, login, database, elapsed time and row count.'},
];

/** A recreated (not screenshotted) SSMS window with numbered, clickable callouts. */
export default function SSMSWindow({sql, columns = [], rows = []}) {
  const [active, setActive] = useState(1);
  const Badge = ({n}) => (
    <motion.button
      type="button"
      className={`${styles.badge} ${active === n ? styles.badgeOn : ''}`}
      onClick={() => setActive(n)}
      animate={active === n ? {scale: [1, 1.25, 1]} : {scale: 1}}
      transition={{duration: 0.5}}>
      {n}
    </motion.button>
  );
  const info = CALLOUTS.find((c) => c.n === active);
  return (
    <div className={styles.wrap}>
      <div className={styles.window}>
        <div className={styles.titlebar}>
          <span className={styles.appIcon}>▣</span> SQLQuery1.sql - localhost.RetailDB (sa (57)) - Microsoft SQL Server Management Studio
        </div>
        <div className={styles.menubar}>
          {['File', 'Edit', 'View', 'Query', 'Project', 'Tools', 'Window', 'Help'].map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
        <div className={styles.toolbar}>
          <span className={styles.tool}>📄 New Query</span>
          <span className={styles.dbBox}>
            🛢 RetailDB ▾ <Badge n={2} />
          </span>
          <span className={styles.exec}>
            ▶ Execute <Badge n={3} />
          </span>
          <span className={styles.tool}>■</span>
          <span className={styles.tool}>✓ Parse</span>
        </div>
        <div className={styles.main}>
          <div className={styles.explorer}>
            <div className={styles.paneTitle}>
              Object Explorer <Badge n={1} />
            </div>
            <ul className={styles.tree}>
              <li>🖥️ localhost (SQL Server 16.0 - sa)</li>
              <li className={styles.l1}>📁 Databases</li>
              <li className={styles.l2}>📁 System Databases</li>
              <li className={styles.l2}>🛢️ <b>RetailDB</b></li>
              <li className={styles.l3}>📁 Database Diagrams</li>
              <li className={styles.l3}>📂 Tables</li>
              {['Customers', 'Departments', 'Employees', 'OrderItems', 'Orders', 'Products'].map((t) => (
                <li key={t} className={styles.l4}>▦ dbo.{t}</li>
              ))}
              <li className={styles.l3}>📁 Views</li>
              <li className={styles.l3}>📁 Programmability</li>
              <li className={styles.l3}>📁 Security</li>
              <li className={styles.l1}>📁 Security</li>
              <li className={styles.l1}>📁 SQL Server Agent</li>
            </ul>
          </div>
          <div className={styles.editorCol}>
            <div className={styles.docTab}>
              SQLQuery1.sql - lo...RetailDB (sa (57)) ✕ <Badge n={4} />
            </div>
            <pre className={styles.editor}>
              {sql.split('\n').map((ln, i) => (
                <div key={i}>
                  <span className={styles.ln}>{i + 1}</span>
                  {highlight(ln)}
                </div>
              ))}
            </pre>
            <div className={styles.resultsTabs}>
              <span className={styles.rtActive}>▦ Results</span>
              <span>💬 Messages</span>
              <Badge n={5} />
            </div>
            <div className={styles.results}>
              <table>
                <thead>
                  <tr>
                    <th />
                    {columns.map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i}>
                      <td className={styles.rn}>{i + 1}</td>
                      {r.map((v, j) => (
                        <td key={j} className={v === 'NULL' ? styles.null : undefined}>
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.statusbar}>
              <span>✅ Query executed successfully.</span>
              <span>
                localhost (16.0 RTM) | sa (57) | RetailDB | 00:00:00 | {rows.length} rows <Badge n={6} />
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className={`${styles.info} no-print`}>
        <b>
          {info.n}. {info.title}
        </b>{' '}
        — {info.text}
      </div>
      <ol className={`${styles.printList} print-only`}>
        {CALLOUTS.map((c) => (
          <li key={c.n}>
            <b>{c.title}</b> — {c.text}
          </li>
        ))}
      </ol>
      <div className={styles.caption}>
        🖼️ Recreated SSMS layout (illustration) — click the numbered badges. Your SSMS version may differ slightly in colours and icons.
      </div>
    </div>
  );
}

import React, {useMemo, useState} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import styles from './styles.module.css';
import own from './join.module.css';

const LEFT = [
  {id: 1, name: 'Asha'},
  {id: 2, name: 'Ravi'},
  {id: 3, name: 'Meena'},
  {id: 4, name: 'John'},
];
const RIGHT = [
  {order_id: 101, cust_id: 1, amount: 250},
  {order_id: 102, cust_id: 1, amount: 90},
  {order_id: 103, cust_id: 3, amount: 400},
  {order_id: 104, cust_id: 5, amount: 120},
];

const KINDS = {
  inner: {pandas: 'inner', sql: 'INNER JOIN', text: 'Only rows whose key exists in BOTH tables.'},
  left: {pandas: 'left', sql: 'LEFT JOIN', text: 'All rows from the LEFT table + matches from the right (missing → null).'},
  right: {pandas: 'right', sql: 'RIGHT JOIN', text: 'All rows from the RIGHT table + matches from the left (missing → null).'},
  outer: {pandas: 'outer', sql: 'FULL OUTER JOIN', text: 'Everything from both tables; gaps on either side become null.'},
};

function join(kind) {
  const rows = [];
  const usedRight = new Set();
  if (kind === 'right') {
    RIGHT.forEach((r) => {
      const ls = LEFT.filter((l) => l.id === r.cust_id);
      if (ls.length) ls.forEach((l) => rows.push({l, r, tag: 'both'}));
      else rows.push({l: null, r, tag: 'right'});
    });
    return rows;
  }
  LEFT.forEach((l) => {
    const rs = RIGHT.filter((r) => r.cust_id === l.id);
    if (rs.length) rs.forEach((r) => { usedRight.add(r.order_id); rows.push({l, r, tag: 'both'}); });
    else if (kind === 'left' || kind === 'outer') rows.push({l, r: null, tag: 'left'});
  });
  if (kind === 'outer') RIGHT.filter((r) => !usedRight.has(r.order_id)).forEach((r) => rows.push({l: null, r, tag: 'right'}));
  return rows;
}

/** Interactive join explorer shared by the pandas and SQL modules. */
export default function JoinVisualizer({flavor = 'pandas'}) {
  const [kind, setKind] = useState('inner');
  const rows = useMemo(() => join(kind), [kind]);
  const NULL = flavor === 'sql' ? 'NULL' : 'NaN';
  const matchedLeft = new Set(RIGHT.map((r) => r.cust_id));
  const matchedRight = new Set(LEFT.map((l) => l.id));
  const code =
    flavor === 'sql'
      ? `SELECT c.id, c.name, o.order_id, o.amount\nFROM customers AS c\n${KINDS[kind].sql} orders AS o\n    ON c.id = o.cust_id;`
      : `pd.merge(customers, orders,\n         left_on="id", right_on="cust_id",\n         how="${KINDS[kind].pandas}")`;
  return (
    <div className={styles.box}>
      <div className={styles.boxTitle}>🔗 Join explorer — customers ⋈ orders (key: id = cust_id)</div>
      <div className={`${styles.presets} no-print`}>
        {Object.keys(KINDS).map((k) => (
          <button type="button" key={k} className={`${styles.btn} ${kind === k ? styles.btnActive : ''}`} onClick={() => setKind(k)}>
            {flavor === 'sql' ? KINDS[k].sql : `how="${k}"`}
          </button>
        ))}
      </div>
      <div className={own.tables}>
        <div>
          <div className={styles.label}>customers (left)</div>
          <table className={own.t}>
            <thead><tr><th>id</th><th>name</th></tr></thead>
            <tbody>
              {LEFT.map((l) => (
                <tr key={l.id} className={matchedLeft.has(l.id) ? own.both : own.leftOnly}>
                  <td>{l.id}</td><td>{l.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <div className={styles.label}>orders (right)</div>
          <table className={own.t}>
            <thead><tr><th>order_id</th><th>cust_id</th><th>amount</th></tr></thead>
            <tbody>
              {RIGHT.map((r) => (
                <tr key={r.order_id} className={matchedRight.has(r.cust_id) ? own.both : own.rightOnly}>
                  <td>{r.order_id}</td><td>{r.cust_id}</td><td>{r.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <pre className={own.code}>{code}</pre>
      <div className={styles.label}>result — {rows.length} rows · {KINDS[kind].text}</div>
      <table className={`${own.t} ${own.result}`}>
        <thead><tr><th>id</th><th>name</th><th>order_id</th><th>{flavor === 'sql' ? 'amount' : 'amount'}</th></tr></thead>
        <tbody>
          <AnimatePresence initial={false}>
            {rows.map((row, i) => (
              <motion.tr
                key={`${kind}-${i}`}
                className={row.tag === 'both' ? own.both : row.tag === 'left' ? own.leftOnly : own.rightOnly}
                initial={{opacity: 0, x: -20}}
                animate={{opacity: 1, x: 0}}
                transition={{delay: i * 0.08}}>
                <td className={row.l ? '' : own.null}>{row.l ? row.l.id : NULL}</td>
                <td className={row.l ? '' : own.null}>{row.l ? row.l.name : NULL}</td>
                <td className={row.r ? '' : own.null}>{row.r ? row.r.order_id : NULL}</td>
                <td className={row.r ? '' : own.null}>{row.r ? row.r.amount : NULL}</td>
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
      <div className={styles.hint}>
        <span className={own.legendBoth}>■ matched</span> <span className={own.legendLeft}>■ only in left</span>{' '}
        <span className={own.legendRight}>■ only in right</span>
      </div>
    </div>
  );
}

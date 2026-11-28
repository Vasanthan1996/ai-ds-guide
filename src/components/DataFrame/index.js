import React from 'react';
import styles from './styles.module.css';

/**
 * Renders a pandas DataFrame captured by scripts/run_code.py — like a Jupyter output cell.
 * data = {columns:[], index:[], indexName:'', rows:[[]], shape:[r,c], truncated:bool, kind:'DataFrame'|'Series'}
 */
export default function DataFrame({data}) {
  if (!data) return null;
  const {columns, index, rows, indexName, shape, truncated, kind} = data;
  return (
    <div className={styles.wrap}>
      <div className={styles.label}>
        <span>📊 {kind || 'DataFrame'}</span>
        <span>
          {shape ? `${shape[0]} rows × ${shape[1]} columns` : ''}
          {truncated ? ' · showing first rows' : ''}
        </span>
      </div>
      <div className={styles.scroller}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.idx}>{indexName || ''}</th>
              {columns.map((c, i) => (
                <th key={i}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <th className={styles.idx}>{index[i]}</th>
                {r.map((v, j) => (
                  <td key={j} className={v === 'NaN' || v === 'None' || v === '<NA>' || v === 'NaT' ? styles.na : undefined}>
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

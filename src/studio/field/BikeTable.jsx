import React, { useState } from 'react'
import { useStudy } from '../Shell'
import './workshop.css'

export function BikeTable() {
  const { t } = useStudy()
  const [rows, load] = useState([]),
    [month, setMonth] = useState('2011-01'),
    [day, pick] = useState(''),
    [error, fail] = useState('')
  const visible = rows.filter((row) => row[1].startsWith(month) && (!day || row[2] === day))
  async function open(e) {
    if (!e.currentTarget.open || rows.length) return
    fail('')
    try {
      const r = await fetch('/studio/bike-days.csv')
      if (!r.ok) throw Error()
      const data = (await r.text())
        .trim()
        .split(/\r?\n/)
        .slice(1)
        .map((row) => row.split(','))
      if (data.length !== 731) throw Error()
      load(data)
    } catch {
      fail('Could not load the data. Reconnect, then close and reopen this table.')
    }
  }
  const n = visible.reduce((a, row) => a + Number(row[5]), 0)
  const high = Math.max(...visible.map((row) => Number(row[5])), 1)
  return (
    <details className="av-bike" onToggle={open}>
      <summary>
        {t('Explore the rental data', 'வாடகைத் தரவைப் பாருங்கள்')} · 731 {t('days', 'நாட்கள்')}
      </summary>
      <p>
        {t(
          'One row per day. Workday 0 means weekend or holiday. Casual and member rentals add up to rides. These preview filters leave your query unchanged.',
          'ஒவ்வொரு வரியும் ஒரு நாள். பூஜ்ஜியம் என்றால் வார இறுதி அல்லது விடுமுறை. இங்கே தேர்ந்தெடுப்பது உங்கள் வினாவை மாற்றாது.',
        )}
      </p>
      {error ? (
        <p role="alert">{error}</p>
      ) : rows.length ? (
        <>
          <div className="av-row">
            <select aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)}>
              {[...new Set(rows.map((r) => r[1].slice(0, 7)))].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <select aria-label="Day type" value={day} onChange={(e) => pick(e.target.value)}>
              <option value="">All days</option>
              <option value="1">Workdays</option>
              <option value="0">Days off</option>
            </select>
            <b role="status">
              {visible.length} days · {n.toLocaleString('en-US')} rides
            </b>
          </div>
          <div className="av-data-scroll" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  {['id', 'ride_date', 'workday', 'casual', 'members', 'rides'].map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r[0]}>
                    {r.map((cell, i) => (
                      <td
                        key={i}
                        style={
                          i === 5
                            ? {
                                background:
                                  'linear-gradient(to right,var(--glow) ' +
                                  (100 * Number(cell)) / high +
                                  '%,transparent 0)',
                              }
                            : {}
                        }
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p>Loading…</p>
      )}
      <p>
        <b>rentals</b> ·{' '}
        <a href="/studio/bike-days.csv" download>
          CSV ↓
        </a>{' '}
        · Daily extract from <a href="https://doi.org/10.24432/C5W894">UCI Bike Sharing ↗</a> by Hadi
        Fanaee-T, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Selected fields
        renamed.
      </p>
      <p>
        <b>targets(workday, goal)</b> · (0, 1000), (1, 1400)
        <br />
        <b>reviews(id)</b> · 1, 3, 6<br />
        These two lookups are fictional practice data.
      </p>
    </details>
  )
}

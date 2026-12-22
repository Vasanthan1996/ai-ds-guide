import React, { useState } from 'react'
import { useStudy } from './Shell'
export function Cup({ x, y, scale = 1 }) {
  return (
    <g transform={'translate(' + ' ' + x + ' ' + y + ') scale(' + scale + ')'}>
      <ellipse rx="42" ry="12" cy="31" fill="#595082" opacity=".13" />
      <ellipse rx="41" ry="12" cy="27" fill="#b5a1de" />
      <ellipse rx="41" ry="12" cy="24" fill="#fff" />
      <ellipse rx="29" ry="8" cy="24" fill="#e9e5fc" />
      <path d="M-24-23 L-17 22 Q0 32 17 22L24-23Z" fill="#fff9e3" stroke="#d2c4ad" strokeWidth="2" />
      <path d="M-22-17 L-15 20 Q0 28 15 20L22-17Z" fill="#c56a1c" />
      <path d="M-19-15 L-13 19 2 22 2-15Z" fill="#ed962d" />
      <path d="m-14-14 4 30 5 2-3-33Z" fill="#ffe29a" opacity=".75" />
      <ellipse rx="24" ry="7" cy="-23" fill="white" stroke="#d2c4ad" />
      <ellipse rx="21" ry="5" cy="-21" fill="#995119" />
      <ellipse rx="17" ry="3" cy="-20" fill="#d9862e" />
      {[-9, 6].map((a) => (
        <path
          key={a}
          className="av-steam"
          d={'M' + a + ' -35q-9-8 0-16t0-17'}
          fill="none"
          stroke="#9e90bf"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
    </g>
  )
}
const colors = [
  ['#58ece1', '#14b8ab', '#008b83'],
  ['#ae9aff', '#8363ff', '#5339d4'],
  ['#ffdd77', '#ffb631', '#e99415'],
  ['#87c0ff', '#5394ff', '#3664de'],
]
export function Tea() {
  const { t } = useStudy()
  const days = t(['Mon', 'Tue', 'Wed', 'Thu'], ['திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்'])
  const [picked, set] = useState(-1)
  const values = [3, 5, 2, 4]
  return (
    <section className="av-tea" aria-label="Tea sales challenge">
      <svg
        role="img"
        aria-label={days.map((day, i) => day + ' ' + 10 * values[i]).join(', ')}
        viewBox="0 0 600 355"
      >
        <defs>
          <linearGradient id="floor" x2="0" y2="1">
            <stop stopColor="white" />
            <stop offset="1" stopColor="#f5f2ff" />
          </linearGradient>
          {colors.map(([top, mid, dark], i) => (
            <linearGradient key={i} id={'tea' + i}>
              <stop stopColor={mid} />
              <stop offset=".22" stopColor={top} />
              <stop offset=".62" stopColor={mid} />
              <stop offset="1" stopColor={dark} />
            </linearGradient>
          ))}
          <pattern id="diamonds" width="70" height="34" patternUnits="userSpaceOnUse">
            <path d="m0 17 35-17 35 17-35 17Z" stroke="#d8d2f4" strokeWidth="1" fill="none" />
          </pattern>
        </defs>
        <g style={{ filter: 'drop-shadow(0 14px 12px #39249321)' }}>
          <path
            d="M60 254 258 187Q281 180 310 187L553 237Q586 255 557 269L362 330Q332 339 304 331L60 283Q29 269 60 254"
            fill="#c5bae9"
          />
          <path
            id="plate"
            d="M60 240 258 175Q281 168 310 175L553 225Q586 241 557 255L362 316Q332 325 304 317L60 269Q29 255 60 240"
            fill="url(#floor)"
            stroke="#fff"
            strokeWidth="3"
          />
          <use href="#plate" fill="url(#diamonds)" style={{ opacity: 0.35 }} />
        </g>
        {values.map((n, i) => {
          const x = 146 + 103 * i,
            y = 249 - n * 32
          return (
            <g key={i}>
              <ellipse cx={x + 4} cy="252" rx="44" ry="12" fill={colors[i][2]} opacity=".17" />
              {Array.from({ length: n }, (_, j) => (
                <g className="av-disc" key={j} style={{ animationDelay: j * 70 + i * 55 + 'ms' }}>
                  <g transform={'translate(' + x + ' ' + (249 - j * 32) + ')'}>
                    <path d="M-39 -31v29a39 11 0 0 0 78 0v-29Z" fill={'url(#tea' + i + ')'} />
                    <ellipse
                      cy="-31"
                      rx="39"
                      ry="11"
                      fill={colors[i][0]}
                      stroke="#fff"
                      strokeOpacity=".53"
                      strokeWidth="1.4"
                    />
                  </g>
                </g>
              ))}
              <g textAnchor="middle" fill="#242041">
                <text x={x} y={y - 23} fontWeight="800" fontSize="27">
                  {n * 10}
                </text>
                <rect x={x - 44} y="266" rx="11" width="88" height="30" fill="#fff" opacity=".88" />
                <text x={x} y="287" fontSize={t(18, 14)} fontWeight="700">
                  {days[i]}
                </text>
              </g>
            </g>
          )
        })}
        <Cup x={68} y={209} scale={0.89} />
        <g stroke="#6655aa" strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M398 57q-7 39-60 49m8-10-10 11 14 4" />
        </g>
        <text
          x="338"
          y="41"
          fontSize={t(26, 16)}
          fontFamily={t('Caveat', 'Tamil')}
          fontWeight="600"
          fill="#564792"
          transform="rotate(-4 338 41)"
        >
          {t('10 cups per layer', 'ஒரு அடுக்கு 10 கப்')}
        </text>
        {[
          [97, 84, 1, '#ffb521'],
          [539, 143, 0.7, '#795af1'],
          [525, 100, 0.4, '#f7ae23'],
          [174, 49, 0.4, '#9775fb'],
        ].map(([x, y, s, c]) => (
          <path
            key={x}
            d="M0-15Q1-1 13 0 1 1 0 15-1 1-13 0-1-1 0-15"
            fill={c}
            transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}
          />
        ))}
      </svg>
      <div className="av-answer">
        <strong>{t('Which day sold the most tea?', 'எந்த நாளில் அதிக டீ விற்றது?')}</strong>
        <div className="av-row">
          {days.map((d, i) => (
            <button
              key={d}
              aria-pressed={picked === i}
              className={picked !== i ? '' : i === 1 ? 'correct' : 'retry'}
              onClick={() => set(i)}
            >
              {d}
            </button>
          ))}
        </div>
        <div role="status">
          {picked === -1
            ? ''
            : picked === 1
              ? t(
                  'Yes! 5 × 10 = 50 cups, ten more than Thursday.',
                  'சரி! 5 × 10 = 50 கப். வியாழனை விட 10 அதிகம்.',
                )
              : t(
                  'That’s ' + values[picked] * 10 + ' cups. Compare it with the tallest stack.',
                  'அடுக்குகளின் உயரத்தை ஒப்பிடுங்கள்.',
                )}
        </div>
      </div>
    </section>
  )
}

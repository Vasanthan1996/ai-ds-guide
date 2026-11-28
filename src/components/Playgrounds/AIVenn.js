import React, {useState} from 'react';
import {motion} from 'framer-motion';
import styles from './styles.module.css';

const RINGS = [
  {key: 'ai', label: 'Artificial Intelligence', cx: 300, cy: 205, r: 190, color: '#6366f1',
    text: 'Any technique that makes machines act intelligently — including hand-written rules, search and planning (e.g. a chess engine, a rule-based fraud filter).'},
  {key: 'ml', label: 'Machine Learning', cx: 300, cy: 238, r: 150, color: '#16a34a',
    text: 'Systems that LEARN patterns from data instead of being explicitly programmed (e.g. a churn-prediction model trained on past customers).'},
  {key: 'dl', label: 'Deep Learning', cx: 300, cy: 268, r: 112, color: '#ea580c',
    text: 'ML with multi-layer neural networks — excels at images, audio and text (e.g. defect detection on a production line from camera images).'},
  {key: 'gen', label: 'Generative AI', cx: 300, cy: 300, r: 72, color: '#a855f7',
    text: 'Deep models that GENERATE new content — text, code, images, audio (e.g. an LLM drafting an email, a diffusion model creating product photos).'},
];

/** Animated nested-circle diagram: AI ⊃ ML ⊃ DL ⊃ GenAI, with Agentic AI orbiting GenAI. */
export default function AIVenn() {
  const [sel, setSel] = useState('agent');
  const agentText =
    'Agentic AI wraps an LLM in a loop with TOOLS (APIs, code, search), MEMORY and PLANNING so it can pursue a goal over many steps — e.g. an agent that reads a support ticket, checks the order database, issues a refund and emails the customer.';
  const active = RINGS.find((r) => r.key === sel);
  return (
    <div className={styles.box}>
      <div className={styles.boxTitle}>🎯 Where everything fits — tap a circle</div>
      <svg viewBox="0 0 600 420" style={{width: '100%', maxWidth: 620, display: 'block', margin: '0 auto'}} role="img" aria-label="AI contains ML contains Deep Learning contains Generative AI; Agentic AI builds on Generative AI">
        {RINGS.map((ring, i) => (
          <motion.g key={ring.key} style={{cursor: 'pointer'}} onClick={() => setSel(ring.key)}
            initial={{opacity: 0, scale: 0.6}} whileInView={{opacity: 1, scale: 1}} viewport={{once: true}}
            transition={{delay: i * 0.25, type: 'spring', stiffness: 120}}>
            <circle cx={ring.cx} cy={ring.cy} r={ring.r} fill={ring.color} fillOpacity={sel === ring.key ? 0.28 : 0.13}
              stroke={ring.color} strokeWidth={sel === ring.key ? 4 : 2} />
            <text x={ring.cx} y={ring.cy - ring.r + (ring.key === 'gen' ? 50 : 26)} textAnchor="middle" fontWeight="800"
              fontSize={ring.key === 'gen' ? 15 : 17} fill={ring.color}>
              {ring.label}
            </text>
          </motion.g>
        ))}
        {/* Agentic AI orbit */}
        <g style={{cursor: 'pointer'}} onClick={() => setSel('agent')}>
          <circle cx={300} cy={300} r={92} fill="none" stroke="#f59e0b" strokeWidth={sel === 'agent' ? 3.5 : 2} strokeDasharray="7 6" />
          <motion.g animate={{rotate: 360}} transition={{duration: 18, repeat: Infinity, ease: 'linear'}}>
            {/* invisible circle keeps the group's bounding box centred on (300,300) */}
            <circle cx={300} cy={300} r={104} fill="none" stroke="none" />
            {['🔧', '🧠', '🗺️'].map((e, i) => {
              const a = (i / 3) * Math.PI * 2;
              return (
                <text key={e} x={300 + 92 * Math.cos(a)} y={300 + 92 * Math.sin(a) + 7} textAnchor="middle" fontSize="20">
                  {e}
                </text>
              );
            })}
          </motion.g>
          <text x={300} y={322} textAnchor="middle" fontWeight="900" fontSize="13" fill="#b45309">
            🤖 Agentic AI
          </text>
        </g>
      </svg>
      <div className={styles.stepText}>
        <strong style={{color: active ? active.color : '#d97706'}}>{active ? active.label : '🤖 Agentic AI'}:</strong>{' '}
        {active ? active.text : agentText}
      </div>
      <div className={`${styles.presets} no-print`} style={{marginTop: '0.6rem'}}>
        {RINGS.map((r) => (
          <button key={r.key} type="button" className={`${styles.btn} ${sel === r.key ? styles.btnActive : ''}`} onClick={() => setSel(r.key)}>
            {r.label}
          </button>
        ))}
        <button type="button" className={`${styles.btn} ${sel === 'agent' ? styles.btnActive : ''}`} onClick={() => setSel('agent')}>
          Agentic AI
        </button>
      </div>
    </div>
  );
}

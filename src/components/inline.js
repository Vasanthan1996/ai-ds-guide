import React from 'react';

/**
 * Tiny inline formatter for strings passed as props (quiz questions, goals, cards):
 *   `code`  → <code>   **bold** → <strong>
 */
export function renderInline(text) {
  if (typeof text !== 'string') return text;
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('`') && p.endsWith('`') && p.length > 1) {
      return <code key={i}>{p.slice(1, -1)}</code>;
    }
    if (p.startsWith('**') && p.endsWith('**') && p.length > 3) {
      return <strong key={i}>{p.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={i}>{p}</React.Fragment>;
  });
}

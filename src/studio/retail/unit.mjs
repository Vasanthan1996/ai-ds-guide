import { assessment } from './tamil.mjs'

export function makeRetail(unit) {
  const { id, rows, story, predict, result, task, quiz } = unit
  const group = unit.group || 'Excel'
  return {
    ...unit,
    assessmentTa: assessment[id],
    course: '06',
    group,
    retail: true,
    slug: 'retail-' + id,
    question: unit.title,
    explain: story[1],
    tamil: story[2],
    expected: result[0],
    source: rows.map((r) => r[0]).join('\n'),
    steps: rows.map((r) => r[1]),
    spoken: rows.map((r) => r[2]),
    task: task[0],
    taskTa: task[1],
    quiz: quiz[0],
    choices: quiz[1],
    answer: quiz[2],
    reason: quiz[3],
    mins: unit.mins || 15,
    sequence: [
      ['story', group, story[1], story[2], story[0]],
      ...rows.map(([visual, en, ta], n) => ['line', 'Step ' + (n + 1), en, ta, visual, n]),
      ['predict', 'Pause & predict', predict[1], predict[2], predict[0]],
      ['output', 'Check the result', result[1], result[2], result[0]],
      ['try', 'Your turn', task[0], task[1], task[0]],
    ],
  }
}

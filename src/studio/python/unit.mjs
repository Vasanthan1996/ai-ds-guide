// Each row pairs executable code with its English and Tamil narration and board annotation.
export function unit(course, group) {
  return (slug, title, question, explain, tamil, visual, rows, output, challenge, trap, check) => {
    const source = rows.map((row) => row[0]).join('\n')
    const [expected, resultEn, resultTa] = output
    const [task, taskTa, from, to, target] = challenge
    const [quiz, choices, answer, reason] = check
    if (
      !source.includes(from) ||
      source.split(from).length !== 2 ||
      !choices[answer] ||
      rows.some((r) => r.length !== 4)
    )
      throw Error('Check lesson ' + slug)
    return {
      course,
      group,
      slug,
      title,
      question,
      explain,
      tamil,
      source,
      steps: rows.map((r) => r[1]),
      spoken: rows.map((r) => r[2]),
      boards: rows.map((r) => r[3]),
      expected: String(expected),
      task,
      from,
      to,
      target: String(target),
      trap,
      quiz,
      choices,
      answer,
      reason,
      solution: source.replace(from, to),
      video: '',
      sql: false,
      mins: 6 + rows.length * 2,
      film: { visual, resultEn, resultTa, taskTa },
    }
  }
}

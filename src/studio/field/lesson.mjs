import { unit } from '../python/unit.mjs'
export const fieldLesson =
  (course, group) =>
  (slug, title, question, explain, ta, visual, rows, output, challenge, trap, quiz, discussion) => {
    const lesson = unit(course, group)(
      slug,
      title,
      question,
      explain,
      ta,
      visual,
      rows,
      output,
      challenge,
      trap,
      quiz,
    )
    return { ...lesson, sql: course === '07', field: true, discussion }
  }
export const sql = (topic, ...parts) => fieldLesson('07', topic)(...parts)

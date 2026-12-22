import { PARTS, pathFor } from '../data/curriculum.js'
import { labPath } from './courses.mjs'
import { forCourse } from './lessons.mjs'
export const chapters = PARTS.flatMap((p) =>
  p.modules.map((m) => ({ ...m, path: pathFor(p, m), pdf: '/pdf/' + p.pdf })),
)
export const chaptersOf = (c) => c.chapters.map((num) => chapters.find((m) => m.num === num))
export const pathsOf = (c) => [...forCourse(c).map(labPath), ...chaptersOf(c).map((m) => m.path)]
export const notebooks = '/studio/notebooks/'
export const colab =
  'https://colab.research.google.com/github/Vasanthan1996/ai-ds-guide/blob/main/static' + notebooks

import { lessons } from '../../src/studio/lessons.mjs'
import { scenes } from './film-script.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const root = process.argv[2]
if (!root) console.log(JSON.stringify(lessons.map((l) => ({ ...l, scenes: scenes(l) }))))
else
  writeFileSync(
    new URL('./times.json', import.meta.url),
    JSON.stringify(
      Object.fromEntries(
        lessons.map((l) => [
          l.slug,
          Object.fromEntries(
            ['ta', 'en'].map((lang) => [
              lang,
              JSON.parse(readFileSync(join(root, 'speaking', l.slug + '-' + lang + '.json'))),
            ]),
          ),
        ]),
      ),
      null,
      2,
    ) + '\n',
  )

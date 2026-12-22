import { writeFileSync, readFileSync } from 'node:fs'
import { lessons } from '../../src/studio/lessons.mjs'
import { linesFor } from '../../src/studio/ta.mjs'
const cells = []
const md = (text) => cells.push({ cell_type: 'markdown', metadata: {}, source: text.split(/(?<=\n)/) })
const code = (text) =>
  cells.push({
    cell_type: 'code',
    metadata: {},
    execution_count: null,
    outputs: [],
    source: text.split(/(?<=\n)/),
  })
md(
  '# SQL · From a query to a staffing decision\n\nஅடிப்படை வினாவிலிருந்து மிதிவண்டித் தேவையைக் கணிக்கும் வரை.\n\nUse Python with DuckDB installed. Run the setup cell once. Each query uses the same local database. The daily extract is embedded so you can practise offline. Edit the query in each practice cell before revealing the solution.\n\nBike Sharing by Hadi Fanaee-T, [UCI](https://doi.org/10.24432/C5W894), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selected and renamed daily fields. Tea sales, reviews and targets are illustrative.',
)
const rows = readFileSync('static/studio/bike-days.csv', 'utf8').trim().split('\n').slice(1)
code(
  `import duckdb
db = duckdb.connect()
db.execute("""CREATE TABLE sales(day VARCHAR, cups INTEGER, price INTEGER);
INSERT INTO sales VALUES ('Mon',30,12),('Tue',50,12),('Wed',20,12),('Thu',40,12);
CREATE TABLE targets(workday INTEGER, goal INTEGER);
INSERT INTO targets VALUES (0,1000),(1,1400);
CREATE TABLE reviews(id INTEGER);
INSERT INTO reviews VALUES (1),(3),(6);
CREATE TABLE rentals(id INTEGER,ride_date DATE,workday INTEGER,casual INTEGER,members INTEGER,rides INTEGER);""")
rows = """` +
    rows.join('\n') +
    `""".splitlines()
db.executemany("INSERT INTO rentals VALUES (?,?,?,?,?,?)", [row.split(",") for row in rows])
def report(query):
    result = db.execute(query)
    print(" | ".join(c[0] for c in result.description))
    for row in result.fetchall():
        print(" | ".join(str(int(v) if type(v) is float and v.is_integer() else v) for v in row))
print(len(rows), "days ready")`,
)
for (const [i, l] of lessons.filter((x) => x.sql).entries()) {
  md('## ' + (i + 1) + ' · ' + l.title + '\n\n' + l.question + '\n\n' + l.explain + '\n\n' + l.tamil)
  const query = 'report("""' + l.source + '""")'
  code(query)
  md(
    l.steps.map((v, k) => k + 1 + '. ' + v + ' ' + linesFor(l)[k]).join('\n') +
      '\n\n~~~text\n' +
      l.expected +
      '\n~~~\n\n**Practice** · ' +
      l.task +
      '\n\n' +
      l.trap,
  )
  code(query)
  md(
    '<details><summary>Check the solution</summary>\n\n~~~sql\n' +
      l.solution +
      '\n~~~\n\n~~~text\n' +
      l.target +
      '\n~~~\n\n</details>\n\n' +
      (l.discussion || []).join('\n\n'),
  )
}
md(
  '## Independent work\n\nRepeat the final comparison through January 31. Explain why the winning baseline changes. Write down what additional data a shift manager would need. [Open the analyst assignment](https://ai-ds-guide.vercel.app/projects/analyst).',
)
writeFileSync(
  'static/studio/notebooks/sql.ipynb',
  JSON.stringify({
    cells,
    metadata: { kernelspec: { name: 'python3', display_name: 'Python 3', language: 'python' } },
    nbformat: 4,
    nbformat_minor: 4,
  }) + '\n',
)

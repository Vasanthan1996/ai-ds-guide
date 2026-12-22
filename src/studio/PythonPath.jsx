import React from 'react'
import './python.css'
import { Link, useStudy, Icon, pad, Progress } from './Shell'
import { pythonLabs, unitName } from './lessons.mjs'
import { labPath } from './courses.mjs'
import { clock } from './Classroom'
import times from '../../scripts/studio/times.json'
import { notebooks, colab } from './study.mjs'

const units = [
  [
    'Getting started',
    'Start at the tea counter',
    'ஒரு டீ கடையில் தொடங்குவோம்',
    'Print a greeting, store a price, take input and write a receipt.',
    'வணக்கம் சொல்லி, விலையைச் சேமித்து, வாடிக்கையாளரிடம் எண்ணிக்கையைக் கேட்டு ரசீது அச்சிடுங்கள்.',
  ],
  [
    'Collections',
    'Organise orders',
    'ஆர்டர்களை ஒழுங்குபடுத்துவோம்',
    'Choose a list, tuple, dictionary or set to represent the data.',
    'ஆர்டர்களைப் பதிவு செய்ய list, tuple, dictionary, set ஆகியவற்றில் பொருத்தமானதைத் தேர்ந்தெடுங்கள்.',
  ],
  [
    'Decisions & loops',
    'Automate daily tasks',
    'தினசரி வேலைகளைத் தானியக்கமாக்குவோம்',
    'Use conditions, loops and comprehensions for stock and payments.',
    'நிபந்தனைகளையும் சுழல்களையும் பயன்படுத்தி இருப்பையும் பண வரவையும் கணக்கிடுங்கள்.',
  ],
  [
    'Functions & programs',
    'Build a reliable till',
    'நம்பகமான நிரல் எழுதுவோம்',
    'Reuse a calculation, handle errors, build a class and test the result.',
    'கணக்கை ஒரு செயல்பாடாக எழுதுங்கள். பிழைகளைக் கையாண்டு, class ஒன்றை உருவாக்கி முடிவைச் சோதியுங்கள்.',
  ],
  [
    'NumPy',
    'Calculate with arrays',
    'எண்களைக் கணக்கிடுவோம்',
    'Slice daily counts, filter busy days, total by axis and broadcast prices.',
    'விற்பனை அதிகமான நாட்களைக் கண்டுபிடித்து, வரிசை மற்றும் நெடுவரிசை வாரியாகக் கூட்டி விலைகளுடன் பெருக்குங்கள்.',
  ],
  [
    'pandas',
    'Investigate a sales table',
    'விற்பனைத் தரவை ஆய்வு செய்வோம்',
    'Read a CSV, select rows, clean duplicates, group payments and merge tables.',
    'CSV கோப்பைப் படித்து, தேவையான வரிகளைத் தேர்ந்தெடுங்கள். நகல்களை நீக்கி, தொகைகளைக் கூட்டி, அட்டவணைகளை இணைக்கவும்.',
  ],
  [
    'Matplotlib',
    'Draw your first charts',
    'வரைபடம் வரைவோம்',
    'Compare products, track sales, measure wait times and draw two panels.',
    'பொருட்களின் விற்பனையை ஒப்பிட்டு, தினசரி மாற்றத்தையும் காத்திருக்கும் நேரத்தையும் வரைபடங்களில் காட்டுங்கள்.',
  ],
  [
    'Seaborn',
    'Make a visual report',
    'படங்களுடன் அறிக்கை தயாரிப்போம்',
    'Explore relationships and distributions, then present a sales recommendation.',
    'தரவின் பரவலையும் தொடர்புகளையும் ஆராய்ந்து நாளைக்கு என்ன வாங்கலாம் என்று பரிந்துரையுங்கள்.',
  ],
].map(([name, goal, ta, summary, summaryTa]) => ({
  name,
  goal,
  ta,
  summary,
  summaryTa,
  labs: pythonLabs.filter((l) => unitName(l) === name),
}))

function shortTitle(l) {
  const label = l.title.split(' · ')
  return label[0] === unitName(l) ? label[1] : l.title
}
export function PythonPath({ toolsOnly }) {
  const { t, done } = useStudy()
  const stages = toolsOnly ? units.slice(4) : units
  const book = (toolsOnly ? 'data-tools' : 'python') + '.ipynb'
  return (
    <section className="av-path">
      <div className="av-row between">
        <h2>{t('Watch & code', 'பார்த்துப் பயிலுங்கள்')}</h2>
        {toolsOnly ? (
          <Link to="/courses/python">{t('Full Python path', 'முழுப் பாடம்')}</Link>
        ) : (
          <small>
            {pythonLabs.length} {t('practical lessons', 'பயிற்சிப் பாடங்கள்')} · தமிழ் / EN
          </small>
        )}
      </div>
      <p>
        {toolsOnly
          ? t(
              'Continue from Python basics. Run each chart in the editor and save it as a PNG.',
              'பைத்தான் அடிப்படைக்குப் பிறகு இங்கே தொடரலாம். படத்தை இயக்கிச் சேமியுங்கள்.',
            )
          : t(
              'Follow one tea shop from the first line of code to a sales report. Units 5–8 share progress with the data tools course.',
              'ஒரு டீ கடையின் முதல் நிரலில் தொடங்கி விற்பனை அறிக்கை வரை கற்போம். ஐந்து முதல் எட்டு வரை உள்ள அலகுகள் தரவுக் கருவிகள் பாடத்திலும் சேரும்.',
            )}
      </p>
      <nav aria-label="Python units" className="av-units">
        {stages.map((u) => (
          <a key={u.name} href={'#' + u.labs[0].slug}>
            {u.name}
          </a>
        ))}
      </nav>
      <div className="av-row av-material">
        <a href={notebooks + book} download>
          {t('Practice notebook', 'பயிற்சி ஏடு')} ↓
        </a>
        <a href={colab + book} target="_blank" rel="noreferrer">
          {t('Open in Colab', 'Colab-இல் திறக்கவும்')} ↗
        </a>
        <a href="/studio/sales.csv" download>
          {t('Sales CSV', 'விற்பனை CSV')} ↓
        </a>
      </div>
      {stages.map((u) => (
        <section className="av-unit" id={u.labs[0].slug} key={u.name}>
          <header>
            <div className="av-row between">
              <small>
                {t('Unit', 'அலகு')} {pad(units.indexOf(u) + 1)} · {u.name}
              </small>
              <small>
                {u.labs.filter((l) => done[labPath(l)]).length} / {u.labs.length}{' '}
                {t('complete', 'முடிந்தது')}
              </small>
            </div>
            <h3>{t(u.goal, u.ta)}</h3>
            <div>{t(u.summary, u.summaryTa)}</div>
          </header>
          {u.labs.map((l) => (
            <div className="av-unit-item" key={l.slug}>
              <span>{done[labPath(l)] ? '✓' : pad(pythonLabs.indexOf(l) + 1)}</span>
              <Link to={labPath(l)}>
                {shortTitle(l)}
                <small>
                  {l.mins} {t('min', 'நிமி')} · {l.plot ? t('Python + chart', 'Python + படம்') : 'Python'}
                </small>
              </Link>
              <Link to={labPath(l) + '?watch=1'} aria-label={'Watch ' + l.title}>
                <Icon name="play" size={13} />
                {t('Watch', 'பார்')} {clock(times[l.slug].ta.at(-1))}
              </Link>
            </div>
          ))}
        </section>
      ))}
    </section>
  )
}

export function PythonSidebar({ current, watch }) {
  const { done, t } = useStudy()
  return (
    <>
      <small>{t('Python path', 'பைத்தான் பாடங்கள்')}</small>
      <h3>{t('Python & data tools', 'பைத்தான் மற்றும் தரவுக் கருவிகள்')}</h3>
      <Progress paths={pythonLabs.map(labPath)} />
      {units.map((u, i) => (
        <details className="av-unit-side" key={u.name} open={unitName(current) === u.name}>
          <summary>
            {pad(i + 1)} · {u.name}
          </summary>
          <div className="av-list">
            {u.labs.map((l) => (
              <Link
                key={l.slug}
                className={l === current ? 'active' : ''}
                to={labPath(l) + (watch ? '?watch=1' : '')}
              >
                <span>{done[labPath(l)] ? '✓' : pad(pythonLabs.indexOf(l) + 1)}</span>
                {shortTitle(l)}
              </Link>
            ))}
          </div>
        </details>
      ))}
    </>
  )
}

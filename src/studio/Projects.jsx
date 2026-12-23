import { ProjectLinks } from './field/Workshop'
import React from 'react'
import { Link, repo, useStudy, write } from './Shell'
import { colab, notebooks, chapters } from './study.mjs'

const briefs = [
  [
    'shop-report',
    'Beginner',
    'Close the monthly sales ledger',
    'மாத விற்பனைக் கணக்கைச் சரிபார்ப்போம்',
    'An online shop needs its net sales for November 2011. Which invoice lines belong in the report?',
    'Online Retail · Daqing Chen',
    '10.24432/C5BW33',
    'Load the workbook, exclude incomplete months and separate credits from sales. Compare the monthly result with a second total calculated directly from invoice lines.',
    'Under the notebook’s positive-price policy, November net sales are £1,461,756.25. Explain what a negative quantity could represent before reporting returns.',
    'Publish sales-close.csv and a chart. Describe the treatment of cancellations and the date range. Keep invoice-level records out of the public report.',
    'excel-sales',
  ],
  [
    'bike-forecast',
    'Intermediate',
    'Forecast tomorrow’s bike rentals',
    'நாளை எத்தனை மிதிவண்டிகள் தேவை?',
    'A staffing team wants a one-day forecast. Can it improve on the same weekday last week?',
    'Bike Sharing · Hadi Fanaee-T',
    '10.24432/C5W894',
    'Check day-to-day continuity. Create past-only features and fit a random forest. Keep the last 90 dates out of training. Use each actual count only after that day ends.',
    'The reference run reduced mean absolute error from 1,450.46 to 988.45 rentals. Review the five worst dates before recommending a pilot. Results can vary by library version.',
    'Publish the holdout chart, model settings and date boundaries. Schedule a nightly forecast after the day closes and fall back to last week when features are missing.',
    'validation',
  ],
  [
    'bike-monitor',
    'Advanced',
    'Decide when to pause a model',
    'மாதிரியை எப்போது நிறுத்த வேண்டும்?',
    'An operations team wants an early warning when its forecast loses to a simple rule. Would switching after two poor weeks help?',
    'Bike Sharing · Hadi Fanaee-T',
    '10.24432/C5W894',
    'Run twelve expanding training windows. Fit a scaler and Ridge model inside each window. Only use completed weeks to choose the next forecast.',
    'In the reference run the fallback policy and always using Ridge both averaged 885.64 rentals of weekly MAE. Report the tie. Test the decision with two deliberate losses before trusting the alert.',
    'Share weekly-monitor.csv, a chart and a rollback runbook. Record how to restore the previous model and what happens if a daily file arrives late.',
    'drift',
  ],
]
export default function Projects() {
  const { s, t } = useStudy()
  return (
    <>
      <p>
        {t(
          'Solve a business question, then publish the evidence. Each notebook includes the source data link, complete Python code, checks and a sample portfolio description.',
          'ஒரு வணிகக் கேள்வியைத் தேர்ந்தெடுங்கள். தரவு, நிரல், சோதனைகள், முடிவு ஆகியவற்றை ஒன்றாகப் பதிவு செய்யுங்கள்.',
        )}
      </p>
      <ProjectLinks />
      <section className="av-card av-project">
        <small className="av-overline">Excel · Power BI</small>
        <h2>{t('Present the West region report', 'மேற்குப் பகுதியின் அறிக்கையை வழங்குங்கள்')}</h2>
        <p>
          {t(
            'Which category brings in the most money? Which earns more profit per rupee? Build a recommendation from 2,400 training orders.',
            'விற்பனையிலும் லாப விகிதத்திலும் முன்னிலையிலுள்ள பொருள் வகைகளைத் தேர்ந்தெடுத்து உங்கள் பரிந்துரையை எழுதுங்கள்.',
          )}
        </p>
        <div className="av-row">
          <Link to="/lessons/retail-bill">{t('Learn step by step', 'படிப்படியாகக் கற்க')}</Link>
          <Link to="/lessons/retail-review">{t('Try the assignment', 'செயல்திட்டம்')} →</Link>
        </div>
      </section>
      <section className="av-card av-project">
        <small className="av-overline">ML · Deep learning · MLOps</small>
        <h2>
          {t(
            'From seven days of data to a forecast service',
            'ஏழு நாட்களின் தரவிலிருந்து ஒரு கணிப்புச் சேவை வரை',
          )}
        </h2>
        <p>
          {t(
            'Compare three models on 731 rental days. Replay a bad rollout, export your decision and run a local prediction API.',
            '731 நாட்களின் தரவில் மூன்று மாதிரிகளை ஒப்பிட்டு, தவறான முடிவைச் சோதித்து, கணிப்புச் சேவையை இயக்குங்கள்.',
          )}
        </p>
        <Link to="/projects/forecast">
          {t('Start the forecast project', 'திட்டத்தைத் தொடங்குங்கள்')} →
        </Link>
      </section>
      <h2>{t('Guided notebooks', 'வழிகாட்டும் பயிற்சி ஏடுகள்')}</h2>
      {briefs.map(([slug, level, title, ta, question, dataset, doi, method, check, release, lab]) => (
        <section className="av-card av-project" key={slug}>
          <small className="av-overline">{level}</small>
          <h2>{t(title, ta)}</h2>
          <p>{t(ta, title)}</p>
          <p>{question}</p>
          <a href={'https://doi.org/' + doi}>UCI · {dataset} ↗</a> <small>CC BY 4.0</small>
          <div className="av-row av-material">
            <Link to={'/lessons/' + lab}>Warm-up lab</Link>
            <a href={notebooks + slug + '.ipynb'} download>
              Notebook ↓
            </a>
            <a className="av-btn" href={colab + slug + '.ipynb'} target="_blank" rel="noreferrer">
              Open in Colab ↗
            </a>
          </div>
          <p>{method}</p>
          <details>
            <summary>Review the result</summary>
            <p>{check}</p>
          </details>
          <details>
            <summary>Prepare a GitHub portfolio</summary>
            <p>{release}</p>
            <p>
              Include the data credit, setup commands, checks, example output and limitations. Rewrite
              the portfolio line at the end of the notebook using your own findings.
            </p>
          </details>
          <label>
            <input
              type="checkbox"
              checked={!!s.projects?.[slug]}
              onChange={(e) => write({ projects: { ...s.projects, [slug]: e.target.checked } })}
            />{' '}
            I ran the notebook and explained the result.
          </label>
        </section>
      ))}
      <h2>Engineering capstones</h2>
      <p>
        Take the work further with an API or a handbook assistant. Study the requirements, run the
        included checks and document at least one failure case.
      </p>
      <div className="av-list">
        {[
          ['churn-service', 'Deploy a churn model'],
          ['mcp-hr-server', 'Design an MCP tool'],
          ['capstone-copilot', 'Evaluate a workplace assistant'],
        ].map(([slug, label]) => (
          <a key={slug} href={repo + '/tree/main/examples/' + slug}>
            {label} ↗
          </a>
        ))}
      </div>
      <Link to={chapters.find((m) => m.num === '14.4').path}>Read the capstone rubric →</Link>
    </>
  )
}

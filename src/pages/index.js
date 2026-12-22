import React from 'react'
import Shell, { Link, Icon, RoleCards, useStudy } from '../studio/Shell'
import { roles } from '../studio/courses.mjs'
import { Tea } from '../studio/Tea'
function Home() {
  const { s, t } = useStudy()
  return (
    <>
      <section className="av-hero">
        <div className="av-wrap av-home">
          <div>
            <div className="av-kicker" lang="ta">
              தமிழில் கற்போம்
            </div>
            <h1>
              {t(
                <>
                  Learn AI &amp; data
                  <br />
                  science{' '}
                </>,
                <>AI மற்றும் தரவு அறிவியல் </>,
              )}
              <span>
                {t('in Tamil.', 'தமிழில்.')}
                <svg viewBox="0 0 290 17" aria-hidden="true">
                  <path
                    d="M4 14Q100-6 283 10Q100 3 4 14"
                    fill="#ffb625"
                    stroke="#ffb625"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p>
              {t(
                'Start with everyday questions. Learn to code, analyse data and build AI projects in Tamil or English.',
                'அன்றாடக் கேள்விகளில் தொடங்கி நிரல் எழுதவும், தரவை ஆய்வு செய்யவும், AI திட்டங்களை உருவாக்கவும் கற்றுக்கொள்ளுங்கள்.',
              )}
            </p>
            <div className="av-row">
              <Link className="av-btn" to={s.last || '/lessons/first-steps'}>
                {s.last ? t('Resume learning', 'தொடருங்கள்') : t('Start from zero', 'தொடங்குங்கள்')}{' '}
                <Icon name="arrow" />
              </Link>
              <Link className="av-btn light" to="/paths">
                {t('Explore paths', 'பாதைகள்')}
              </Link>
            </div>
            <div className="av-note">
              <Link to="/courses/python">{t('Python to data science', 'பைத்தான் முதல் தரவு அறிவியல் வரை')} →</Link>
            </div>
            <div className="av-note">
              <Icon name="check" size={16} />
              {t('No coding experience needed', 'முன் அனுபவம் தேவையில்லை')}
            </div>
          </div>
          <Tea />
        </div>
      </section>
      <div className="av-wrap av-starts">
        <Link to="/lessons/print?watch=1">
          <Icon name="watch" size={25} />
          <span>
            <b>{t('Watch your first Python lesson', 'முதல் பைத்தான் வகுப்பு')}</b>
            {t('Follow the code in Tamil or English', 'தமிழிலும் ஆங்கிலத்திலும் நிரல் விளக்கம்')}
          </span>
          <Icon name="arrow" />
        </Link>
        <Link to="/interviews">
          <Icon name="listen" size={25} />
          <span>
            <b>{t('Practise a job interview', 'நேர்காணல் பயிற்சி')}</b>
            {t('Answer questions about your résumé', 'உங்கள் திட்டங்களைப் பற்றி பதிலளியுங்கள்')}
          </span>
          <Icon name="arrow" />
        </Link>
      </div>
      <section className="av-wrap av-section">
        <div className="av-row between">
          <h2>{t('Choose a career path', 'உங்கள் பாதையைத் தேர்ந்தெடுங்கள்')}</h2>
          <Link to="/courses">
            {t('Browse all courses', 'அனைத்துப் பாடங்கள்')} <Icon name="arrow" />
          </Link>
        </div>
        <RoleCards roles={roles} />
      </section>
      <section className="av-wrap av-section">
        <h2>{t('From the tea stall to a data table', 'டீ கடையிலிருந்து தரவு வரை')}</h2>
        <div className="av-list">
          {[
            ['variables', 'Calculate the cost of three cups', 'மூன்று கப் டீ விலை'],
            ['sql-filter', 'Find days with 40 or more orders', 'அதிக விற்பனை நாட்கள்'],
            ['missing', 'Investigate a missing payment', 'பதிவாகாத கட்டணம்'],
          ].map(([slug, title, ta], i) => (
            <Link key={slug} to={'/lessons/' + slug}>
              <span>0{i + 1}</span>
              {t(title, ta)}
              <Icon name="arrow" />
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
export default function Index() {
  return (
    <Shell title="Learn AI & data science in Tamil">
      <Home />
    </Shell>
  )
}

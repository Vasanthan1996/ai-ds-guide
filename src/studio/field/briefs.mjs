// Each case has a label, inputs and an expected result. No student data is sent to a grader.
const task = (id, title, ta, lab, brief, tamil, contract, hint, starter, example, cases, review) => ({
  id,
  title,
  ta,
  lab,
  brief,
  tamil,
  contract,
  hint,
  starter,
  example,
  cases,
  review,
})
const wk = [985, 801, 1349, 1562, 1600, 1606, 1510, 959, 822, 1321, 1263, 1162, 1406, 1421]
const page = (id, topic, text) => ({ id, topic, text })
const book = [
  page('P1', 'hours', 'Desk closes at 18:00.'),
  page('P2', 'fees', 'First 30 minutes included.'),
]
const daily =
  'Use the view sample(id, ride_date, workday, casual, members, rides). Each row is one day. Workday is 1 for workdays and 0 otherwise. Use only sample. Return the exact column names in the specified order.'
const staffing =
  'The operations lead is planning shifts. The decision concerns demand, not the number of distinct riders or the cause of a change.'
export const briefs = {
  analyst: {
    title: 'Audit a rental report',
    ta: 'வாடகை அறிக்கையைச் சரிபாருங்கள்',
    skill: 'SQL · DuckDB',
    duration: '60–90 min',
    sql: true,
    goal: staffing,
    goalTa:
      'மேலாளர் பணியாளர்களைத் திட்டமிடுகிறார். பயணங்களின் எண்ணிக்கையையும் வாடிக்கையாளர்களின் எண்ணிக்கையையும் குழப்ப வேண்டாம்.',
    contract: daily,
    portfolio: 'shop-report',
    lab: 'sql-grain',
    next: 'Create a dashboard with separate cards for observed days, total rides and average daily rides. Include a day-type slicer. Reconcile one filtered card against your exported SQL.',
    prompts: [
      'Which comparison would you show a shift planner? Include the dates and numbers.',
      'How did you check for a missing or repeated day? What would still escape the check?',
      'Which extra data would you request before committing staff by hour?',
    ],
    tasks: [
      task(
        'close',
        'Reconcile the extract',
        'மொத்தத்தைச் சரிபாருங்கள்',
        'sql-grain',
        'Count rows and distinct dates. Add rides. Flag rows where casual plus members differs from rides or any of those three values is missing. A zero flag count is good news.',
        'வரிகள், தனித்தனி தேதிகள், மொத்தப் பயணங்கள் ஆகியவற்றைக் கணக்கிடுங்கள். மூன்று எண்ணிக்கைகளில் ஏதேனும் விடுபட்டாலோ கூட்டல் பொருந்தாவிட்டாலோ அந்த வரியைப் பிழையாக எண்ணுங்கள்.',
        'Return one row with records, dates, trips, errors. SUM ignores missing rides. All fixtures have at least one known ride count.',
        'Use IS NULL before testing the sum. SUM of a CASE expression counts flagged rows.',
        'SELECT COUNT(*) AS records\nFROM sample',
        `SELECT COUNT(*) AS records, COUNT(DISTINCT ride_date) AS dates,
       SUM(rides) AS trips,
       SUM(CASE WHEN casual IS NULL OR members IS NULL
                 OR rides IS NULL OR casual + members <> rides
                THEN 1 ELSE 0 END) AS errors
FROM sample`,
        [
          ['First week', [1, 7], [[7, 7, 9413, 0]]],
          ['Second week', [8, 14], [[7, 7, 8354, 0]]],
          ['Repeated date, missing component and incorrect total', [1, 7, 'audit'], [[8, 7, 10399, 2]]],
        ],
        'A ledger can balance even if a whole day went missing. Compare dates against the expected calendar and investigate repeated keys.',
      ),
      task(
        'compare',
        'Compare daily demand',
        'தினசரித் தேவையை ஒப்பிடுங்கள்',
        'sql-groups',
        'For each type of day return its observed days and total trips. Sort by day type ascending. Use the two columns to compare rates in your handoff.',
        'ஒவ்வொரு வகையிலும் நாட்களையும் மொத்தப் பயணங்களையும் தனியாகக் கணக்கிட்டு நாள் வகைப்படி வரிசைப்படுத்துங்கள்.',
        'Return workday, days, trips. One row per type present. Do not invent an empty group.',
        'COUNT(*) gives the denominator. GROUP BY and ORDER BY serve different purposes.',
        'SELECT workday FROM sample LIMIT 1',
        `SELECT workday, COUNT(*) AS days, SUM(rides) AS trips
FROM sample
GROUP BY workday
ORDER BY workday`,
        [
          [
            'January 2011',
            [1, 31],
            [
              [0, 11, 11180],
              [1, 20, 27009],
            ],
          ],
          [
            'February 2011',
            [32, 59],
            [
              [0, 9, 14614],
              [1, 19, 33601],
            ],
          ],
          ['One workday', [3, 3], [[1, 1, 1349]]],
        ],
        'January workdays averaged 1,350.45 trips, compared with 1,016.36 on days off. Compare the February rates too. A daily average cannot locate peak hours.',
      ),
      task(
        'exception',
        'Trace an unexpected change',
        'திடீர் மாற்றத்தை ஆராயுங்கள்',
        'sql-lag',
        'Find the largest absolute day-to-day change inside the supplied period. Retain its sign. Ignore gaps in the calendar and break ties by the earliest day.',
        'தொடர்ச்சியான இரண்டு நாட்களுக்கிடையே மிகப் பெரிய மாற்றத்தைக் கண்டுபிடியுங்கள். உயர்வா சரிவா எனத் தெரிய குறியையும் வைத்திருங்கள்.',
        'Return id, delta for the later date. An empty result is valid when there is no consecutive pair. id increases by one per calendar day.',
        'Join two copies of sample on consecutive identifiers. Order by absolute change but select the signed change.',
        'SELECT id, rides FROM sample ORDER BY id LIMIT 1',
        `SELECT a.id, a.rides - b.rides AS delta
FROM sample AS a JOIN sample AS b ON a.id = b.id + 1
ORDER BY ABS(a.rides - b.rides) DESC, a.id
LIMIT 1`,
        [
          ['First week', [1, 7], [[3, 548]]],
          ['January 2011', [1, 31], [[26, -1479]]],
          ['No neighbours', [1, 3, 'gap'], []],
          ['Tie with a later change', [1, 3, 'tie'], [[2, -184]]],
        ],
        'The drop on January 26 is worth checking. First verify reporting completeness, then look for service interruptions, weather and unusual events.',
      ),
    ],
  },
  scientist: {
    title: 'Choose a forecast baseline',
    ta: 'கணிப்பு முறையைத் தேர்ந்தெடுங்கள்',
    skill: 'Python · backtesting',
    duration: '75–100 min',
    goal: 'Tomorrow’s staffing plan needs a defensible baseline. Compare yesterday and last week without using tomorrow’s observations. Then test whether a cheaper error measure changes the decision.',
    goalTa:
      'நாளைக்கான பணியாளர்களைத் திட்டமிட நேற்று மற்றும் சென்ற வாரக் கணிப்புகளை ஒப்பிடுங்கள். கணிக்கும் நேரத்தில் தெரியாத தரவைப் பயன்படுத்தாதீர்கள்.',
    contract:
      'Each list contains daily counts in chronological order. Examples use real UCI dates and small edge cases. Write a function that returns the requested value. Do not print.',
    portfolio: 'bike-forecast',
    lab: 'sql-lag',
    next: 'Compare your winning baseline with a fitted model on the last 90 calendar days in bike-forecast.ipynb. Keep the final 90 days out of model selection. Show one date where the baseline wins.',
    prompts: [
      'Which rule won on days 8–14? Did the result hold through January 31? Quantify both.',
      'What information was available at the forecast cutoff? Identify a leakage risk.',
      'What cost or capacity assumption could reverse the choice?',
    ],
    tasks: [
      task(
        'pairs',
        'Construct a time split',
        'கால வரிசையில் பிரியுங்கள்',
        'sql-lag',
        'Create one rolling forecast per eligible day, using a count exactly lag days earlier. Inputs are complete consecutive days. Return pairs in time order.',
        'ஒவ்வொரு நாளுக்கும் குறிப்பிட்ட நாட்கள் பின்னால் உள்ள உண்மையான எண்ணையே கணிப்பாக எடுங்கள். கணிப்பையும் உண்மையையும் ஜோடியாகக் கொடுங்கள்.',
        'pairs(values, lag) → [[prediction, actual], ...]. For a nonpositive lag raise ValueError. Return [] for insufficient history.',
        'Start the index at lag. The actual is at i. The prediction is at i minus lag.',
        'def pairs(values, lag):\n    return []',
        `def pairs(values, lag):
    if lag <= 0:
        raise ValueError("Use a past value")
    return [[values[i-lag], values[i]] for i in range(lag, len(values))]`,
        [
          [
            'January 1–4',
            [wk.slice(0, 4), 1],
            [
              [985, 801],
              [801, 1349],
              [1349, 1562],
            ],
          ],
          [
            'Two-day offset',
            [[3, 9, 4, 5], 2],
            [
              [3, 4],
              [9, 5],
            ],
          ],
          ['Short history', [[6], 7], []],
          ['No look-ahead', [wk, 0], { raises: 'ValueError' }],
        ],
        'This is a rolling one-day evaluation. A fixed seven-day forecast issued once at the start of the week needs a different simulation.',
      ),
      task(
        'score',
        'Test the baseline on new dates',
        'வேறு தேதிகளில் சோதியுங்கள்',
        'validation',
        'Compare yesterday and the same weekday last week. For both models score only day eight onward, using zero-based index seven. Return the sum of absolute errors for each rule.',
        'இரண்டு முறைகளுக்கும் எட்டாம் நாளில் தொடங்கி ஒரே நாட்களில் சோதியுங்கள். ஒவ்வொரு பிழையின் குறியையும் நீக்கிக் கூட்டுங்கள்.',
        'score(values) → [yesterday_error, weekly_error]. Raise ValueError when fewer than eight days exist. Smaller is better.',
        'For every i from 7 through len(values) minus one, compare against i-1 and i-7. Never subtract totals before taking absolute values.',
        'def score(values):\n    return [0, 0]',
        `def score(values):
    if len(values) < 8:
        raise ValueError("Need at least eight days")
    return [sum(abs(values[i] - values[i-k])
                for i in range(7, len(values))) for k in (1, 7)]`,
        [
          ['January 8–14', [wk], [1605, 1101]],
          [
            'January 8–31',
            [
              [
                ...wk,
                1248,
                1204,
                1000,
                683,
                1650,
                1927,
                1543,
                981,
                986,
                1416,
                1985,
                506,
                431,
                1167,
                1098,
                1096,
                1501,
              ],
            ],
            [8303, 9335],
          ],
          ['Constant counts', [[4, 4, 4, 4, 4, 4, 4, 4]], [0, 0]],
          ['No comparable dates', [wk.slice(0, 7)], { raises: 'ValueError' }],
        ],
        'Weekly wins the short replay, but yesterday wins over 24 comparable January dates. These windows overlap. Use a separate later period before shipping.',
      ),
      task(
        'cost',
        'Translate misses into cost',
        'பிழைக்கான செலவைக் கணக்கிடுங்கள்',
        'forecast-cost',
        'For each [prediction, actual] pair, charge short per unit of unmet demand and spare for each unused unit. Sum the charges across days.',
        'கணிப்பைவிடத் தேவை அதிகமெனில் பற்றாக்குறை விலை. குறைவெனில் மிச்ச விலை. ஒவ்வொரு நாளின் செலவையும் கூட்டுங்கள்.',
        'cost(pairs, short, spare) → total cost. Prices are nonnegative. Empty input costs zero.',
        'A positive actual minus prediction is a shortage. Handle its opposite in a separate branch.',
        'def cost(pairs, short, spare):\n    return 0',
        `def cost(pairs, short, spare):
    total = 0
    for plan, actual in pairs:
        if actual > plan:
            total += (actual - plan) * short
        else:
            total += (plan - actual) * spare
    return total`,
        [
          [
            'Unequal costs',
            [
              [
                [100, 80],
                [100, 100],
                [100, 120],
              ],
              3,
              1,
            ],
            80,
          ],
          [
            'Changed plan',
            [
              [
                [110, 80],
                [110, 100],
                [110, 120],
              ],
              3,
              1,
            ],
            70,
          ],
          [
            'Reversed prices',
            [
              [
                [10, 12],
                [10, 6],
              ],
              1,
              4,
            ],
            18,
          ],
          ['No requests', [[], 5, 2], 0],
        ],
        'With a plan of 110, the absolute error rises from 40 to 50 while cost falls from 80 to 70. Confirm prices with a decision maker before using the metric.',
      ),
    ],
  },
  ml: {
    title: 'Operate a forecast service',
    ta: 'கணிப்புச் சேவையை இயக்குங்கள்',
    skill: 'Python · model operations',
    duration: '75–100 min',
    goal: 'A nightly forecast can receive partial data. Validate the input contract, choose a fallback and replay a rollback decision. Keep the last reviewed release available.',
    goalTa:
      'இரவு வரும் தரவு முழுமையாக இல்லாவிட்டால் என்ன செய்வீர்கள்? உள்ளீட்டைச் சரிபார்த்து மாற்று முறையையும் பழைய பதிப்புக்குத் திரும்பும் விதியையும் சோதியுங்கள்.',
    contract:
      'Values are Python objects decoded from JSON. Each function must return a decision with no network calls. A missing count is None. A valid count is a nonnegative integer, including zero, excluding booleans.',
    portfolio: 'bike-monitor',
    lab: 'monitor-weeks',
    next: 'Train and serve the churn-service example. Follow its setup, run the tests and simulate a failed release. Record the model version, fallback and how you restored service.',
    prompts: [
      'Which malformed inputs did your tests reject? Give a concrete example.',
      'What fallback is allowed when yesterday’s observation is missing? When should the service stop?',
      'Describe a rollback drill, including the metric, version restored and recovery test.',
    ],
    tasks: [
      task(
        'validate',
        'Validate a daily record',
        'உள்ளீட்டைச் சரிபாருங்கள்',
        'python-errors',
        'Reject invalid submissions before any forecast runs. A daily record must contain the three requested fields, and the components must reconcile. Extra metadata is allowed.',
        'மூன்று எண்ணிக்கைகளும் சரியான முழு எண்களா என்று சோதியுங்கள். பகுதிகளின் கூட்டுத்தொகை மொத்தத்துடன் பொருந்த வேண்டும்.',
        'valid(row) → bool. Require casual + members == rides. Missing or invalid fields must return False.',
        'Use type(x) is int because Python treats True as an integer for arithmetic.',
        'def valid(row):\n    return False',
        `def valid(row):
    if not isinstance(row, dict):
        return False
    values = [row.get(k) for k in ("casual","members","rides")]
    return (all(type(v) is int and v >= 0 for v in values)
            and values[0] + values[1] == values[2])`,
        [
          ['Known daily record', [{ casual: 331, members: 654, rides: 985 }], true],
          ['Closed day', [{ casual: 0, members: 0, rides: 0 }], true],
          ['Boolean', [{ casual: true, members: 2, rides: 3 }], false],
          ['Missing key', [{}], false],
          ['Bad total', [{ casual: 2, members: 5, rides: 9 }], false],
          ['Negative component', [{ casual: -1, members: 5, rides: 4 }], false],
          ['Malformed payload', [null], false],
        ],
        'Counts can reconcile even when they describe a stale date. The service should also verify the cutoff date and the originating data version.',
      ),
      task(
        'fallback',
        'Choose a safe prediction',
        'மாற்றுக் கணிப்பைத் தேருங்கள்',
        'agent-rollout',
        'Use a model prediction if the model is healthy and the prediction is valid. Otherwise choose a valid previous-week count. If neither is available, stop and request review.',
        'மாதிரி இயங்கி அதன் கணிப்பு செல்லுபடியானால் பயன்படுத்துங்கள். இல்லாவிட்டால் சென்ற வாரத்தின் எண்ணைச் சோதியுங்கள். இரண்டும் இல்லையெனில் நிறுத்துங்கள்.',
        'choose(healthy, prediction, weekly) → ["model", n], ["weekly", n] or ["hold", None]. healthy is a boolean.',
        'Check zero explicitly. A valid forecast of zero must not trigger fallback.',
        'def choose(healthy, prediction, weekly):\n    return ["hold", None]',
        `def choose(healthy, prediction, weekly):
    if healthy and type(prediction) is int and prediction >= 0:
        return ["model", prediction]
    if type(weekly) is int and weekly >= 0:
        return ["weekly", weekly]
    return ["hold", None]`,
        [
          ['Zero demand', [true, 0, 500], ['model', 0]],
          ['Unhealthy model', [false, 12, 8], ['weekly', 8]],
          ['Invalid output', [true, -1, 0], ['weekly', 0]],
          ['Missing history', [true, null, null], ['hold', null]],
          ['Boolean output', [true, true, false], ['hold', null]],
        ],
        'Label the prediction source in the response. Monitor fallback frequency separately, since a successful response can hide a broken model.',
      ),
      task(
        'rollback',
        'Replay a release incident',
        'வெளியீட்டுப் பிழையைச் சோதியுங்கள்',
        'monitor-weeks',
        'Find the first pair of consecutive completed weeks when the model is worse than its baseline. A tie, a missing week or a win breaks the streak. Apply the switch in the following week.',
        'தொடர்ந்து இரண்டு வாரம் பிழை அதிகமானால் அதற்கு அடுத்த வாரத்தில் மாற்றுங்கள். சமம், வெற்றி அல்லது விடுபட்ட வாரம் தொடரை முறிக்கும்.',
        'switch_week(history) → first one-based week to switch, or None. Each item is [model_error, baseline_error] or None. Lower is better.',
        'enumerate(history, 1) starts at week one. Return immediately after the second loss, adding one for the decision delay.',
        'def switch_week(history):\n    return None',
        `def switch_week(history):
    losses = 0
    for week, scores in enumerate(history, 1):
        losses = losses + 1 if scores and scores[0] > scores[1] else 0
        if losses == 2:
            return week + 1
    return None`,
        [
          [
            'Immediate loss',
            [
              [
                [11, 10],
                [12, 10],
              ],
            ],
            3,
          ],
          [
            'A recovery',
            [
              [
                [11, 10],
                [8, 10],
                [14, 10],
                [15, 10],
              ],
            ],
            5,
          ],
          ['Missing outcomes', [[[5, 4], null, [6, 4]]], null],
          [
            'Tied week',
            [
              [
                [4, 3],
                [5, 5],
                [6, 5],
              ],
            ],
            null,
          ],
          [
            'First decision only',
            [
              [
                [3, 2],
                [3, 2],
                [3, 2],
              ],
            ],
            3,
          ],
        ],
        'Log the affected release and affected dates. A missing week also needs a separate stale-data alert. Require a fresh evaluation before reactivation.',
      ),
    ],
  },
  ai: {
    title: 'Evaluate a support assistant',
    ta: 'உதவியாளரின் பதிலை மதிப்பிடுங்கள்',
    skill: 'Python · retrieval and evaluation',
    duration: '75–100 min',
    goal: 'A bike desk assistant answers from a small approved handbook. Implement the decisions around retrieval, evidence and release. This exercise uses deterministic fixtures so failures are reproducible.',
    goalTa:
      'வாடகை நிலையத்தின் உதவியாளர் அங்கீகரிக்கப்பட்ட கையேட்டிலிருந்து பதில் தர வேண்டும். சரியான பக்கம் கிடைக்காவிட்டால் ஊகிக்காமல் உதவி கேட்க வேண்டும்.',
    contract:
      'Work with lists of candidate pages. A page contains id, topic and text. These are fictional service policies. The task evaluates a retrieval pipeline without calling an external model.',
    portfolio: 'capstone-copilot',
    lab: 'retrieval-hit',
    next: 'Run the workplace assistant acceptance tests and evaluation suite. Add a question with no answer in the handbook and document the expected refusal, observed citation and release decision.',
    prompts: [
      'Which question failed retrieval, and what happened when you changed k?',
      'Give an example of a citation that looks plausible but fails your evidence rule.',
      'Which metric blocked the release? How would you monitor a small pilot?',
    ],
    tasks: [
      task(
        'retrieve',
        'Score the retrieval stage',
        'தேடல் தரத்தை அளவிடுங்கள்',
        'retrieval-hit',
        'Count questions whose known source appears in the first k retrieved identifiers. Each query can score at most once. Reject unequal input lengths and nonpositive k.',
        'முதல் சில தேடல் முடிவுகளில் சரியான ஆவணம் வந்த கேள்விகளை எண்ணுங்கள். ஒரே கேள்விக்கு ஒரு மதிப்பெண் மட்டும்.',
        'hits(gold, ranked, k) → integer count. Raise ValueError for invalid lengths or k. Empty aligned inputs return 0.',
        'Validate before zip. Test membership in each list sliced to k.',
        'def hits(gold, ranked, k):\n    return 0',
        `def hits(gold, ranked, k):
    if len(gold) != len(ranked) or k < 1:
        raise ValueError("Check inputs")
    return sum(g in row[:k] for g, row in zip(gold, ranked))`,
        [
          ['Top two', [['P1', 'P2'], [['P2', 'P1'], ['P2']], 2], 2],
          ['Top one', [['P1', 'P2'], [['P2', 'P1'], ['P2']], 1], 1],
          ['Repeated source', [['P1', 'P2'], [['P1', 'P1'], []], 2], 1],
          ['Unpaired row', [['P1'], [], 1], { raises: 'ValueError' }],
          ['Invalid cutoff', [[], [], 0], { raises: 'ValueError' }],
        ],
        'An evidence hit gives the answerer a chance to respond correctly. It cannot certify the response. Evaluate unsupported answers separately.',
      ),
      task(
        'cite',
        'Return evidence or abstain',
        'ஆதாரம் இல்லையெனில் பதிலை நிறுத்துங்கள்',
        'retrieve',
        'Return an exact quoted policy with its ID only when exactly one approved page matches the requested topic. Empty text, conflicting pages and missing topics require review.',
        'கேட்ட தலைப்பில் ஒரே ஒரு அனுமதிக்கப்பட்ட பக்கம் கிடைத்தால் அதன் எண்ணையும் உரையையும் மாற்றாமல் கொடுங்கள். வேறு சூழலில் ஆய்வு கேளுங்கள்.',
        'answer(topic, pages) → [id, text] or ["review", None]. Match the topic exactly. Empty or whitespace-only text is invalid.',
        'Collect all matching pages first. Check the count before taking the first result.',
        'def answer(topic, pages):\n    return ["review", None]',
        `def answer(topic, pages):
    same = [p for p in pages if p["topic"] == topic]
    if len(same) != 1 or not same[0]["text"].strip():
        return ["review", None]
    return [same[0]["id"], same[0]["text"]]`,
        [
          ['Exact policy', ['fees', book], ['P2', book[1].text]],
          ['No evidence', ['refund', book], ['review', null]],
          ['Conflict', ['hours', [...book, page('P3', 'hours', 'Open until 20:00.')]], ['review', null]],
          ['Empty policy', ['fees', [page('P7', 'fees', ' ')]], ['review', null]],
          [
            'Revised fee',
            ['fees', [page('P8', 'fees', 'First 15 minutes included.')]],
            ['P8', 'First 15 minutes included.'],
          ],
        ],
        'Exact extraction protects this small exercise from invented text. A live assistant also needs document access controls, versions, freshness and a separate review of generated paraphrases.',
      ),
      task(
        'gate',
        'Enforce release criteria',
        'வெளியீட்டுக்கான நிபந்தனைகளைச் சோதியுங்கள்',
        'release-gate',
        'Allow a pilot only if the review set is nonempty, every critical label is exactly True, cost is at most eight paise and p95 latency is at most 800 milliseconds. Missing or negative measurements block release.',
        'ஆய்வு முடிவுகள் காலியாக இருக்கக்கூடாது. அனைத்தும் சரியாகி, செலவு எட்டு பைசாவுக்குள்ளும் நேரம் எண்ணூறு மில்லி விநாடிக்குள்ளும் இருந்தால்தான் சோதனை வெளியீடு.',
        'release(labels, paise, p95) → "pilot" or "hold". Measurements must be nonnegative integers. Exclude booleans.',
        'An empty all() is true. Check coverage first and require actual booleans for review labels.',
        'def release(labels, paise, p95):\n    return "hold"',
        `def release(labels, paise, p95):
    supported = bool(labels) and all(x is True for x in labels)
    budget = type(paise) is int and 0 <= paise <= 8
    timely = type(p95) is int and 0 <= p95 <= 800
    return "pilot" if supported and budget and timely else "hold"`,
        [
          ['At both limits', [[true, true], 8, 800], 'pilot'],
          ['Unsupported claim', [[true, false], 6, 740], 'hold'],
          ['No reviews', [[], 6, 740], 'hold'],
          ['Cost', [[true], 9, 500], 'hold'],
          ['Slow', [[true], 7, 801], 'hold'],
          ['Missing latency', [[true], 7, null], 'hold'],
          ['Negative cost', [[true], -1, 500], 'hold'],
          ['Invalid label', [[1], 6, 500], 'hold'],
        ],
        'This is a small practice rule. Add representative coverage, human evaluation, monitored rollout and an explicit rollback path before considering deployment.',
      ),
    ],
  },
}
export const columns = {
  close: ['records', 'dates', 'trips', 'errors'],
  compare: ['workday', 'days', 'trips'],
  exception: ['id', 'delta'],
}
export const sampleSQL = ([a, b, variant]) => {
  const filter = ' FROM rentals WHERE id BETWEEN ' + a + ' AND ' + b
  if (variant === 'audit')
    return (
      'SELECT id,ride_date,workday,CASE WHEN id=2 THEN NULL ELSE casual END AS casual,members,rides' +
      filter +
      ' UNION ALL SELECT id,ride_date,workday,casual,members,rides+1 FROM rentals WHERE id=1'
    )
  if (variant === 'tie')
    return (
      'SELECT id,ride_date,workday,casual,members,CASE WHEN id=3 THEN 985 ELSE rides END AS rides' + filter
    )
  return 'SELECT *' + filter + (variant === 'gap' ? ' AND id<>2' : '')
}

// Interview prompts, Tamil prompts, model answers and concept cues for practice.
const rows = [
  [
    '01',
    'A till displays yesterday’s total. How would you find the problem?',
    'கடையில் நேற்றைய மொத்தம் தெரிகிறது. பிழையை எப்படிக் கண்டுபிடிப்பீர்கள்?',
    'I would trace one receipt through input, calculation and display. If the input date is right, I would compare the computed total with the displayed value and check when the display refreshed.',
    'date,input,display,refresh,தேதி,உள்ளீடு,திரை',
  ],
  [
    '02',
    'Python reads two quantities and returns 23 instead of 5. Why?',
    'இரண்டு அளவுகளைச் சேர்க்கும்போது 5 வராமல் 23 வருகிறது. ஏன்?',
    'input() returns strings. Adding "2" and "3" joins text. I would validate both inputs, convert each to int and then add. I would test a blank value too.',
    'string,int,convert,text,எண்,மாற்று,உரை',
  ],
  [
    '03',
    'A teammate changed your report while you were editing. How do you keep both changes?',
    'ஒரே அறிக்கையை இருவர் திருத்தினால் இரு மாற்றங்களையும் எப்படிச் சேமிப்பீர்கள்?',
    'I would commit my work on a branch, fetch the latest version and merge it. I would compare the conflicting lines with my teammate, keep the intended result and run tests before requesting review.',
    'branch,merge,review,test,கிளை,சோதனை',
  ],
  [
    '04a',
    'Sales fell by 20% then rose by 20%. Are we back to the start?',
    'விற்பனை 20% குறைந்து பிறகு 20% உயர்ந்தது. பழைய நிலைக்கு வந்துவிட்டோமா?',
    'Start at 100. We fall to 80, then add 16 because the second percentage uses 80 as its base. We finish at 96, four percent below the start.',
    '80,96,base,அடிப்படை',
  ],
  [
    '04b',
    'Can you explain a dot product to a shop owner?',
    'புள்ளிப் பெருக்கலை ஒரு கடைக்காரருக்கு எப்படி விளக்குவீர்கள்?',
    'Pair each quantity with its unit price, multiply, then sum. Two teas at ₹12 and one bun at ₹15 cost ₹39. The order of the two lists must match.',
    'multiply,sum,39,பெருக்க,கூட்ட',
  ],
  [
    '05',
    'A survey of morning customers suggests everyone wants breakfast. What is missing?',
    'காலை வாடிக்கையாளர்களின் கருத்தை மட்டும் வைத்து முடிவு எடுக்கலாமா?',
    'The sample excludes evening customers. I would sample across time slots and weekdays, weight by customer traffic and report uncertainty before changing the menu.',
    'sample,bias,evening,weight,மாதிரி,மாலை',
  ],
  [
    '06',
    'Why did the dashboard margin change after you replaced a spreadsheet average?',
    'சராசரிக்குப் பதில் மொத்தங்களைப் பயன்படுத்தியபோது லாப விகிதம் ஏன் மாறியது?',
    'For ₹20 profit on ₹100 and ₹20 on ₹300, the business earned ₹40 on ₹400. Divide total profit by total sales in the current filter context. A simple average gives the smaller sale too much weight.',
    'divide,weight,total,400,மொத்த,எடை',
  ],
  [
    '07',
    'Revenue doubles after a join. How do you debug it?',
    'இரு அட்டவணைகளை இணைத்தபின் வருமானம் இரட்டிப்பானது. என்ன செய்வீர்கள்?',
    'Check the grain of both tables and count rows per order ID. Multiple payments can repeat each order total. Aggregate payments by order first and reconcile totals before and after the join.',
    'grain,duplicate,aggregate,count,order,எண்ணிக்கை,மொத்த',
  ],
  [
    '08',
    'A pandas group total is smaller than the original. What do you check?',
    'pandas மூலம் குழுவாக்கியவுடன் மொத்தம் குறைகிறது. எதைச் சரிபார்ப்பீர்கள்?',
    'Check missing grouping keys. groupby drops NA keys by default. Compare the row count with dropna=False and decide whether the missing key should be a separate reporting category.',
    'missing,dropna,key,null,காலி,விடுபட்ட',
  ],
  [
    '09',
    'The team reports 20 orders from 100 visits. Can it claim 20% of visitors bought?',
    '100 வருகையில் 20 ஆர்டர்கள் வந்தால் 20% பேர் வாங்கினர் எனலாமா?',
    'Visits and people are different units. I need distinct buyers and eligible unique visitors in the same period. Multiple orders from one person must count once for buyer conversion.',
    'unique,distinct,people,period,தனித்த,ஒரே',
  ],
  [
    '10',
    'Would you remove a ₹50,000 sale from a table of ₹500 orders?',
    '₹500 ஆர்டர்களில் ₹50,000 பதிவு ஒன்றை நீக்குவீர்களா?',
    'I would check the invoice, currency and units. If it is a genuine bulk sale I would keep it, show median alongside mean and explain how sensitive the result is to that order.',
    'invoice,unit,median,bulk,ரசீது,அலகு',
  ],
  [
    '11',
    'A model gets 99% accuracy and misses every return. How is that possible?',
    '99% துல்லியம் இருந்தும் எந்தத் திருப்பி அனுப்பலையும் கண்டுபிடிக்கவில்லை. எப்படி?',
    'Only one in a hundred orders might be returned. Always predicting no return gives 99% accuracy with zero recall. Compare recall and precision at thresholds chosen for the cost of missed returns.',
    'recall,precision,imbalance,threshold,செலவு,விகிதம்',
  ],
  [
    '12',
    'Training loss falls but validation loss rises. What would you try first?',
    'பயிற்சி இழப்பு குறைந்தும் சரிபார்ப்பு இழப்பு உயர்கிறது. என்ன செய்வீர்கள்?',
    'I would check that both splits use the same preprocessing and are representative. If the model is overfitting, keep the best validation checkpoint, try regularisation and evaluate once on held-out test data.',
    'overfit,validation,regular,checkpoint,சரிபார்ப்பு',
  ],
  [
    '13',
    'How would you avoid losing the meaning of “not good” in a review?',
    'ஒரு விமர்சனத்தில் “நன்றாக இல்லை” என்பதன் பொருளை எப்படிக் காப்பீர்கள்?',
    'Keep negation words. Compare a unigram baseline with bigrams or a contextual model. Test paired examples such as good and not good in both languages.',
    'negation,bigram,context,இல்லை,சூழல்',
  ],
  [
    '14',
    'A camera model works at noon and fails at night. What would you measure?',
    'பகலில் வேலை செய்யும் கேமரா மாதிரி இரவில் தோல்வி அடைகிறது. எதை அளப்பீர்கள்?',
    'Break down errors by lighting and camera. Collect labelled night images, try realistic brightness augmentation and evaluate on unseen night scenes from different days.',
    'light,night,brightness,இரவு,ஒளி',
  ],
  [
    '15',
    'Why can a generated return policy sound convincing but be wrong?',
    'உருவாக்கிய பதில் நம்பும்படி இருந்தும் ஏன் தவறாக இருக்கலாம்?',
    'The model generates likely continuations. I would supply the current approved policy, require citations and make the system abstain if there is no supporting passage. Test with expired policies.',
    'likely,citation,policy,abstain,ஆதாரம்,கொள்கை',
  ],
  [
    '16',
    'Why can a Tamil request cost more than a similar English request?',
    'ஒரே பொருளுள்ள தமிழ் கேள்விக்கும் ஆங்கிலக் கேள்விக்கும் செலவு ஏன் மாறலாம்?',
    'Tokenisation depends on the model and the text. Measure actual input and output tokens for both languages with the same model and pricing. Compare quality as well as cost.',
    'token,model,price,டோக்கன்,மாதிரி',
  ],
  [
    '17',
    'An extraction prompt sometimes invents a missing price. How do you improve it?',
    'விலை இல்லாதபோது மாதிரி விலையை உருவாக்குகிறது. என்ன செய்வீர்கள்?',
    'Specify a nullable price field and show an example with no price. Validate the schema and compare against labelled missing-price cases. A valid number still needs source evidence.',
    'null,schema,example,validate,உதாரணம்,சான்று',
  ],
  [
    '18',
    'A RAG answer cites an old refund limit. Where do you look first?',
    'பழைய தொகையை RAG பதில் காட்டுகிறது. முதலில் எங்கே பார்ப்பீர்கள்?',
    'Inspect the retrieved passages and effective dates. If the latest rule is missing, refresh the index and filter obsolete versions. If the right text is present, test whether the answer cites and follows it.',
    'retriev,index,date,version,தேதி,தேடல்',
  ],
  [
    '19',
    'An agent can refund money. What happens if a tool call is retried?',
    'பணம் திருப்பும் கருவியை முகவர் மீண்டும் இயக்கினால் இருமுறை பணம் செல்லாமல் எப்படித் தடுப்பீர்கள்?',
    'Tie approval to an exact order and amount. Use a durable idempotency key to identify that refund. Check the recorded result after a timeout before retrying and log the outcome.',
    'approval,idempoten,timeout,key,ஒப்புதல்,சாவி',
  ],
  [
    '20',
    'An MCP tool changes a required field. How should a client react?',
    'MCP கருவியின் கட்டாயப் புலம் மாறினால் கிளையன்ட் என்ன செய்ய வேண்டும்?',
    'Refresh the tool definition, validate the arguments against the current input schema and stop if a required field is absent. Ask for the missing value before making a new call.',
    'schema,validate,field,stop,புலம்,நிறுத்த',
  ],
  [
    '21',
    'How do you release a new ordering agent without risking every order?',
    'புதிய முகவரை எல்லா ஆர்டர்களுக்கும் ஒரே நேரத்தில் வெளியிடாமல் எப்படிச் சோதிப்பீர்கள்?',
    'Replay known orders without side effects. Start with a small canary, check approvals, errors and latency against the old version. Stop and roll back on an unapproved action, then reconcile affected orders.',
    'canary,approv,roll,latency,ஒப்புதல்,மீட்ட',
  ],
  [
    '22a',
    'Order size has doubled since training. Must we retrain today?',
    'பயிற்சிக்குப் பின் ஆர்டர் அளவு இரட்டிப்பானது. உடனே மறுபயிற்சி தேவையா?',
    'First check units and the pipeline. Distribution shift is a warning. Compare error by segment on newly labelled orders and test a replacement against the deployed baseline before changing it.',
    'drift,error,segment,baseline,பிழை,ஒப்பிடு',
  ],
  [
    '22b',
    'A cheaper prompt saves tokens. What evidence would you require before release?',
    'குறைந்த செலவுள்ள ப்ராம்ப்டை வெளியிடும் முன் என்ன சான்று தேவை?',
    'Run the same versioned cases through both prompts. Compare factual support, correct refusals, cost and tail latency by language. Review regressions and define a rollback threshold before rollout.',
    'cases,latency,language,regression,மொழி,செலவு',
  ],
  [
    '23',
    'How can someone reproduce your portfolio result?',
    'உங்கள் திட்ட முடிவை மற்றவர் மீண்டும் எப்படிப் பெறலாம்?',
    'Document the dataset version and terms, installation commands, split and random seed. Include a baseline and a command that rebuilds the metric from a fresh checkout.',
    'seed,baseline,version,command,பதிப்பு,அளவீடு',
  ],
  [
    '24',
    'How do you explain an improvement without overstating business impact?',
    'முடிவை மிகைப்படுத்தாமல் எப்படி விளக்குவீர்கள்?',
    'Name the task and your own contribution. Give the baseline, measurement period and observed change. If this was an offline test, separate it from realised revenue and propose a live evaluation.',
    'baseline,own,period,test,காலம்,பங்களிப்பு',
  ],
]
export const questions = rows.map(([course, en, ta, example, cues]) => ({
  course,
  en,
  ta,
  example,
  cues: cues.split(','),
}))
const patterns = {
  '01': /\b(csv|computer basics)\b/i,
  '02': /\bpython\b/i,
  '03': /\bgit(hub)?\b/i,
  '04a': /percentage/i,
  '04b': /linear algebra/i,
  '05': /statistics|probability|sampling/i,
  '06': /excel|power\s?bi|dax\b/i,
  '07': /sql|database/i,
  '08': /pandas|numpy|seaborn|matplotlib/i,
  '09': /analytics|dashboard/i,
  10: /\beda\b|exploratory/i,
  11: /machine learning|regression|classification|scikit|\bml\b/i,
  12: /neural|deep learning|pytorch|tensorflow/i,
  13: /\bnlp\b|sentiment/i,
  14: /computer vision|opencv|cnn\b/i,
  15: /gen(erative)?\s?ai/i,
  16: /\bllms?\b|transformer/i,
  17: /prompt/i,
  18: /\brag\b|vector database/i,
  19: /agents?|agentic/i,
  20: /\bmcp\b/i,
  21: /\b(aws|gcp|azure|cloud|docker|deploy\w*)\b/i,
  '22a': /\bmlops|mlflow/i,
  '22b': /llmops/i,
  23: /portfolio/i,
  24: /interview/i,
}
export function matchSkills(text) {
  return questions
    .filter((q) => patterns[q.course].test(text))
    .sort((a, b) => text.search(patterns[a.course]) - text.search(patterns[b.course]))
    .map((q) => q.course)
}
export function projectOf(text) {
  const raw = text
    .split(/[\n•]|[.!?]\s/)
    .map((s) => s.trim())
    .filter((s) => s.length > 18 && !/@|https?:|www\.|(?:\d[ \-()]*){8}/i.test(s))
  return (
    raw.find((s) =>
      /built|designed|deployed|analysed|analyzed|automated|created|reduced|developed|implemented|உருவாக்க|செய்த/i.test(
        s,
      ),
    ) || ''
  ).slice(0, 180)
}
export function signals(text) {
  return {
    words: text.trim().split(/\s+/).filter(Boolean).length,
    metric: /\d|percent|சதவீதம்/.test(text),
    owner: /\b(i|my|mine)\b|நான்|என்/i.test(text),
    fillers: (text.match(/\b(um+|uh+|erm+|basically|you know)\b|அதாவது|வந்து வந்து/gi) || []).length,
  }
}
export function feedback(text, turn, ta) {
  const s = signals(text),
    say = (en, t) => (ta ? t : en)
  if (s.words < 5)
    return say(
      'Give a concrete example. State a decision and why you made it.',
      'ஓர் உதாரணம் கூறுங்கள். என்ன முடிவு எடுத்தீர்கள்? ஏன்?',
    )
  if (turn.cues)
    return turn.cues.some((c) => text.toLowerCase().includes(c))
      ? say(
          'You mentioned a relevant idea. Compare your reasoning with the example and add a test for an edge case.',
          'பொருத்தமான கருத்தைக் குறிப்பிட்டீர்கள். மாதிரி விடையுடன் ஒப்பிட்டு ஒரு விதிவிலக்கையும் விளக்குங்கள்.',
        )
      : say(
          'Check the main concept in the model answer. Explain how you would verify your solution.',
          'மாதிரி விடையின் முக்கியக் கருத்தைப் பார்த்து உங்கள் தீர்வை எப்படிச் சரிபார்ப்பீர்கள் என்று கூறுங்கள்.',
        )
  if (!s.owner)
    return say(
      'Separate your own decision from the team’s work.',
      'குழுவின் பணி என்ன, நீங்கள் எடுத்த முடிவு என்ன என்று பிரித்துச் சொல்லுங்கள்.',
    )
  if (!s.metric)
    return say(
      'Describe how you measured the outcome. Use real numbers only if you have them.',
      'முடிவை எவ்வாறு அளந்தீர்கள் என்று கூறுங்கள். உண்மையான எண்களை மட்டுமே பயன்படுத்துங்கள்.',
    )
  return say(
    'Explain the comparison behind the number and one limitation.',
    'அந்த எண்ணின் அடிப்படையையும் ஒரு வரம்பையும் விளக்குங்கள்.',
  )
}

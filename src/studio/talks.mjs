// Chapter times in seconds, taken from creators’ published chapter indexes.
// These are links to the creators, independent of the self-hosted media library.
const talks = []
function guide(video, author, chapters) {
  for (const [lesson, time, title, note] of chapters) {
    const start = String(time)
      .split(':')
      .reduce((n, v) => 60 * n + Number(v), 0)
    talks.push({
      lesson,
      time,
      title,
      note,
      author,
      video,
      start,
      url: 'https://www.youtube.com/watch?v=' + video + '&t=' + start + 's',
    })
  }
}
guide('nxMECjvikao', 'Ultra Skill', [
  [
    'first-steps',
    '0:00',
    'Keyboard & Notepad',
    'முதலில் ஒரு வாக்கியம் எழுதிச் சேமியுங்கள். கோப்பை மூடித் திறந்து பாருங்கள்.',
  ],
])
guide('m67-bOpOoPU', 'Error Makes Clever', [
  ['print', '0:00', 'Start Python', 'திரையில் ஒரு சொல்லைக் காட்ட முயற்சி செய்யுங்கள்.'],
  ['variables', '1:38', 'Variables & types', 'விலையை எண்ணாகவும் பெயரைச் சொல்லாகவும் எழுதுங்கள்.'],
  ['input', '9:58', 'Read and convert input', 'வாங்கிய எண்ணிக்கையை முழு எண்ணாக மாற்றிப் பாருங்கள்.'],
  ['conditions', '31:01', 'Boolean decisions', 'தள்ளுபடி கிடைக்க வேண்டிய நிபந்தனையை எழுதுங்கள்.'],
  ['loops', '2:21:37', 'Repeat work', 'ஒவ்வொரு நாளின் விற்பனையையும் அச்சிடுங்கள்.'],
  ['functions', '5:10:01', 'Reusable functions', 'ஒரு பில்லைக் கணக்கிடத் தனியான செயல்கூறு எழுதிப் பாருங்கள்.'],
  ['files', '9:24:33', 'File operations', 'கோப்பின் பெயரையும் அது இருக்கும் இடத்தையும் சரிபாருங்கள்.'],
])
guide('dedPBP-SluA', 'code io - Tamil', [
  ['git-history', '30:22', 'Record a change', 'மாற்றிய வரியைச் சரிபார்த்த பிறகு பதிவு செய்யுங்கள்.'],
  ['git-history', '32:20', 'Review history', 'முந்தைய பதிவின் செய்தியைக் கண்டுபிடியுங்கள்.'],
])
guide('CL0prN6aeyM', 'Kalvikan TN syllabus', [
  ['vectors', '0:00', 'Matrix operations', 'வரியையும் நிரலையும் பொருத்திப் பெருக்கிக் கூட்டுங்கள்.'],
])
guide('YAOoKUT74TI', 'Data Science with Keerthi', [
  ['growth', '0:00', 'Mean, median & mode', 'மிகப் பெரிய மதிப்பைச் சேர்த்தால் சராசரி எவ்வளவு மாறுகிறது?'],
])
guide('Vakqg-CCCBw', 'Aakkan Networks', [
  ['probability', '0:00', 'Probability basics', 'சாத்தியமான முடிவுகள் எல்லாவற்றையும் முதலில் பட்டியலிடுங்கள்.'],
])
guide('F-IJmU5n5Uk', 'Variablz Academy', [
  ['excel-sales', '01:19', 'Retail reporting brief', 'அறிக்கையால் எந்த முடிவை எடுக்கப் போகிறோம்?'],
  ['excel-sales', '17:17', 'Power Query import', 'தரவைக் கொண்டுவந்தபின் வரிகளின் எண்ணிக்கையைச் சரிபாருங்கள்.'],
])
guide('GUzNVy4Elyo', 'Variablz Academy', [
  ['power-bi', '02:14', 'Power BI basics', 'எந்த அளவைக் காட்ட வேண்டும் என்று முடிவு செய்யுங்கள்.'],
  ['power-bi', '3:55:49', 'Connect two tables', 'இரண்டு அட்டவணைகளிலும் பொதுவாக உள்ள விசையைக் கண்டுபிடியுங்கள்.'],
])
guide('-6KHvE78Fv0', 'code io - Tamil', [
  ['sql-filter', '0:00', 'What is a database?', 'ஒரு கடையின் விற்பனையை அட்டவணையாகச் சிந்தியுங்கள்.'],
  ['sql-filter', '56:25', 'Select rows with WHERE', 'நாற்பதையும் சேர்க்க எந்தக் குறி தேவை?'],
  ['joins', '2:40:45', 'Join tables', 'ஒரு பொருளின் விலையை அதன் எண்ணைப் பயன்படுத்தி இணைக்கவும்.'],
  ['sql-total', '5:10:53', 'Group and filter totals', 'ஒவ்வொரு நாளுக்கும் தனித்தனியாகத் தொகையைக் கணக்கிடுங்கள்.'],
])
guide('mbKOgV-JnUI', 'pycodedigi', [
  ['missing', '0:00', 'Missing data in pandas', 'காலி இடங்களை நிரப்பும் முன்பும் பின்பும் எண்ணுங்கள்.'],
])
guide('aW95GR497go', 'Adi Explains', [
  ['scaling', '1:13:17', 'Prepare model inputs', 'பயிற்சித் தரவை மட்டும் பயன்படுத்தி அளவுகோலைத் தேர்ந்தெடுங்கள்.'],
  ['validation', '02:07', 'Fit a line', 'ஒரே ஒரு காரணியைப் பயன்படுத்திக் கணியுங்கள்.'],
  ['validation', '21:47', 'Measure regression error', 'ஒரே இரண்டு பிழைகளுக்கு MAE, RMSE கணக்கிடுங்கள்.'],
  ['gradient', '1:30:53', 'Gradient descent', 'கற்றல் வேகத்தை மாற்றினால் பிழை எப்படிக் குறைகிறது?'],
  ['classification', '1:58:45', 'Logistic regression', 'வாய்ப்பையும் முடிவையும் தனித்தனியாகப் பாருங்கள்.'],
  ['classification', '2:29:00', 'Confusion matrix', 'உண்மையில் விலகியவர்களை எந்த வரியில் எண்ண வேண்டும்?'],
  ['validation', '3:37:25', 'Regularisation', 'பெரிய எடைகளைக் கட்டுப்படுத்தினால் புதிய தரவில் என்ன மாறுகிறது?'],
  ['validation', '4:25:13', 'Cross-validation', 'ஒவ்வொரு சுற்றிலும் எந்த வரிகள் மதிப்பீட்டிற்குப் பயன்படுகின்றன?'],
  ['trees', '6:48:43', 'Decision trees', 'முதல் பிரிவின் எல்லையை மாற்றிப் பாருங்கள்.'],
  ['clusters', '8:09:15', 'K-means', 'ஒவ்வொரு புள்ளிக்கும் அருகிலுள்ள மையத்தைக் கண்டுபிடியுங்கள்.'],
])
guide('GM1Px6btcVU', 'Adi Explains', [
  ['edges', '0:00', 'Convolution filters', 'வடிகட்டியை நகர்த்தும்போது மாறும் எண்ணைக் கவனியுங்கள்.'],
])
guide('cKVizIiEURo', 'Hope Artificial Intelligence', [
  ['schema', '0:00', 'Prompt design', 'பதில் எந்த வடிவத்தில் வேண்டும் என்பதையும் குறிப்பிடுங்கள்.'],
])
guide('I0kKAGxLDps', 'Karthik’s Show', [
  ['retrieve', '0:00', 'Build a retrieval pipeline', 'பதில் தரும் முன் கிடைத்த ஆதாரங்களைப் படியுங்கள்.'],
])
guide('U2WnPgJgzVU', 'The AI Dude - Tamil', [
  ['approval', '0:00', 'From retrieval to agents', 'ஒரு கருவி எப்போது பயன்பட வேண்டும் என்று தீர்மானியுங்கள்.'],
])
guide('v-HyooPh30w', 'Data Engineering', [
  ['mcp-tools', '0:00', 'MCP from scratch', 'கருவிக்குத் தேவையான உள்ளீட்டைப் பட்டியலிடுங்கள்.'],
])
guide('KXxeshSvgL8', 'Data Science with Keerthi', [
  ['drift', '0:00', 'Introduction to MLOps', 'வெளியிட்ட பின் கண்காணிக்க வேண்டிய அளவுகளை எழுதுங்கள்.'],
])
guide('PL8bxEIFRIk', 'BTree Systems', [
  ['impact', '0:00', 'Data analytics interview', 'உங்கள் திட்டத்தின் பயனை எண்களுடன் சொல்லிப் பாருங்கள்.'],
])
export default talks

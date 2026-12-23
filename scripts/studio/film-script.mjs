import { linesFor } from '../../src/studio/ta.mjs'

// The board uses a short calculation or an observable state, separate from narration.
const boards = {
  'first-steps': [
    'Tea counter',
    '3 cups • ₹12 each',
    '3 × 12 = ₹36',
    'இன்னொரு வாடிக்கையாளர் வந்தால் எவ்வளவு? மூன்றை நான்காக மாற்றி இயக்குங்கள்.',
  ],
  files: [
    'Sales export',
    'Mon,30',
    'Mon,30 → Mon + 30|day = Mon     cups = 30|day → Mon',
    'நாளுக்குப் பதில் கப் எண்ணிக்கையைக் காட்டுங்கள்.',
  ],
  comments: [
    'Morning menu',
    'Tea   ₹12',
    '# → note for staff|Tea 12',
    'காலை விலையைப் பதினைந்து ரூபாயாக மாற்றுங்கள்.',
  ],
  variables: [
    'Tea counter',
    '3 cups • ₹12 each',
    'cups → 3|price → ₹12|3 × 12 → total|total → 36',
    'ஐந்து கப் என்றால் எவ்வளவு? முதல் வரியை மட்டும் மாற்றி இயக்குங்கள்.',
  ],
  types: [
    'Two bills',
    '"12" + "12" → "1212"',
    'text → "12"|int("12") → 12|12 + 12 = 24',
    'ஒரு கப் பத்தொன்பது ரூபாய் என்றால் இரண்டு கப்புக்கு எவ்வளவு?',
  ],
  arithmetic: [
    'Share the snacks',
    '10 snacks • 3 people',
    '10 snacks|3 people|10 = 3 × 3 + 1',
    'பதினான்கு வடைகளை மூன்று பேருக்குப் பகிர்ந்து மீதியைக் கண்டுபிடியுங்கள்.',
  ],
  receipts: [
    'Receipt printer',
    '3 cups at ₹12',
    'cups → 3|Total ₹36',
    'எட்டு கப்புக்கான ரசீதை உருவாக்கிப் பாருங்கள்.',
  ],
  input: [
    'Order entry',
    'Input box → 3',
    '"3" → text|int("3") → 3|3 × 12 = 36',
    'எண்ணிக்கை மூன்றாகவே இருக்கட்டும். விலையைப் பதினான்காக மாற்றுங்கள்.',
  ],
  strings: [
    'Clean the menu',
    '"  TeA  "  •  "tea"',
    '"  TeA  "|"TeA" → "tea"|tea',
    'இப்போது காபி என்ற சொல்லிலும் இதே மாற்றத்தைச் செய்யுங்கள்.',
  ],
  'git-history': [
    'Menu revision',
    'Tea ₹12 → ₹14',
    'Compare two versions|Before   Tea 12|After   Tea 14|− Tea 12     + Tea 14',
    'புதிய விலை பதினாறு என்றால் எந்த வரி மாறும்?',
  ],
  growth: [
    'Weekly sales',
    'Last week 40 • Today 50',
    'Base → 40|Gain → 50 − 40 = 10|10 ÷ 40 × 100 = 25%',
    'விற்பனை அறுபது கப் ஆக இருந்தால் வளர்ச்சி என்ன?',
  ],
  vectors: [
    'Two-item bill',
    'Tea ₹12 • Snack ₹8',
    '2 teas + 3 snacks|[12, 8] • same order|24 + 24 = 48',
    'நான்கு டீ, மூன்று வடை என்றால் மொத்தம் எவ்வளவு?',
  ],
  probability: [
    'Lucky draw',
    '2 tea slips • 3 coffee slips',
    'Tea × 2|Coffee × 3|2 ÷ (2 + 3) = 0.4',
    'இன்னொரு டீ சீட்டைச் சேர்த்தால் இரண்டுக்கும் சம வாய்ப்பு வருமா?',
  ],
  'excel-sales': [
    'Sales • row 2',
    '=E2*F2*(1-G2)',
    'E2 → 1 laptop|F2 → ₹52,000|G2 → 5% = 0.05|H2 → ₹49,400',
    'தள்ளுபடியைப் பத்து சதவீதமாக மாற்றி மீண்டும் கணக்கிடுங்கள்.',
  ],
  'power-bi': [
    'Sales report',
    'Margin = DIVIDE(SUM(Sales[Profit]), SUM(Sales[Sales]))',
    'Sales → 100 + 300|Profit → 20 + 20|40 ÷ 400 = 10%',
    'பெரிய ஆர்டரின் லாபத்தை அறுபதாக மாற்றுங்கள். மொத்த விகிதம் என்ன?',
  ],
  'sql-filter': [
    'Weekly orders',
    'Mon 30   Tue 50   Wed 20   Thu 40',
    'day • cups|sales → 4 rows|Tue 50   Thu 40|50 then 40',
    'முப்பது கப்பிலிருந்து சேர்த்தால் திங்கட்கிழமை வருமா?',
  ],
  'sql-total': [
    'Daily takings',
    '30 + 50 + 20 + 40 cups',
    'SUM(cups × price)|sales → 4 rows|140 × 12 = ₹1,680',
    'நாற்பது கப் அல்லது அதற்கு மேல் விற்ற நாட்களின் வருமானம் மட்டும் எவ்வளவு?',
  ],
  pandas: [
    'Busy days',
    'Mon 30   Tue 50   Wed 20',
    'pandas → pd|3 rows × 2 columns|max 50 → row 1|row 1 → Tue',
    'குறைவாக விற்ற நாளைக் கண்டுபிடியுங்கள்.',
  ],
  conversion: [
    'Store visitors',
    '100 visitors • 12 buyers',
    '100 eligible|12 purchased|12 ÷ 100 = 12%',
    'வாங்கியவர்கள் பன்னிரண்டு. வந்தவர்கள் இருநூறு என்றால் என்ன மாறும்?',
  ],
  missing: [
    'Customer bills',
    '₹30     ?     ₹50     ₹100',
    'Table tools → pandas|30    ?    50    100|0 + 1 + 0 + 0 = 1|30   [50]   100|? → 50|30   50   50   100|Missing → 0',
    'ஐம்பதை எழுபதாக மாற்றுங்கள். காலி இடத்தில் இப்போது என்ன வரும்?',
  ],
  outliers: [
    'Plan charges',
    '30   40   50   60   200',
    'Inspect before editing|30   40   50   60   200|Q1 = 40    Q3 = 60|60 − 40 = 20|10 ≤ x ≤ 90|Review ₹200',
    'இருநூறுக்குப் பதிலாகத் தொண்ணூறு வைத்து மீண்டும் சோதியுங்கள்.',
  ],
  scaling: [
    'Two payments',
    'Cash ₹20   Card ₹40',
    'Read the columns|Fit a numeric scale|cash 20   card 40|cash → [1, 0]|mean 30   spread 10|(30 − 30) ÷ 10 = 0',
    'புதிய தொகை ஐம்பது என்றால் மதிப்பு என்ன வரும்?',
  ],
  validation: [
    'Forecast audit',
    'Actual 52, 56 • Predicted 50, 60',
    'Straight line|MAE   RMSE   R²|y = 10 × x|Keep 52 and 56 hidden|5 → 50    6 → 60|(2 + 4) ÷ 2 = 3|√((4 + 16) ÷ 2) = 3.16|1 − 20 ÷ 8 = −1.5',
    'உண்மை விடைகளை ஐம்பது, அறுபது என்று மாற்றினால் மூன்று அளவுகளும் எப்படி மாறும்?',
  ],
  classification: [
    'Cancellation alerts',
    '10 left • 7 flagged',
    'Found 7|Missed 3|7 ÷ 10 = 70%',
    'கண்டுபிடித்தது ஏழு, தவறவிட்டது ஏழு என்று மாற்றிப் பாருங்கள்.',
  ],
  basket: [
    'Shop baskets',
    'Tea + vada • Tea • Vada • Coffee',
    '4 receipts|2 tea baskets|1 ÷ 2 = 50%',
    'டீ மட்டும் உள்ள ரசீதில் வடையையும் சேர்த்துப் பாருங்கள்.',
  ],
  gradient: [
    'Train a single weight',
    'Start 2 • Goal 6',
    'w = 2|target = 6|2 × (2 − 6) = −8|2 − 0.25 × (−8) = 4',
    'கற்றல் வேகத்தை அரையாக மாற்றினால் ஒரே அடியில் இலக்கை அடைய முடியுமா?',
  ],
  tokens: [
    'Review analysis',
    'நல்ல டீ நல்ல விலை',
    'நல்ல டீ நல்ல விலை|நல்ல • டீ • நல்ல • விலை|நல்ல × 2',
    'இப்போது டீ என்ற சொல் எத்தனை முறை வந்திருக்கிறது என்று எண்ணுங்கள்.',
  ],
  edges: [
    'Image inspection',
    '10    10    90    90',
    '10    10    90    90|0    +80    0|Edge → centre',
    'எல்லாப் புள்ளிகளுக்கும் ஒரே ஒளியளவு கொடுத்துப் பாருங்கள்.',
  ],
  generation: [
    'Menu autocomplete',
    'Order …',
    'tea 3    coffee 2|3 > 2 → tea|Order tea',
    'காபி அதிக முறை வந்ததாக மாற்றுங்கள். அடுத்த சொல் என்ன?',
  ],
  attention: [
    'Two context clues',
    'Weights 75% and 25%',
    '0.75 + 0.25 = 1|4    12|3 + 3 = 6',
    'இரண்டு சொற்களுக்கும் சமமான கவனம் கொடுத்துப் பாருங்கள்.',
  ],
  schema: [
    'Check an AI reply',
    '{"cups": 3}',
    'JSON → object|cups → 3|One key • integer|3 ≥ 0 → True',
    'எண்ணிக்கையை எதிர்மறையாக மாற்றினால் சோதனை அதைக் கண்டுபிடிக்கிறதா?',
  ],
  retrieve: [
    'Menu assistant',
    'A Tea ₹12    B Coffee ₹18',
    'A [1,0]    B [0,1]|Tea → [1,0]|A scores 1    B scores 0|A • Tea ₹12',
    'இப்போது காபி விலைக்கான ஆதாரத்தைத் தேடுங்கள்.',
  ],
  approval: [
    'Order assistant',
    'Request → Approval → Tool',
    'Order requested|Approved? No|Gate closed|wait',
    'வாடிக்கையாளர் சம்மதித்தால் என்ன நடக்கும் என்று சோதியுங்கள்.',
  ],
  'mcp-tools': [
    'Menu tool',
    'Lookup → Validate → Price',
    'item = tea|Tea 12   Coffee 18|item is text → valid|₹12',
    'பட்டியலில் இல்லாத பழச்சாறின் விலையைக் கேட்டுப் பாருங்கள்.',
  ],
  latency: [
    'Service response time',
    '80   70   110   75   250 ms',
    'Round rank up|70   75   80   110   250|ceil(0.95 × 5) = 5|p95 → 250 ms',
    'கடைசி நேரத்தை நூறாகக் குறைத்தால் புதிய அதிகபட்சம் என்ன?',
  ],
  drift: [
    'Monitor demand',
    'Old 2, 3, 4 • New 4, 5, 6',
    'Compare averages|Mean → 3|Mean → 5|5 − 3 = 2',
    'புதிய எண்களை ஒன்று, மூன்று, ஐந்து என்று மாற்றுங்கள். சராசரி மட்டுமே போதுமா?',
  ],
  grounding: [
    'Review an assistant',
    'Four claims • one unsupported',
    'Yes   Yes   No   Yes|3 ÷ 4 = 75%',
    'சான்றில்லாத கூற்றைச் சரிசெய்த பிறகு எல்லாவற்றையும் மீண்டும் மதிப்பிடுங்கள்.',
  ],
  baseline: [
    'Staff planning',
    '30   50   20   40',
    '4 days → 3 forecasts|20   30   20|70 ÷ 3 ≈ 23.33',
    'கடைசி நாள் இருபது என மாற்றி மீண்டும் பிழையைக் கண்டுபிடியுங்கள்.',
  ],
  impact: [
    'Portfolio evidence',
    'Error fell from 10 to 8',
    'Baseline 10|Model 8|(10 − 8) ÷ 10 = 20%',
    'புதிய பிழை ஏழாக இருந்தால் குறைவு எத்தனை சதவீதம்?',
  ],
  'agent-rollout': [
    'Release an ordering agent',
    'Trial → Safety check → Decision',
    'Canary batch|Unauthorised calls → 1|Zero allowed|rollback',
    'அனுமதியில்லாத அழைப்பைத் தடுத்து மறுபடியும் சோதியுங்கள்.',
  ],
}
const first = [
  [
    'story',
    'The first customer',
    'A tea stall is opening. Picture a small display by the till. We want the first customer to see a greeting. What instruction would you give the screen?',
    'வணக்கம். நம்ம டீ கடைக்கு முதல் வாடிக்கையாளர் வருகிறார். பணம் செலுத்தும் இடத்தில் ஒரு சிறிய திரை இருக்கு. அதில் வணக்கம் என்று காட்ட வேண்டும். அதை எப்படிச் செய்வது?',
    'Tea stall  •  Open',
  ],
  [
    'concept',
    'Choose the action',
    'In Python, print means show a value in the output area. It does not send paper to a printer. Type the word print in lowercase.',
    'பைத்தானில் பிரிண்ட் என்பது ஒரு மதிப்பைத் திரையில் காட்டும் கட்டளை. காகிதத்தில் அச்சிட வேண்டியதில்லை. முதலில் பிரிண்ட் என்று சிறிய ஆங்கில எழுத்துகளில் எழுதுவோம்.',
    'print',
  ],
  [
    'concept',
    'Choose the input',
    'Look at the two round brackets. They hold what we give to the function. Keep them together for now. Next we will put a message inside.',
    'இந்த இரண்டு வட்ட அடைப்புக் குறிகளைப் பாருங்கள். நாம் கொடுக்கும் தகவலை இவற்றுக்கு நடுவில் வைக்க வேண்டும். இப்போது நடுவில் ஒரு செய்தியை எழுதுவோம்.',
    'print()',
  ],
  [
    'concept',
    'Mark the text',
    'Type Vanakkam between two straight quotes. The quotes tell Python these letters are text. A piece of text like this is called a string. Leave out the quotes and Python looks for a name instead.',
    'நடுவில் வணக்கம் என்று ஆங்கில எழுத்துகளில் எழுதுங்கள். இருபுறமும் இரட்டை மேற்கோள் குறிகளை வையுங்கள். இது ஒரு சொல் என்று பைத்தானுக்குத் தெரியும். இந்த எழுத்துத் தொடருக்குப் பெயர் ஸ்ட்ரிங். குறிகள் இல்லாவிட்டால் ஒரு பெயரைத் தேடும்.',
    '"Vanakkam"',
  ],
  [
    'line',
    'Read it together',
    'Read the whole instruction from left to right. Show this message. Look at the editor beside the lesson. Can you find the opening quote and the closing quote?',
    'இப்போ முழு வரியையும் சேர்த்துப் படிப்போம். இந்தச் செய்தியைக் காட்டு என்பதுதான் பொருள். பக்கத்தில் இருக்கும் நிரலில் தொடக்கத்திலும் முடிவிலும் மேற்கோள் குறிகள் உள்ளதா என்று பாருங்கள்.',
    'print("Vanakkam")',
    0,
  ],
  [
    'predict',
    'Before running',
    'Pause and predict. Will the customer see the brackets or quotes? Press Run code in the editor. Compare your output with the display.',
    'ஓர் நிமிடம் யோசித்துப் பாருங்கள். வாடிக்கையாளருக்கு அடைப்புக் குறிகளும் தெரியுமா? இப்போது நிரலை இயக்குங்கள். உங்கள் விடையைத் திரையுடன் ஒப்பிடுங்கள்.',
    'What will appear?',
  ],
  [
    'output',
    'Read the output',
    'We see just the message. The quotes and brackets were instructions for Python. You have written a program that takes a message and displays it.',
    'வணக்கம் என்ற செய்தி மட்டும் வந்திருக்கு. அடைப்புக் குறிகளும் மேற்கோள் குறிகளும் பைத்தானுக்கான வழிகாட்டுதல்கள். இதுதான் நீங்கள் எழுதிய முதல் நிரல்.',
    'Vanakkam',
  ],
  [
    'try',
    'Your turn',
    'Meena is the next customer. Keep the function and brackets. Change only the message to Vanakkam Meena. Run it again. If you get an error, check both quotes first.',
    'அடுத்து மீனா வருகிறார். கட்டளையையும் அடைப்புக் குறிகளையும் அப்படியே விட்டு வணக்கம் மீனா என்று செய்தியை மட்டும் மாற்றுங்கள். மறுபடியும் இயக்குங்கள். பிழை வந்தால் இரண்டு மேற்கோள் குறிகளையும் சரிபாருங்கள்.',
    'Vanakkam → Vanakkam Meena',
  ],
]
const results = {
  'first-steps': [
    'The display shows thirty six. That is the whole bill, not the price per cup.',
    'திரையில் முப்பத்தாறு வந்ததா? இது மூன்று டீக்கான மொத்தத் தொகை. ஒரு டீயின் விலை பன்னிரண்டு ரூபாய்தான்.',
  ],
  files: [
    'Mon is the day. Thirty was saved separately, so it did not appear with the day.',
    'முதல் பகுதியான திங்கட்கிழமை மட்டும் தெரிகிறது. முப்பது என்ற எண் இரண்டாவது பெயரில் இன்னும் இருக்கிறது.',
  ],
  comments: [
    'Only Tea and twelve appear. The first line stays in the file for the next person who reads it.',
    'டீ பன்னிரண்டு என்று மட்டும் வந்தது. முதல் வரி நிரலைப் படிப்பவருக்கான குறிப்பு என்பதால் திரையில் வரவில்லை.',
  ],
  variables: [
    'Thirty six is the value of total. Python worked it out when it reached the multiplication line.',
    'முப்பத்தாறு ரூபாய் வந்தது. மூன்றாவது வரியிலேயே கணக்கு முடிந்துவிட்டது. நான்காவது வரி அதை நமக்குக் காட்டியது.',
  ],
  types: [
    'Twenty four means we added two numbers. If we had joined the original text instead, twelve would appear twice in a row.',
    'விடை இருபத்தி நான்கு. எண்களாக மாற்றியதால் கூட்டல் நடந்தது. உரையாகவே வைத்திருந்தால் பன்னிரண்டு இரண்டு முறை அடுத்தடுத்து வந்திருக்கும்.',
  ],
  arithmetic: [
    'Read the three as snacks per person and the one as a leftover. Three times three plus one gives back ten.',
    'மூன்று என்பது ஒருவருக்குக் கிடைக்கும் பங்கு. ஒன்று என்பது மீதி. மூன்று மடங்கு மூன்றுடன் ஒன்றைக் கூட்டினால் பத்து சரியாக வருகிறதா?',
  ],
  receipts: [
    'The customer sees a label and thirty six rupees. The formula stays inside the program.',
    'ரசீதில் மொத்தம் முப்பத்தாறு ரூபாய் எனத் தெரிகிறது. எப்படிக் கணக்கிட்டோம் என்ற நிரல் வாடிக்கையாளருக்குத் தெரியாது.',
  ],
  input: [
    'For an input of three we get thirty six rupees. The same program works for another order without editing the source.',
    'மூன்று எனக் கொடுத்தால் முப்பத்தாறு வரும். அடுத்தவருக்கு வேறு எண்ணிக்கையை உள்ளிடலாம். நிரலை மாற்ற வேண்டியதில்லை.',
  ],
  strings: [
    'We now have the three lowercase letters in tea. Extra spaces would make identical orders look different when grouped.',
    'டீ என்ற பெயர் சிறிய ஆங்கில எழுத்துகளில் வந்துவிட்டது. ஒரே பொருளை விற்பனை அறிக்கையில் இரண்டு முறை பிரித்துக் காட்டாமல் இது உதவும்.',
  ],
  'git-history': [
    'The old price was twelve. The new one is fourteen. These signs describe a change, not a subtraction to run.',
    'பழைய விலை பன்னிரண்டு. புதிய விலை பதினான்கு. இங்கே குறிகள் மாற்றம் நடந்த இடத்தைக் காட்டுகின்றன.',
  ],
  growth: [
    'Twenty five means a twenty five percent increase. We sold ten extra cups, a quarter of the original forty.',
    'பத்து கப் கூடுதலாக விற்றோம். அது பழைய நாற்பதில் கால் பங்கு. அதனால் வளர்ச்சி இருபத்தைந்து சதவீதம்.',
  ],
  vectors: [
    'Each product contributes twenty four rupees. Together that is forty eight. Check that every quantity matches its own price.',
    'இரண்டு பொருட்களுக்கும் தனித்தனியாக இருபத்தி நான்கு ரூபாய். இரண்டையும் சேர்த்தால் நாற்பத்தெட்டு ரூபாய்.',
  ],
  probability: [
    'Zero point four is forty percent. It describes one random draw. It does not promise exactly four teas in the next ten draws.',
    'பூஜ்ஜியம் புள்ளி நான்கு என்பது நாற்பது சதவீத வாய்ப்பு. பத்து முறை எடுத்தால் கட்டாயம் நான்கு முறை டீ வரும் என்று பொருள் இல்லை.',
  ],
  'excel-sales': [
    'The net sale is forty nine thousand four hundred rupees. Subtract the discount of two thousand six hundred from the full price to check cell H two.',
    'ஐம்பத்திரண்டு ஆயிரத்தில் இரண்டாயிரத்து அறுநூறு கழித்தோம். நாற்பத்தொன்பதாயிரத்து நானூறு ரூபாய் வந்தது. இதே தொகை எச் இரண்டு அறையில் இருக்கிறதா?',
  ],
  'power-bi': [
    'Zero point one is ten percent. Out of every hundred rupees earned in sales, ten rupees are profit across this selection.',
    'பூஜ்ஜியம் புள்ளி ஒன்று என்பது பத்து சதவீதம். தேர்வு செய்த விற்பனையில் நூறு ரூபாய்க்குப் பத்து ரூபாய் லாபம்.',
  ],
  'sql-filter': [
    'We have Tuesday with fifty cups and Thursday with forty. Thursday stays because our condition includes equality.',
    'செவ்வாயன்று ஐம்பது கப். வியாழனன்று நாற்பது கப். நாற்பதற்குச் சமமாக இருந்தாலும் எடுக்கச் சொன்னதால் வியாழனும் வந்தது.',
  ],
  'sql-total': [
    'All four days qualify. One hundred and forty cups at twelve rupees each gives revenue of one thousand six hundred and eighty rupees.',
    'நான்கு நாட்களும் சேர்த்து நூற்று நாற்பது கப். பன்னிரண்டால் பெருக்கினால் ஆயிரத்து அறுநூற்று எண்பது ரூபாய்.',
  ],
  pandas: [
    'Tuesday is the busiest day. We used the index of the maximum to retrieve a day name rather than returning the number fifty.',
    'செவ்வாய்க்கிழமைதான் அதிக விற்பனை. ஐம்பது என்பது எண்ணிக்கை. அதே வரியில் உள்ள நாளை எடுத்ததால் நாள் மட்டும் தெரிகிறது.',
  ],
  conversion: [
    'Twelve percent tells us twelve in every hundred visitors bought something in this sample.',
    'இங்கே வந்த நூறு பேரில் பன்னிரண்டு பேர் வாங்கியுள்ளனர். வாங்கிய விகிதம் பன்னிரண்டு சதவீதம்.',
  ],
  missing: [
    'The first one means one blank. The list shows fifty in its place. The final zero means there are no blanks left. Fifty is an estimate.',
    'முதல் ஒன்று காலி இடங்களின் எண்ணிக்கை. அடுத்த வரியில் அந்த இடத்தில் ஐம்பது. கடைசி பூஜ்ஜியம் என்பது காலி இடம் இல்லை என்று பொருள். ஐம்பது உண்மையான கட்டணம் என்று உறுதியாகச் சொல்ல முடியாது.',
  ],
  outliers: [
    'Two hundred is the only charge outside the fences. Flag it for review and check the original receipt.',
    'இருநூறு மட்டும் மேல் எல்லையான தொண்ணூறைத் தாண்டுகிறது. இதை நீக்குவதற்கு முன் ரசீதில் உள்ள தொகையைப் பாருங்கள்.',
  ],
  scaling: [
    'The list marks the first payment as cash. The final zero says that thirty is exactly the training mean. It does not mean the order was free.',
    'முதல் பட்டியலில் ஒன்று என்பது ரொக்கப் பணம். அடுத்த வரியில் பூஜ்ஜியம் என்பது சராசரியிலிருந்து விலகல் இல்லை என்பதைக் காட்டுகிறது. கட்டணம் பூஜ்ஜியம் என்ற பொருள் இல்லை.',
  ],
  validation: [
    'The average absolute error is three. Larger misses matter more for the root mean squared error of three point one six. Negative R squared means the test mean was closer on these two cases.',
    'சராசரிப் பிழை மூன்று. பெரிய பிழைக்கு அதிக எடை கொடுத்தால் மூன்று புள்ளி ஒன்று ஆறு. கடைசி மதிப்பு எதிர்மறை. இந்த இரண்டு பதிவுகளில் மட்டும் சராசரி கணிப்பே சிறப்பாக இருந்தது.',
  ],
  classification: [
    'Recall is seventy percent. We still missed three real cases, so ask what those misses cost before choosing this model.',
    'எழுபது சதவீதம் பேரைக் கண்டுபிடித்தோம். மீதமுள்ள மூன்று பேரைத் தவறவிட்டதால் என்ன இழப்பு ஏற்படும் என்று அடுத்து பார்க்க வேண்டும்.',
  ],
  basket: [
    'Zero point five means half the tea orders include a snack. The vada appears on half of all receipts too, so tea gives no extra signal here.',
    'டீ வாங்கியவர்களில் பாதிப் பேர் வடை வாங்கியுள்ளனர். மொத்த ரசீதுகளிலும் பாதியில் வடை உள்ளது. டீ வாங்கினால் வடை அதிகமாக வாங்குவார்கள் என்று சொல்ல முடியாது.',
  ],
  gradient: [
    'The new weight is four. Its distance from six fell from four to two, so this update moved us closer.',
    'புதிய மதிப்பு நான்கு. இலக்கான ஆறுக்கு முன்பு நான்கு தூரம் இருந்தது. இப்போது இரண்டு மட்டுமே.',
  ],
  tokens: [
    'The word meaning good occurs twice. A count alone cannot explain the full opinion in the review.',
    'நல்ல என்ற சொல் இரண்டு முறை வருகிறது. சொற்களை எண்ணுவது மட்டும் முழுக் கருத்தையும் புரிந்துகொள்ளப் போதாது.',
  ],
  edges: [
    'Zero, eighty, zero. Only the middle pair changes brightness. That is where this row has an edge.',
    'முதல் ஜோடியிலும் கடைசி ஜோடியிலும் மாற்றம் இல்லை. நடுவில் எண்பது அளவு மாற்றம். அந்த இடத்தில்தான் படத்தின் விளிம்பு இருக்கிறது.',
  ],
  generation: [
    'The phrase ends with tea because it was the most frequent candidate. We have chosen a continuation, not placed an order.',
    'அதிக முறை வந்ததால் டீ என்ற சொல்லைத் தேர்ந்தெடுத்தோம். வாக்கியம் மட்டுமே உருவானது. உண்மையில் ஆர்டர் போகவில்லை.',
  ],
  attention: [
    'The weighted result is six, closer to four because it was given a larger share of attention.',
    'விடை ஆறு. நான்குக்கு அதிக எடை கொடுத்ததால் விடையும் அதற்கு அருகில் வந்தது.',
  ],
  schema: [
    'True means the reply passed the format and range checks. We still need evidence that the customer actually requested three cups.',
    'சரி என்ற விடை வடிவமும் எண்ணும் பொருந்தியதைக் காட்டுகிறது. வாடிக்கையாளர் உண்மையில் மூன்று கேட்டாரா என்பதைத் தனியாகச் சரிபார்க்க வேண்டும்.',
  ],
  retrieve: [
    'The result names source A and the tea price of twelve rupees. A reader can check the answer against that menu entry.',
    'முதல் குறிப்பில் டீ விலை பன்னிரண்டு ரூபாய் என்று இருக்கிறது. விடையுடன் ஆதாரமும் வந்ததால் மீண்டும் பார்த்துச் சரிபார்க்க முடிகிறது.',
  ],
  approval: [
    'The state is wait. The order exists but no permission was given. The next step is to ask the person who can approve it.',
    'காத்திரு என்று வந்துள்ளது. ஆர்டர் கேட்டது மட்டும் போதாது. அனுமதி தரும் நபரிடம் அடுத்து கேட்க வேண்டும்.',
  ],
  'mcp-tools': [
    'Twelve is the price returned by our local menu example. This tests the input contract without connecting to a live server.',
    'பட்டியலிலிருந்து டீ விலை பன்னிரண்டு கிடைத்தது. வெளிச் சேவையுடன் இணையாமல் உள்ளீட்டின் வடிவத்தை மட்டும் இங்கே சோதித்தோம்.',
  ],
  latency: [
    'Two hundred and fifty milliseconds is the slowest response. With only five observations the nearest rank method picks the maximum.',
    'ஐந்து பதிவுகளில் அதிக நேரம் எடுத்தது இருநூற்று ஐம்பது மில்லி விநாடி. மிகக் குறைந்த பதிவுகளால் இங்கே கடைசி மதிப்பே வந்தது.',
  ],
  'agent-rollout': [
    'Roll back. The second call ran without permission. Restore the previous version, check that order and fix the gate before the next trial.',
    'பழைய பதிப்புக்குத் திரும்புங்கள். இரண்டாவது அழைப்பு அனுமதி இல்லாமல் நடந்தது. அந்த ஆர்டரைச் சரிபார்த்து பிழையைச் சரிசெய்த பிறகே அடுத்த சோதனை.',
  ],
  drift: [
    'The recent average is two units higher. Check that units have not changed and measure current prediction errors before retraining.',
    'புதிய சராசரி இரண்டு அதிகம். அளவிடும் அலகு மாறியதா என்று பார்த்து, கணிப்பின் பிழையையும் அளந்த பிறகே மறுபயிற்சி பற்றி முடிவு செய்யுங்கள்.',
  ],
  grounding: [
    'Seventy five percent of the claims have support. Locate the third claim, find a source for it or remove it.',
    'எழுபத்தைந்து சதவீதக் கூற்றுகளுக்கு ஆதாரம் உள்ளது. மூன்றாவது கூற்றுக்கு ஆதாரம் தேடுங்கள். கிடைக்காவிட்டால் நீக்குங்கள்.',
  ],
  baseline: [
    'Our simple forecast misses by about twenty three cups on average. Compare any new forecast on the same three days.',
    'சராசரியாக சுமார் இருபத்து மூன்று கப் வித்தியாசம். புதிய கணிப்பு இதைவிடச் சிறப்பானதா என்பதை அதே மூன்று நாட்களில் ஒப்பிட்டுப் பாருங்கள்.',
  ],
  impact: [
    'Error dropped by twenty percent relative to the old error. That does not mean sales or profits grew by twenty percent.',
    'பழைய பிழையுடன் ஒப்பிட்டால் இருபது சதவீதம் குறைந்தது. விற்பனையோ லாபமோ இருபது சதவீதம் உயர்ந்தது என்று சொல்லக் கூடாது.',
  ],
}

export function scenes(l) {
  if (l.retail) return l.sequence
  if (l.slug === 'print') return first
  const [scene, visual, values, task] = l.film
    ? [l.group, l.film.visual, l.boards.join('|'), l.film.taskTa]
    : boards[l.slug]
  const states = values.split('|')
  const steps = linesFor(l)
  if (l.steps.length !== states.length || steps.length !== states.length) throw Error(l.slug)
  return [
    ['story', scene, l.question + ' ' + l.explain, l.tamil, visual],
    ...l.steps.map((text, n) => ['line', 'Line ' + (n + 1), text, steps[n], states[n], n]),
    [
      'predict',
      'Pause & predict',
      'Before you run this, read the last line. Predict the result. Now run the example in the editor and compare.',
      'கடைசி வரியைப் பார்த்து என்ன விடை வரும் என்று யோசித்துப் பாருங்கள். இப்போது நீங்களே இயக்கி விடையை ஒப்பிடுங்கள்.',
      l.source.split('\n').at(-1),
    ],
    [
      'output',
      'Check the result',
      ...(l.film ? [l.film.resultEn, l.film.resultTa] : results[l.slug]),
      l.expected,
    ],
    [
      'try',
      'Your turn',
      l.task + ' Change just one thing, then explain why the output changed.',
      task,
      l.task,
    ],
  ]
}

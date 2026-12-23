import { forecast } from './field/forecast.mjs'
import { retail } from './retail/catalog.mjs'
import query from './field/query.mjs'
import relations from './field/relations.mjs'
import windows from './field/windows.mjs'
import release from './field/release.mjs'
import core from './python/core.mjs'
import numpy from './python/numpy.mjs'
import pandas from './python/pandas.mjs'
import charts from './python/charts.mjs'
// Challenge replacements also generate worked solutions. Every output is regression tested.
export const lessons = []
function lab(
  course,
  slug,
  title,
  question,
  explain,
  tamil,
  source,
  steps,
  expected,
  task,
  from,
  to,
  target,
  trap,
  quiz,
  choices,
  answer,
  reason,
  video = '',
  mins = 10,
) {
  lessons.push({
    course,
    slug,
    title,
    question,
    explain,
    tamil,
    source,
    steps: steps.split('|'),
    expected: String(expected),
    task,
    from,
    to,
    target: String(target),
    trap,
    quiz,
    choices: choices.split('|'),
    answer,
    reason,
    video,
    mins,
    sql: course === '07',
    solution: source.replace(from, to),
  })
}
lab(
  '01',
  'first-steps',
  'From a click to an answer',
  'How does a computer print a bill?',
  'Think of a shop counter. The keyboard sends a quantity in. The processor follows instructions using working memory (RAM). The display shows the result. A saved file on storage survives a restart. This playground runs Python in your browser. Click Run code and read the output below.',
  'கடையில் எத்தனை டீ என்று கேட்போம். அதுதான் உள்ளீடு. கணினி நாம் சொன்ன வரிசையில் கணக்கிட்டு, விடையைத் திரையில் காட்டும். Run code பொத்தானை அழுத்திப் பாருங்கள்.',
  `print(3 * 12)`,
  'Calculate three lots of ₹12. The star means multiply. print shows the result.',
  36,
  'A fourth customer arrives. Print the new total.',
  '3',
  '4',
  48,
  'The letter x is a name in Python. Use * for multiplication.',
  'What keeps a saved bill after shutdown?',
  'RAM|A file on storage|The keyboard',
  1,
  'RAM holds working values while the computer runs. Save the file for later.',
  'ai16',
  5,
)
lab(
  '01',
  'files',
  'Files, folders & CSV',
  'Where is my sales sheet?',
  'A folder groups files like a labelled drawer. A path tells you which drawer and file to open. In a CSV file each line is a row and commas separate fields. Download the sample, open it as text and compare it with this miniature copy.',
  'கோப்புறை ஒரு அலமாரி போல. sales.csv என்ற கோப்பில் ஒவ்வொரு வரியும் ஒரு நாள் விற்பனை. முதல் வரியில் தலைப்புகள் இருக்கும். காற்புள்ளி இரண்டு மதிப்புகளைப் பிரிக்கிறது.',
  `row = "Mon,30"
day, cups = row.split(",")
print(day)`,
  'Copy one line of the file.|Separate this simple line into two fields at the comma.|Display the first field.',
  'Mon',
  'Read the cup count instead.',
  'print(day)',
  'print(cups)',
  '30',
  'A comma inside quotes is special. Use a CSV reader for real files.',
  'How many data rows are in a five-line CSV with one header and no line breaks inside fields?',
  '5|6|4',
  2,
  'Remove the heading before counting observations.',
  'py34',
)
lab(
  '02',
  'print',
  'Your first Python program',
  'How do we greet a customer?',
  'Python reads instructions from top to bottom. Text in quotes is called a string. The print function writes it to the screen. Try predicting the result before running the code.',
  'திரையில் வணக்கம் என்று காட்ட வேண்டும். இரட்டை மேற்கோளுக்குள் வார்த்தையை எழுதி print மூலம் காட்டலாம். மேற்கோள் குறிகள் விடையில் தெரியாது.',
  'print("Vanakkam")',
  'Pass the greeting to print inside its parentheses.',
  'Vanakkam',
  'Greet Meena by name.',
  'Vanakkam',
  'Vanakkam Meena',
  'Vanakkam Meena',
  'Use matching straight quotes on both sides.',
  'Which line prints the word Tea?',
  'print("Tea")|print(Tea)|"print(Tea)"',
  0,
  'Quotes mark the text. Without them Python looks up a name.',
  'py01',
  5,
)
lab(
  '02',
  'comments',
  'Comments & print',
  'Can we leave a note for the next shift?',
  'Use a comment to explain why a rule exists. Python ignores text after # outside a string. A comma in print puts a space between values.',
  'அடுத்தவருக்கு ஒரு குறிப்பு எழுத # பயன்படுத்தலாம். அந்தக் குறிப்பை Python இயக்காது. print உள்ளே காற்புள்ளி வைத்தால் இரு மதிப்புகளுக்கு இடையில் இடைவெளி வரும்.',
  `# Morning price in rupees
print("Tea", 12)`,
  'Record why this price applies.|Display a label and a number on one line.',
  'Tea 12',
  'Update the morning price to ₹15.',
  '12',
  '15',
  'Tea 15',
  'Removing # makes Python try to run the note.',
  'What does print("#") display?',
  'Nothing|#|An error',
  1,
  'Inside quotes the symbol is part of the text.',
  'py02',
  6,
)
lab(
  '02',
  'variables',
  'Using variables',
  'How much for three cups of tea?',
  'A variable is a name for a value. Use cups for the number of cups and price for the cost of one cup. Python calculates the right side of = first and stores the result under the name on the left.',
  'ஒரு மதிப்புக்கு நாம் வைக்கும் பெயர்தான் மாறி. இங்கே cups என்பது கப்களின் எண்ணிக்கையையும் price என்பது ஒரு கப் தேநீரின் விலையையும் குறிக்கும். மூன்று கப் வாங்கினால் 3 × 12 = 36 ரூபாய்.',
  `cups = 3
price = 12
total = cups * price
print(total)`,
  'Remember 3 under the name cups.|One cup costs ₹12. Give that number the name price.|Look up both names. Multiply 3 by 12 and store 36 in total.|Display total. The value stays available after printing.',
  36,
  'Change cups to 5. How much should the customer pay?',
  'cups = 3',
  'cups = 5',
  60,
  'Writing "3" stores text. Multiplying that text by 12 repeats it twelve times.',
  'If price becomes 15 before line 3 and cups stays 3, what prints?',
  '36|18|45',
  2,
  'Python reads the current values when it reaches the multiplication. Three cups at ₹15 cost ₹45.',
  'py03',
  8,
)
lab(
  '02',
  'types',
  'Numbers & text',
  'Why does a receipt show 1212?',
  'The same digits can mean a label or a quantity. A string joins with another string. Convert digit text to an integer before doing arithmetic.',
  '“12” என்பது எழுத்து வடிவம். இரண்டு “12”ஐ இணைத்தால் 1212 வரும். கணக்கிட int மூலம் எண்ணாக மாற்றினால் 24 வரும்.',
  `text = "12"
price = int(text)
print(price + price)`,
  'Store digits as text.|Convert to a whole number.|Add the two numbers.',
  24,
  'Try two cups at ₹19.',
  '12',
  '19',
  38,
  'int("12.5") fails. Use float for fractional values.',
  'What does "3" + "4" produce?',
  '34 as text|7|12',
  0,
  'The + operation joins two strings end to end.',
  'py04',
)
lab(
  '02',
  'arithmetic',
  'Sharing a bill',
  'Can everyone get the same number?',
  'Floor division // counts how many full groups fit. Remainder % counts what is left. For positive numbers, groups times group size plus the leftover restores the total.',
  'பத்து வடைகளை மூன்று பேருக்குப் பகிர்ந்தால் ஆளுக்கு மூன்று கிடைக்கும். மீதம் ஒன்று. முழுப் பங்குக்கு //, மீதிக்கு % பயன்படுத்தலாம்.',
  `snacks = 10
people = 3
print(snacks // people, snacks % people)`,
  'Count the snacks.|Count the people.|Show the share and the remainder.',
  '3 1',
  'Divide fourteen snacks among the same people.',
  '10',
  '14',
  '4 2',
  'Check that people is above zero before dividing.',
  'Which operator finds leftovers?',
  '/|%|**',
  1,
  '14 = 4 × 3 + 2. The % operator returns 2.',
  'py05',
)
lab(
  '02',
  'receipts',
  'Formatting a receipt',
  'How do we mix a sentence with a number?',
  'An f-string is a template. Expressions inside braces are calculated when the string is made. The rest of the receipt stays the same.',
  'ரசீதில் தொகை மட்டும் மாறும். f என்ற எழுத்துடன் தொடங்கும் சரத்தில் சுருள் அடைப்புக்குள் கணக்கை எழுதினால் விடை அங்கே வரும்.',
  `cups = 3
print(f"Total ₹{cups * 12}")`,
  'Start with three cups.|Replace the expression in braces with its value.',
  'Total ₹36',
  'Format the receipt for eight cups.',
  '3',
  '8',
  'Total ₹96',
  'Without the f, braces appear literally.',
  'Where does an expression go in an f-string?',
  '[ ]|( )|{ }',
  2,
  'Braces mark the part Python evaluates.',
  'py06',
)
lab(
  '02',
  'input',
  'Taking input',
  'What if each customer orders a different quantity?',
  'input reads one line of text. In this lab the input field supplies that line. Keep the sample input at 3 for the exercise, then try your own order.',
  'ஒவ்வொருவரும் வெவ்வேறு எண்ணிக்கையில் வாங்குவார்கள். உள்ளீட்டுப் பெட்டியில் 3 கொடுங்கள். input பெறும் எழுத்தை எண்ணாக மாற்றி விலையுடன் பெருக்குவோம்.',
  `order = input()
cups = int(order)
print(cups * 12)`,
  'Read the supplied text.|Turn the digits into a number.|Charge ₹12 per cup.',
  36,
  'Raise the price to ₹14 with input 3.',
  '12',
  '14',
  42,
  'Entering three as a word raises ValueError. Enter digits.',
  'What type does input return?',
  'str|float|int',
  0,
  'Even a line of digits arrives as a string.',
  'py07',
)
lab(
  '02',
  'strings',
  'Cleaning text',
  'Are these orders for the same drink?',
  'A space or a capital letter can split a sales report into duplicate categories. Strip outer spaces and use one case before grouping labels.',
  'Tea, tea இரண்டுமே ஒரே பானம். தொடக்கத்திலும் முடிவிலும் உள்ள இடைவெளியை நீக்கி, சிறிய எழுத்துகளாக மாற்றினால் சரியாக எண்ணலாம்.',
  `drink = "  TeA "
clean = drink.strip().lower()
print(clean)`,
  'Save the messy label.|Remove outer spaces and convert to lowercase.|Verify the cleaned label.',
  'tea',
  'Clean the label “  CoFFee ” using the same rule.',
  'TeA',
  'CoFFee',
  'coffee',
  'Store the returned string. The original string stays unchanged.',
  'What does strip remove by default?',
  'All spaces|Outer whitespace|Digits',
  1,
  'Internal spaces in a multiword label remain.',
  'py08',
)
lessons.push(...core)
lab(
  '03',
  'git-history',
  'Reading a change',
  'What changed in yesterday’s price list?',
  'Git records snapshots called commits. In a terminal inside a practice folder, run git init, save menu.txt, then run git add menu.txt and git commit -m "Add menu". Edit the price and run git diff. The Python example shows the same before and after convention.',
  'பழைய விலை என்ன, புதிய விலை என்ன என்று ஒப்பிட Git உதவும். மாற்றத்தை add மூலம் தேர்ந்தெடுத்து commit மூலம் பதிவு செய்கிறோம். GitHub இல் ஒரு கிளையைப் பகிர்ந்து மதிப்பாய்வு கேட்கலாம்.',
  `from difflib import ndiff
old = ["Tea 12"]
new = ["Tea 14"]
print(*[s for s in ndiff(old, new) if s[0] in "+-"], sep=" / ")`,
  'Import a line comparison tool.|Set the original menu.|Change one line.|Show removed and added lines.',
  '- Tea 12 / + Tea 14',
  'Review a proposed price of 16.',
  '14',
  '16',
  '- Tea 12 / + Tea 16',
  'A commit stays local until you push the branch. Review the diff for private files first.',
  'Which command stages a file?',
  'git log|git status|git add',
  2,
  'Staging selects changes for the next commit.',
)
lab(
  '04a',
  'growth',
  'Percentage change',
  'Is ten more always the same growth?',
  'Find the change first. Divide by what you started with and multiply by 100. Ten extra sales on a base of 40 gives 25 percent. Ten extra on a base of 100 gives 10 percent.',
  'முதலில் வித்தியாசம் பாருங்கள். பழைய எண்ணிக்கையால் வகுத்து நூறால் பெருக்குங்கள். 40 இலிருந்து 50 ஆக உயர்ந்தால் 10 கூடுகிறது. வளர்ச்சி 25 சதவீதம்.',
  `before = 40
after = 50
print(100 * (after - before) / before)`,
  'Choose a baseline.|Count the new sales.|Calculate growth relative to the baseline.',
  '25.0',
  'Find growth if sales reach 60.',
  '50',
  '60',
  '50.0',
  'A zero baseline makes percentage growth undefined. Report the absolute increase.',
  'Which quantity belongs in the denominator?',
  'Original sales|New sales|The difference',
  0,
  'The baseline supplies the scale of comparison.',
  'st01',
)
lab(
  '04b',
  'vectors',
  'A bill as a dot product',
  'How can one operation price a whole basket?',
  'A vector is an ordered list of numbers. Match each quantity with its price, multiply the pairs and add them. Stack multiple baskets into rows and the same operation becomes matrix–vector multiplication.',
  'இரண்டு டீ, மூன்று வடை. விலைகளையும் அதே வரிசையில் வையுங்கள். 2 × 12 மற்றும் 3 × 8 ஆகியவற்றைக் கூட்டினால் மொத்தம் 48 ரூபாய்.',
  `qty = [2, 3]
price = [12, 8]
print(sum(q * p for q, p in zip(qty, price)))`,
  'Record quantities in menu order.|Use the same order for prices.|Pair, multiply and add.',
  48,
  'Try four teas and three snacks.',
  '[2, 3]',
  '[4, 3]',
  72,
  'zip silently stops at the shorter list. Check that both lengths match.',
  'What is the dot product of [1,2] and [3,4]?',
  '7|11|21',
  1,
  '1 × 3 + 2 × 4 = 11.',
  'st18',
)
lab(
  '05',
  'probability',
  'Counting outcomes',
  'What is the chance of drawing a tea coupon?',
  'Place two tea and three coffee coupons in a box. Mix well and draw once. Each individual slip has the same chance. Divide favourable slips by all slips.',
  'குலுக்கல் பெட்டியில் இரண்டு டீ சீட்டும் மூன்று காபி சீட்டும் உள்ளன. ஐந்தில் இரண்டு சீட்டு டீ. ஒரு முறை எடுத்தால் டீ கிடைக்க வாய்ப்பு 2/5.',
  `tea = 2
coffee = 3
print(tea / (tea + coffee))`,
  'Count tea slips.|Count coffee slips.|Divide by all five outcomes.',
  0.4,
  'Make tea and coffee equally likely by adding one tea slip.',
  '2',
  '3',
  0.5,
  'Two kinds of coupon need not be equally likely. Count slips.',
  'What is the probability of coffee in the original box?',
  '0.4|0.5|0.6',
  2,
  'Three of the five slips are coffee.',
  'st06',
)

lessons.push(...retail)
lab(
  '06',
  'excel-sales',
  'Reconcile an Excel order',
  'Why does the first laptop sale show ₹49,400?',
  'Open the Sales sheet in the workbook. In K2 type =E2*F2*(1-G2) and fill down. Compare with H. Insert a PivotTable with ProductID on rows and Sum of Sales as values. The lab mirrors the first row so you can check the numbers.',
  'முதல் வரியில் ஒரு மடிக்கணினி ₹52,000. ஐந்து சதவீதம் தள்ளுபடி. முழு விலையிலிருந்து ₹2,600 கழித்தால் ₹49,400 வரும். Excel இல் H2 உடன் ஒப்பிடுங்கள்.',
  `quantity = 1
price = 52000
discount = 0.05
print(quantity * price * (1 - discount))`,
  'Read E2.|Read F2.|Read G2 as a fraction.|Compare with H2.',
  '49400.0',
  'Recalculate at 10% off.',
  '0.05',
  '0.10',
  '46800.0',
  'Entering 5 in place of 5% gives a negative result.',
  'What must match your calculated sales?',
  'H2|F2|B2',
  0,
  'H contains net sales after discount.',
  'ai33',
  18,
)
lab(
  '06',
  'power-bi',
  'A filterable Power BI measure',
  'How profitable was a selected group of orders?',
  'Load Sales, Products and Customers from Excel. Join each unique dimension ID to the matching Sales column, one to many. Create Margin = DIVIDE(SUM(Sales[Profit]), SUM(Sales[Sales])). Add Region to a slicer and Margin to a card. Check your rule on two small orders here.',
  'லாப விகிதத்திற்கு மொத்த லாபத்தை மொத்த விற்பனையால் வகுக்க வேண்டும். ஒவ்வொரு பகுதியைத் தேர்ந்தெடுக்கும்போதும் அந்தப் பகுதியின் வரிசைகளை மட்டும் கணக்கிடும்.',
  `sales = [100, 300]
profit = [20, 20]
print(sum(profit) / sum(sales))`,
  'Two sales have different sizes.|Each earned the same profit.|Divide totals within the selected rows.',
  0.1,
  'Increase profit on the larger order to 60.',
  '20, 20',
  '20, 60',
  0.2,
  'Averaging row percentages gives both orders equal weight. Check blank results when total sales are zero.',
  'Which field belongs on the one side?',
  'Sales[ProductID]|Products[ProductID]|Sales[Sales]',
  1,
  'Each product appears once in Products and may occur many times in Sales.',
  'ai31',
  20,
)
lab(
  '07',
  'sql-filter',
  'Your first SQL query',
  'When should we prepare extra tea?',
  'The sales table has one row per day. SELECT chooses columns. FROM names the table. WHERE keeps rows that pass a test. ORDER BY puts the busiest day first. This lab uses DuckDB. The chapters also cover SQL Server.',
  'ஒவ்வொரு நாளும் ஒரு வரி. SELECT மூலம் தேவையான நிரல்களைத் தேர்ந்தெடுங்கள். WHERE மூலம் நிபந்தனைக்கு ஏற்ற வரிகளை எடுங்கள். அதிக விற்பனை முதலில் வர DESC பயன்படும்.',
  `SELECT day, cups
FROM sales
WHERE cups >= 40
ORDER BY cups DESC`,
  'Pick day and cups.|Read from sales.|Keep 40 or more.|Sort from largest to smallest.',
  'day | cups\nTue | 50\nThu | 40',
  'Include days with at least 30 cups.',
  '40',
  '30',
  'day | cups\nTue | 50\nThu | 40\nMon | 30',
  'Use >= to include the boundary. > alone excludes Thursday.',
  'Which clause filters individual rows?',
  'ORDER BY|FROM|WHERE',
  2,
  'WHERE applies a condition to each row before grouping.',
)
lab(
  '07',
  'sql-total',
  'Summing a column',
  'What did the tea stall earn?',
  'Multiply quantity by price on every row first, then sum the results. This still works if the price differs across days.',
  'ஒவ்வொரு நாளுக்கும் எண்ணிக்கையையும் விலையையும் பெருக்கிக் கூட்டுங்கள். AS மூலம் விடைக்குப் பெயர் கொடுங்கள்.',
  `SELECT SUM(cups * price) AS revenue
FROM sales
WHERE cups >= 20`,
  'Name the total revenue.|Use the daily sales table.|Include all four days.',
  'revenue\n1680',
  'Total only days with at least 40 cups.',
  '20',
  '40',
  'revenue\n1080',
  'SUM(cups) * SUM(price) multiplies unrelated rows.',
  'What does COUNT(*) measure here?',
  'Rows|Revenue|Cups',
  0,
  'A row represents a day. Quantity needs SUM.',
  'ai15',
)
lessons.push(...query, ...relations, ...windows)
lessons.push(...numpy)
lab(
  '08',
  'pandas',
  'Meet a DataFrame',
  'Can we find the busiest day without scrolling?',
  'A DataFrame is a table with labelled columns. Look at the first rows with head() before calculating. A column is a Series. Its idxmax method finds the row label of the largest value.',
  'முதலில் அட்டவணையைப் பார்ப்போம். cups நிரலில் அதிக மதிப்பு எந்த வரியில் இருக்கிறது என்று idxmax காட்டும். அந்த வரியில் day என்ற நிரலைப் படித்தால் நாளின் பெயர் தெரியும்.',
  `import pandas as pd
df = pd.DataFrame({"day":["Mon","Tue","Wed"], "cups":[30,50,20]})
row = df["cups"].idxmax()
print(df.loc[row, "day"])`,
  'Import pandas under its short name.|Build three rows with matching columns.|Find the index of the maximum.|Read the day at that index.',
  'Tue',
  'Find the quietest day using idxmin.',
  'idxmax',
  'idxmin',
  'Wed',
  'max returns a value. idxmax returns the label of its first occurrence.',
  'What does df.shape count?',
  'Sales and price|Rows and columns|Only empty cells',
  1,
  'This table has three rows and two columns.',
  'py34',
)
lessons.push(...pandas, ...charts)
lab(
  '09',
  'conversion',
  'Choose a denominator',
  'Did the shop improve?',
  'A conversion rate counts buying visitors divided by all eligible visitors. Compare the same time window and definition. A change from 10% to 12% is two percentage points, or a 20% relative increase.',
  'நூறு பேரில் பன்னிரண்டு பேர் வாங்கினால் விகிதம் 12%. முன்பு 10% என்றால் உயர்வு இரண்டு சதவீதப் புள்ளிகள். ஒப்பிடும் காலமும் வரையறையும் ஒன்றாக இருக்க வேண்டும்.',
  `visitors = 100
buyers = 12
print(100 * buyers / visitors)`,
  'Count eligible people once.|Count how many of those purchased.|Convert a proportion to percent.',
  '12.0',
  'Keep buyers fixed but double visitors.',
  'visitors = 100',
  'visitors = 200',
  '6.0',
  'Orders may outnumber buyers. Deduplicate visitors before computing a person-level rate.',
  'Does the change prove an advertisement worked?',
  'Yes|Only on weekends|No',
  2,
  'Seasonality or a change in the visitors could explain the increase. Test a controlled comparison.',
  'st15',
)
lab(
  '10',
  'missing',
  'Find missing values',
  'Are we missing any monthly charges?',
  'Look at the customer table first. A blank charge means we do not know it. Zero would mean a free month. Count the blanks, choose a policy, then count again. Here the middle observed value is 50. In a predictive pipeline learn it only from training rows.',
  'முதல்ல அட்டவணையைப் பாருங்க. கட்டணம் இல்லையா, பதிவு செய்ய மறந்துட்டாங்களா? இரண்டுக்கும் வித்தியாசம் இருக்கு. காலியான இடங்களை எண்ணுவோம். தெரிந்த மூன்று தொகைகளை வரிசைப்படுத்தினால் நடுவில் 50. அதை நிரப்பிய பிறகு மறுபடியும் சரிபார்ப்போம்.',
  `import pandas as pd
df = pd.DataFrame({"charge":[30, None, 50, 100]})
print(df["charge"].isna().sum())
middle = df["charge"].median()
df["charge"] = df["charge"].fillna(middle)
print(df["charge"].tolist())
print(df["charge"].isna().sum())`,
  'Load the table library.|Create four anonymous customer rows. None marks a blank.|True counts as 1. Add up the missing flags.|Sort the observed charges mentally. The middle value is 50.|Replace just the blank and save the result.|Inspect all four charges in their original order.|Confirm that no blanks remain.',
  '1\n[30.0, 50.0, 50.0, 100.0]\n0',
  'Replace the observed 50 with 70. Predict the new fill value.',
  ', 50,',
  ', 70,',
  '1\n[30.0, 70.0, 70.0, 100.0]\n0',
  'If every value is blank, the median is also missing. Flag the column for investigation. For categories, select a single mode only after checking that one exists.',
  'Why preserve a flag for a missing charge?',
  'Missingness may carry information|It guarantees accuracy|It halves the data',
  0,
  'Recording gaps can follow a pattern. A flag lets us investigate it after filling.',
  'ai02',
  16,
)
lab(
  '10',
  'outliers',
  'Inspect outliers with IQR',
  'Should we remove a ₹200 charge?',
  'Sort the charges. The first and third quartiles bracket the middle half. The gap is the interquartile range or IQR. Flag values outside the fences and check the invoice before changing anything. An expensive plan could be genuine.',
  'கட்டணத்தை வரிசைப்படுத்துவோம். நடுவில் உள்ள பாதித் தரவின் எல்லைகள் 40 மற்றும் 60. வித்தியாசம் 20. மேலெல்லை 60 + 1.5 × 20 = 90. 200ஐ உடனே நீக்காமல் ரசீதைப் பார்ப்போம்.',
  `import pandas as pd
x = pd.Series([30, 40, 50, 60, 200])
q1, q3 = x.quantile([0.25, 0.75])
gap = q3 - q1
flag = (x < q1 - 1.5*gap) | (x > q3 + 1.5*gap)
print(x[flag].tolist())`,
  'Import pandas.|List each original charge.|Find 40 and 60 at the quartiles.|Subtract to get 20.|Flag charges below 10 or above 90.|Print only flagged charges.',
  '[200]',
  'Change the largest charge to exactly 90.',
  '200',
  '90',
  '[]',
  'Use parentheses around both comparisons. The vertical bar means either condition can hold.',
  'Which value is the upper fence?',
  '60|90|200',
  1,
  'Add 1.5 times the IQR to Q3. A flag is a reason to review the record.',
  'ai03',
  16,
)
lab(
  '10',
  'scaling',
  'Encode & scale',
  'Should we give cash and card a numeric order?',
  'Labels for payment methods have no natural order. One-hot encoding creates one indicator per category. For a numeric feature, standard scaling subtracts the training mean and divides by its training standard deviation.',
  'காசு, அட்டை என்று இரண்டு வகை. இவற்றுக்கு உயர்வு தாழ்வு இல்லை. ஒவ்வொரு வகைக்கும் தனி நிரல் வைப்போம். தொகைக்கு மட்டும் சராசரியை கழித்து அளவை மாற்றுவோம்.',
  `import pandas as pd
from sklearn.preprocessing import StandardScaler
x = pd.DataFrame({"pay":["cash","card"], "fee":[20,40]})
print(pd.get_dummies(x.pay, dtype=int)["cash"].tolist())
scale = StandardScaler().fit(x[["fee"]].to_numpy())
print(scale.transform([[30]]).item())`,
  'Load a table.|Import the scaler.|Record two payments.|Show an indicator for cash.|Fit on the example training amounts.|Transform a new value using the saved rule.',
  '[1, 0]\n0.0',
  'Transform a new amount of 50 instead.',
  '[[30]]',
  '[[50]]',
  '[1, 0]\n2.0',
  'Fitting a new scaler on the test set changes the scale and leaks information.',
  'What happens to the training mean?',
  'It becomes 1|It doubles|It becomes 0',
  2,
  'Subtracting the mean centres a nonconstant feature at zero.',
  'ai04',
  14,
)
lab(
  '11',
  'validation',
  'Validate a regression model',
  'How far off are our predictions?',
  'Train on four examples and keep two new cases aside. The fitted rule predicts 50 and 60. Actual values are 52 and 56. Absolute errors are 2 and 4. MAE averages them. RMSE squares them, averages, then takes a square root. R² compares squared error with using the test mean.',
  'பயிற்சிக்கு நான்கு வரிகளை எடுப்போம். மீதமுள்ள இரண்டின் விடையை மாடலுக்குக் காட்டக் கூடாது. கணிப்பில் 2, 4 எனப் பிழை. சராசரிப் பிழை 3. வர்க்கங்களின் சராசரி 10. அதன் வர்க்கமூலம் 3.16 தான் RMSE. R² எதிர்மறையாகவும் வரலாம்.',
  `from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
model = LinearRegression().fit([[1],[2],[3],[4]], [10,20,30,40])
actual = [52,56]
pred = model.predict([[5],[6]])
print(round(mean_absolute_error(actual,pred),2))
print(round(mean_squared_error(actual,pred)**0.5,2))
print(round(r2_score(actual,pred),2))`,
  'Load a straight-line model.|Load three different measures of regression error and fit.|Learn the line from the first four examples only.|Keep the observed answers apart.|Predict for inputs 5 and 6.|Average the absolute errors.|Take the square root of MSE.|Compare 20 squared error against 8 for the mean. R² = 1 − 20/8.',
  '3.0\n3.16\n-1.5',
  'Use observed values 50 and 60. Predict all three scores first.',
  '[52,56]',
  '[50,60]',
  '0.0\n0.0\n1.0',
  'R² is a regression score. Calling it accuracy hides the possibility of negative values. Two test rows illustrate the maths but cannot establish reliability.',
  'If MSE is 9, what is RMSE?',
  '3|9|81',
  0,
  'The square root restores the original units.',
  'ai06',
  20,
)
lab(
  '11',
  'classification',
  'Measure recall',
  'How many cancellations did we catch?',
  'Of ten customers who left, a model flagged seven. Recall focuses on the actual positives and asks what fraction the model caught. Precision instead starts with all flagged customers.',
  'விலகிய பத்து பேரில் ஏழு பேரை முன்கூட்டியே கண்டோம். தவறிய மூவரையும் சேர்த்து வகுத்தால் recall கிடைக்கும்.',
  `caught = 7
missed = 3
print(caught / (caught + missed))`,
  'Count true positives.|Count false negatives.|Divide by all actual positives.',
  0.7,
  'Try seven misses.',
  '3',
  '7',
  0.5,
  'When no positives exist, the denominator is zero. Report that limitation.',
  'What lowers recall for fixed true positives?',
  'More true negatives|More missed positives|Fewer false positives',
  1,
  'Misses increase the denominator.',
  'ai10',
)
lab(
  '11',
  'basket',
  'Market basket rules',
  'Does buying tea predict a snack?',
  'Count baskets containing both items, then divide by tea baskets to get confidence. Compare against the overall snack rate before recommending a promotion.',
  'டீ வாங்கியவர்களில் எத்தனை பேர் வடையும் வாங்கினார்கள்? இரண்டும் வாங்கியவர்களை டீ வாங்கியவர்களின் எண்ணிக்கையால் வகுப்போம்.',
  `orders = ["tea vada","tea","vada","coffee"]
tea = [s.split() for s in orders if "tea" in s.split()]
print(sum("vada" in s for s in tea) / len(tea))`,
  'Make four baskets.|Keep tea baskets only.|Compute the share with a snack.',
  0.5,
  'Add vada to the tea-only basket.',
  '"tea",',
  '"tea vada",',
  '1.0',
  'A high confidence might reflect a popular snack. Compare to its base rate.',
  'Which baskets are in the denominator for tea → vada?',
  'All|Vada only|Tea baskets',
  2,
  'Confidence is conditional on the item on the left.',
)
lessons.push(...release.filter((l) => l.course === '11'))
lessons.push(...forecast.filter((l) => l.course === '11'))
lab(
  '12',
  'gradient',
  'One backward pass',
  'How does a weight learn?',
  'A neuron with unit input predicts its weight w. For squared error (w − target)², the derivative is twice the difference. Subtract a fraction of that slope. Backpropagation extends this chain of derivatives through layers.',
  'கணிப்பு 2, இலக்கு 6. சரிவின் மதிப்பு −8. அதில் கால் பங்கைக் கழித்தால் புதிய எடை 4. இலக்கை நெருங்குகிறோம்.',
  `w = 2
target = 6
gradient = 2 * (w - target)
print(w - 0.25 * gradient)`,
  'Start the weight at 2.|Set the target.|Find the slope of the loss.|Move against the slope.',
  '4.0',
  'Use a learning rate of 0.5.',
  '0.25',
  '0.5',
  '6.0',
  'A large step can overshoot and increase the loss.',
  'Which indicates a stationary point?',
  'Zero gradient|High loss|Large weights',
  0,
  'A zero derivative means a locally flat slope. Check the loss too.',
  'ai11',
)
lessons.push(...forecast.filter((l) => l.course === '12'))
lab(
  '13',
  'tokens',
  'Count words',
  'Which word repeats in a review?',
  'Tokenisation turns text into pieces. Here whitespace separates words. A count vector ignores order, so a phrase like “not good” needs context to interpret.',
  'வாக்கியத்தை இடைவெளியில் பிரிப்போம். ஒரே சொல் எத்தனை முறை வருகிறது என்று எண்ணலாம். சொற்களின் வரிசையும் பொருளுக்கு முக்கியம்.',
  `review = "நல்ல டீ நல்ல விலை"
tokens = review.split()
print(tokens.count("நல்ல"))`,
  'Read a Tamil review.|Split it into words.|Count exact matches.',
  2,
  'Count டீ instead.',
  'count("நல்ல")',
  'count("டீ")',
  1,
  'Punctuation can turn one word into two different tokens.',
  'What does a bag of words discard?',
  'Counts|Order|Words',
  1,
  'A permutation leaves all counts unchanged.',
  'ai17',
)
lab(
  '14',
  'edges',
  'Detect an edge',
  'Where does the image change?',
  'Picture a strip of grey pixels. A small filter slides along it and subtracts neighbouring intensities. A large response signals a sharp change. A CNN learns filters from examples.',
  'கருப்பிலிருந்து வெளிச்சத்திற்கு மாறும் இடத்தைக் கண்டுபிடிப்போம். அடுத்தடுத்த பிக்சல்களின் வித்தியாசம் அதிகமாக இருந்தால் அங்கே ஓர் ஓரம் இருக்கலாம்.',
  `pixels = [10, 10, 90, 90]
edges = [b-a for a,b in zip(pixels,pixels[1:])]
print(edges)`,
  'Set four brightness levels.|Slide the filter [−1, 1] across pairs.|Show three responses.',
  '[0, 80, 0]',
  'Use a flat image at intensity 10.',
  '90, 90',
  '10, 10',
  '[0, 0, 0]',
  'A negative response can mean a bright-to-dark edge. Check magnitude as well.',
  'How many valid positions for width 2 on five pixels?',
  '2|5|4',
  2,
  'The last valid pair starts at position four.',
  'ai12',
)
lab(
  '15',
  'generation',
  'Generate a continuation',
  'Can one start have two endings?',
  'A simple language model can count what followed a word in examples. Choosing the largest count is greedy decoding. Sampling would allow less frequent choices too. Modern models condition on much more context.',
  'ஒரே சொல்லுக்குப் பிறகு பல சொற்கள் வரலாம். உதாரணங்களில் அடிக்கடி வந்த சொல்லை இங்கே தேர்வு செய்வோம். அதிக வாய்ப்பு இருந்தாலும் உண்மை என்று உறுதி இல்லை.',
  `counts = {"tea": 3, "coffee": 2}
next_word = max(counts, key=counts.get)
print("Order", next_word)`,
  'Count observed endings.|Choose the one with the largest count.|Append it.',
  'Order tea',
  'Make coffee the most common ending.',
  '2',
  '5',
  'Order coffee',
  'A likely continuation can be factually wrong. Verify claims.',
  'Which strategy always picks the top score?',
  'Greedy|Random sampling|Shuffling',
  0,
  'Greedy decoding takes the local maximum.',
  'ai18',
)
lab(
  '16',
  'attention',
  'Mix context with attention',
  'Which clue should matter most?',
  'A query matches keys to give scores. Softmax turns the scores into weights that sum to one. Here we start with those weights and combine two value vectors, each reduced to one number.',
  'கேள்விக்குப் பொருந்தும் குறிப்புக்கு அதிக எடை கொடுப்போம். இரண்டு எடைகளின் கூட்டுத்தொகை ஒன்று. அந்த எடைகளால் மதிப்புகளைப் பெருக்கிக் கூட்டுவோம்.',
  `weights = [0.75, 0.25]
values = [4, 12]
print(sum(w*v for w,v in zip(weights, values)))`,
  'Use two normalised weights.|Read two scalar values.|Mix 3 and 3.',
  '6.0',
  'Give the two clues equal weight.',
  '0.75, 0.25',
  '0.5, 0.5',
  '8.0',
  'Do not treat attention weights as evidence that an answer is true.',
  'What should the two normalised weights sum to?',
  '0|1|2',
  1,
  'Softmax distributes unit mass among available keys.',
  'ai29',
)
lab(
  '17',
  'schema',
  'Test a prompt contract',
  'Can software use the reply?',
  'Ask for a JSON object with just a nonnegative integer named cups. Test the reply against that contract before a billing program reads it. This exercise uses a saved reply.',
  'எத்தனை கப் என்று கேட்டால் முழு எண்ணாக பதில் வேண்டும். பதிலை கணக்கில் பயன்படுத்துவதற்கு முன் வடிவமும் மதிப்பும் சரியா என்று சோதிப்போம்.',
  `import json
reply = json.loads('{"cups":3}')
ok = set(reply) == {"cups"} and type(reply["cups"]) is int
print(ok and reply["cups"] >= 0)`,
  'Load the JSON parser.|Read the example reply.|Check the field and type.|Check the value is allowed.',
  'True',
  'Test a negative quantity.',
  '3',
  '-1',
  'False',
  'A valid JSON document can still contain a nonsense value.',
  'What should happen to a negative count?',
  'Accept it|Double it|Reject it',
  2,
  'The application enforces the contract even if the prompt is clear.',
  'ai32',
)
lab(
  '18',
  'retrieve',
  'Retrieve before answering',
  'Which menu entry supports the price?',
  'A vector database compares representations of a question and documents. Our tiny vectors indicate tea and coffee by position. Choose the best dot product and carry the source into the answer.',
  'கேள்விக்குப் பொருந்தும் வரியை முதலில் தேடுவோம். முதல் எண் டீக்கும் இரண்டாவது எண் காபிக்கும். கிடைத்த ஆதாரத்துடன் விலையைச் சொல்லலாம்.',
  `menu = {"A · Tea ₹12":[1,0],"B · Coffee ₹18":[0,1]}
query = [1,0]
def score(item): return sum(a*b for a,b in zip(menu[item],query))
print(max(menu,key=score))`,
  'Index two labelled sources.|Ask about tea.|Score each source against the query.|Return the highest score with its ID.',
  'A · Tea ₹12',
  'Retrieve the coffee source.',
  'query = [1,0]',
  'query = [0,1]',
  'B · Coffee ₹18',
  'A zero vector ties both documents. Check the top score and abstain when evidence is weak.',
  'What does retrieval supply?',
  'Candidate evidence|Guaranteed truth|New model weights',
  0,
  'A retriever can miss a source. Inspect retrieval separately from generation.',
  'ai19',
)
lessons.push(...release.filter((l) => l.course === '18'))
lab(
  '19',
  'approval',
  'An agent with an approval gate',
  'Should an assistant place an order?',
  'An agent can propose a tool call after reading a request. Application code must enforce permission before any action. Our simulation returns a state and never places a real order.',
  'உதவியாளர் ஆர்டரைப் பரிந்துரைக்கலாம். அனுமதி வரும் வரை காத்திருக்க வேண்டும். இங்கே நிலை மட்டுமே மாறும். உண்மையான ஆர்டர் செல்லாது.',
  `requested = "order"
approved = False
state = "ready" if approved and requested == "order" else "wait"
print(state)`,
  'Name the proposed action.|Start without approval.|Require both conditions.|Inspect the next state.',
  'wait',
  'Simulate a human approving the action.',
  'False',
  'True',
  'ready',
  'Model text saying approved cannot stand in for an authenticated human decision.',
  'Who enforces the approval gate?',
  'Prompt|Application|Generated text',
  1,
  'The application checks the specific action before any side effect.',
  'ai20',
)
lab(
  '20',
  'mcp-tools',
  'Check a tool contract',
  'What can a client ask a menu tool to do?',
  'MCP lets a client discover tools and their input schemas. A server still validates every call. This is the validation inside a toy menu lookup. The chapter and server example cover the protocol.',
  'MCP மூலம் கருவியின் பெயரும் தேவையான உள்ளீடும் தெரியும். உள்ளீடு சரியாக இருக்கிறதா என்று சேவையகத்திலும் சோதிக்க வேண்டும்.',
  `args = {"item":"tea"}
menu = {"tea":12,"coffee":18}
valid = set(args)=={"item"} and isinstance(args["item"],str)
print(menu.get(args["item"],"unknown") if valid else "invalid")`,
  'Read the proposed arguments.|List allowed menu items.|Check the key and data type.|Handle unknown names explicitly.',
  '12',
  'Try an unavailable item.',
  '"item":"tea"',
  '"item":"juice"',
  'unknown',
  'Discovering a tool does not grant permission to use it. Check authorisation separately.',
  'What describes expected arguments?',
  'A screenshot|A price|Input schema',
  2,
  'The schema declares properties, required fields and types.',
  'ai20',
)
lab(
  '21',
  'latency',
  'Time a deployment',
  'When should we pause a rollout?',
  'Sort observed response times. The nearest-rank 95th percentile is the smallest observation at or above rank 0.95 times sample size, rounded up. Compare against a latency budget before routing more traffic.',
  'பதில் வர எடுத்த நேரங்களை வரிசைப்படுத்துங்கள். 95 சதவீத கோரிக்கைகளுக்கு எவ்வளவு நேரம் ஆனது? வரம்பைத் தாண்டினால் வெளியீட்டை நிறுத்தி ஆய்வு செய்யுங்கள்.',
  `import math
ms = sorted([80,70,110,75,250])
p95 = ms[math.ceil(0.95*len(ms))-1]
print(p95)`,
  'Import upward rounding.|Sort milliseconds.|Convert the one-based rank into an index.|Report the tail latency.',
  250,
  'Reduce the 250 ms request to 100 ms.',
  '250',
  '100',
  110,
  'Five observations make this percentile the maximum. Collect a representative sample.',
  'Which statistic can hide a slow tail?',
  'The mean|The maximum|Every individual trace',
  0,
  'Fast requests can dominate the mean.',
  'ai21',
)
lab(
  '21',
  'agent-rollout',
  'Deploy an agent safely',
  'Can a fast agent still fail its rollout?',
  'An ordering assistant is live for a small trial group. Log each attempted tool call and its approval status. A single call executed without permission must stop expansion. This is a release decision simulation. Restore the previous version, investigate and repeat the test before increasing traffic.',
  'ஒரு சிறிய குழுவுக்கு மட்டும் புதிய உதவியாளரைத் திறக்கிறோம். வேகமாக வேலை செய்கிறது. ஆனால் அனுமதி இல்லாமல் ஒரு முறை ஆர்டர் செய்தால் என்ன செய்வது? பழைய பதிப்புக்குத் திரும்ப வேண்டும்.',
  `executed = [True, True, False]
approved = [True, False, False]
violations = sum(ran and not ok for ran, ok in zip(executed, approved, strict=True))
print("rollback" if violations else "continue trial")`,
  'Three requests arrived. The first two executed.|Only the first request had approval.|Pair each execution with its approval. Count executed actions without permission.|Roll back on any violation, otherwise continue the limited trial.',
  'rollback',
  'Block the second call before it runs.',
  'True, True',
  'True, False',
  'continue trial',
  'A clean batch is only one check. Keep permission enforcement inside the tool service and verify latency and quality before wider rollout.',
  'What should block promotion even if latency is low?',
  'An unapproved tool action|A short prompt|A repeated read',
  0,
  'A fast response can still contain an unauthorised action. Gate releases on safety as well as response time.',
  'ai21',
  18,
)
lab(
  '22a',
  'drift',
  'Watch a feature drift',
  'Are new orders getting larger?',
  'Compare the same feature in a reference batch and a recent batch. A change in the mean is a signal to investigate. Inspect delayed labels and errors before deciding whether to retrain.',
  'பயிற்சி நேர ஆர்டர்களும் இன்றைய ஆர்டர்களும் மாறியுள்ளனவா? சராசரியின் மாற்றம் ஒரு எச்சரிக்கை. உண்மையான பிழையையும் பார்த்த பிறகே முடிவு செய்யுங்கள்.',
  `from statistics import mean
reference = [2,3,4]
recent = [4,5,6]
print(mean(recent)-mean(reference))`,
  'Import a summary statistic.|Read historical sizes.|Read recent sizes.|Measure the difference in cups.',
  2,
  'Test a recent batch of 1, 3 and 5.',
  '4,5,6',
  '1,3,5',
  0,
  'Equal means can conceal a different spread. Check quantiles too.',
  'Does drift alone prove the model got worse?',
  'Yes|No|Only on Tuesday',
  1,
  'Model quality depends on outcomes as well as inputs.',
  'ai21',
)
lessons.push(...release.filter((l) => l.course === '22a'))
lessons.push(...forecast.filter((l) => l.course === '22a'))
lab(
  '22b',
  'grounding',
  'Evaluate cited answers',
  'Do the sources support the response?',
  'Review each claim against a cited passage. Divide supported claims by all checked claims. Track this separately from latency, retrieval recall and whether the answer actually helps.',
  'ஒவ்வொரு கூற்றுக்கும் சான்று உள்ளதா என்று படித்துப் பாருங்கள். நான்கில் மூன்று கூற்றுக்கு சான்று இருந்தால் விகிதம் 75%.',
  `supported = [True, True, False, True]
print(sum(supported)/len(supported))`,
  'Enter the reviewer decisions.|Count supported claims and divide by all reviewed claims.',
  0.75,
  'Correct the unsupported claim and review it as supported.',
  'False',
  'True',
  '1.0',
  'A high score on four selected claims is weak evidence for deployment. Sample across use cases.',
  'What must a reviewer check?',
  'Citation colour|Answer length|Evidence for the claim',
  2,
  'A link alone cannot establish support.',
  'ai19',
)
lessons.push(...release.filter((l) => l.course === '22b'))
lab(
  '23',
  'baseline',
  'Beat yesterday’s baseline',
  'Can a simple forecast guide staffing?',
  'Use the last observed day as a forecast for the next. Measure absolute error on later days. Give a more complicated model exactly the same forecast dates and available information.',
  'நேற்றைய விற்பனையே இன்றைய கணிப்பு என்று தொடங்கலாம். விடை தெரிந்த பிறகு பிழையை அளப்போம். புதிய மாதிரியையும் அதே நாட்களில் ஒப்பிடுவோம்.',
  `sales = [30,50,20,40]
errors = [abs(b-a) for a,b in zip(sales,sales[1:])]
print(round(sum(errors)/len(errors),2))`,
  'Keep daily totals in time order.|Compare each day to yesterday.|Average the three absolute differences.',
  23.33,
  'Change the last day to 20.',
  '40',
  '20',
  16.67,
  'Shuffling future days into training makes the comparison misleading.',
  'What makes a baseline useful?',
  'A fair comparison|Guaranteed accuracy|More features',
  0,
  'The same inputs and horizon let us judge whether complexity helps.',
  'ai30',
)
lab(
  '24',
  'impact',
  'Explain your result',
  'How would you describe a reduction in error?',
  'Use a concrete statement with context, action, result and limitation. For example, “On four held-out weeks I reduced mean absolute error from 10 to 8 cups per day by adding weekday features. Festival demand remains untested.” Replace the numbers with your own evidence.',
  'நேர்முகத் தேர்வில் சிக்கல் என்ன, நீங்கள் என்ன செய்தீர்கள், பிழை எவ்வளவு குறைந்தது, மீதமுள்ள குறை என்ன என்று சொல்லுங்கள். உங்கள் உண்மையான முடிவுகளை மட்டும் பயன்படுத்துங்கள்.',
  `baseline = 10
model = 8
print(100 * (baseline-model)/baseline)`,
  'Read the original error.|Use the new error on the same test period.|Measure relative reduction.',
  '20.0',
  'Find the reduction for an error of 7.',
  '8',
  '7',
  '30.0',
  'A drop of two cups is a 20% error reduction here. State the baseline and units.',
  'Which makes an impact claim credible?',
  'A job title|A reproducible comparison|A long tool list',
  1,
  'Name the dataset, time window, baseline and evaluation metric.',
)
export const forCourse = (c) => lessons.filter((l) => l.course === c.id)

export const pythonLabs = lessons.filter((l) => l.course === '02' || l.course === '08')
export const unitName = (l) => l.group || (l.slug === 'pandas' ? 'pandas' : 'Getting started')
export const matchesCourse = (l, group) =>
  !group || l.course === group || (group === '02' && l.course === '08')

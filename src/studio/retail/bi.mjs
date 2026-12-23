export default [
  {
    id: 'clean',
    title: 'Prepare a refresh in Power Query',
    ta: 'பவர் குவெரியில் தரவைத் தயாரிப்போம்',
    story: [
      'A new file arrives',
      'A report is due every Monday. Editing rows by hand repeats the same work every week. Power Query records the cleaning steps and applies them again when we refresh the file.',
      'ஒவ்வொரு திங்கட்கிழமையும் அறிக்கை தர வேண்டும். வாரந்தோறும் கையால் திருத்துவதற்குப் பதிலாக பவர் குவெரியில் படிகளைப் பதிவு செய்வோம். கோப்பைப் புதுப்பிக்கும்போது அதே படிகள் மீண்டும் நடக்கும்.',
    ],
    rows: [
      [
        'Excel workbook → Transform data',
        'In Power BI Desktop choose Get data, then Excel workbook. Select Sales, Products and Customers. Choose Transform data so you can inspect the columns before loading.',
        'பவர் பி ஐ டெஸ்க்டாப்பில் கெட் டேட்டா வழியாக எக்செல் கோப்பைத் திறக்கலாம். விற்பனை, பொருட்கள், வாடிக்கையாளர்கள் என மூன்று தாள்களையும் தேர்வு செய்து டிரான்ஸ்ஃபார்ம் டேட்டாவை அழுத்துங்கள்.',
      ],
      [
        'OrderID → Text    OrderDate → Date',
        'Check the headers. Keep order and customer identifiers as text. Set the order date to Date. Otherwise a date hierarchy may just be an alphabetical list of labels.',
        'தலைப்புகளைப் பாருங்கள். ரசீது எண்ணையும் வாடிக்கையாளர் குறியீட்டையும் எழுத்தாக வைக்கவும். தேதி நிரலுக்கு தேதி வகையைத் தேர்ந்தெடுங்கள். இல்லாவிட்டால் தேதிகள் அகர வரிசையில் வரலாம்.',
      ],
      [
        'Quantity → Whole    Discount → Decimal',
        'Use whole numbers for units and decimal numbers for the discount fraction. Converting a five percent discount to a whole number would lose the fraction.',
        'எண்ணிக்கைக்கு முழு எண், தள்ளுபடிக்குத் தசம எண். ஐந்து சதவீதத்தை முழு எண்ணாக மாற்றினால் தள்ளுபடி விவரம் போய்விடும்.',
      ],
      [
        'Trim → Check keys → Close & Apply',
        'For a text identifier, trim outer spaces. Check for empty keys and duplicates on the full dataset. Inspect failures before removing anything. Close and apply the steps.',
        'குறியீட்டின் இரு முனைகளிலும் உள்ள தேவையற்ற இடைவெளிகளை நீக்குங்கள். முழுத் தரவிலும் வெற்றிடங்களையும் நகல்களையும் சரிபாருங்கள். எதையும் உடனே நீக்க வேண்டாம். பிறகு மாற்றங்களைப் பயன்படுத்துங்கள்.',
      ],
    ],
    predict: [
      '" P01 " = "P01" ?',
      'Will a product code with a leading space reliably join to the catalogue?',
      'முன்னால் இடைவெளி உள்ள பொருள் குறியீடு பட்டியலுடன் சரியாகப் பொருந்துமா?',
    ],
    result: [
      '2,400 orders · 8 products · 16 customers',
      'The clean workbook has two thousand four hundred distinct orders, eight products and sixteen customers. Our practice copy adds spaces to one key. Compare the unmatched counts before and after cleaning.',
      'மூலத்தில் இரண்டாயிரத்து நானூறு தனித்தனி ரசீதுகள், எட்டு பொருட்கள், பதினாறு வாடிக்கையாளர்கள். பயிற்சி நகலில் ஒரு குறியீட்டில் இடைவெளி சேர்த்திருக்கிறோம். சுத்தம் செய்ததும் எத்தனை பொருந்துகின்றன என்று பாருங்கள்.',
    ],
    task: [
      'Fix the data types and remove outer spaces from the practice key. Keep all orders.',
      'வகைகளைச் சரிசெய்து பயிற்சிக் குறியீட்டின் வெளிப்புற இடைவெளிகளை நீக்குங்கள். எல்லா ரசீதுகளையும் வைத்திருங்கள்.',
    ],
    trap: 'A preview can miss errors later in the file. Run column profiling on the entire dataset before publishing.',
    quiz: [
      'Which column loses information when forced to a whole number?',
      ['Quantity', 'Discount', 'The row count'],
      1,
      'A discount of 0.05 needs its fractional part.',
    ],
    discussion: [
      'What would stop your refresh?',
      'Reject missing columns, duplicate dimension keys or unexpected row loss. Keep a copy of the failed extract and check the source before retrying.',
      'தேவையான நிரல் விடுபட்டாலோ சாவி இருமுறை வந்தாலோ வரிகள் குறைந்தாலோ புதுப்பிப்பை நிறுத்தி மூலத்தைச் சரிபார்ப்பேன்.',
    ],
  },
  {
    id: 'model',
    title: 'Connect a star schema',
    ta: 'மூன்று அட்டவணைகளை இணைப்போம்',
    story: [
      'Why does every region show the same total?',
      'A colleague adds a region filter to a report. Every region still shows the same sales total. The customer list knows where the customer lives. The sales list only knows their code. The tables need a path between them.',
      'அறிக்கையில் ஒவ்வொரு பகுதியைத் தேர்வு செய்தாலும் ஒரே விற்பனைத் தொகை தெரிகிறது. பகுதி வாடிக்கையாளர் தாளில் உள்ளது. விற்பனைத் தாளில் குறியீடு மட்டுமே உள்ளது. இவற்றை இணைக்க வேண்டும்.',
    ],
    rows: [
      [
        'Sales   ·   1 row per order',
        'Open Model view. Start with the central sales table. Here each row is one order. In another shop a single order might occupy several rows. Always check first.',
        'மாடல் காட்சியில் நடுவில் விற்பனை அட்டவணையை வையுங்கள். இங்கே ஒரு வரி ஒரு ரசீது. வேறொரு கடையில் ஒரே ரசீதுக்குப் பல வரிகள் இருக்கலாம். இதை முதலில் உறுதி செய்யுங்கள்.',
      ],
      [
        'Products[ProductID]  1 → *  Sales[ProductID]',
        'Connect product code to product code. Products has one row per product. Many sales reference the same product. The one belongs beside Products.',
        'பொருள் குறியீடுகளை இணைக்கவும். பொருள் பட்டியலில் ஒவ்வொரு பொருளும் ஒரே முறை. விற்பனையில் அது பல முறை வரும். ஒன்று என்ற முனை பொருள் பட்டியலில் இருக்க வேண்டும்.',
      ],
      [
        'Customers[CustomerID]  1 → *  Sales[CustomerID]',
        'Repeat for customers. Use active relationships with a single filter direction from each lookup table into Sales. A customer can place more than one order.',
        'வாடிக்கையாளர் குறியீட்டையும் அதேபோல் இணைக்கவும். வாடிக்கையாளர் பட்டியலிலிருந்து விற்பனைக்குச் செல்லும் ஒற்றைத் திசை இணைப்பைச் செயல்படுத்துங்கள். ஒருவர் பலமுறை வாங்கலாம்.',
      ],
      [
        'Region = North   →   Sales',
        'Use the Region column from Customers in a slicer. Select North. See how the choice narrows the customer codes, then the orders included in a card.',
        'வாடிக்கையாளர் அட்டவணையின் பகுதி நிரலை ஸ்லைசரில் வைத்து வடக்கைத் தேர்வு செய்யுங்கள். முதலில் வாடிக்கையாளர்கள் குறைவார்கள். அதனால் அவர்களின் ரசீதுகள் மட்டும் கணக்கில் வரும்.',
      ],
    ],
    predict: [
      'How many North orders?',
      'Should the card still count all two thousand four hundred orders? Test both relationships.',
      'இப்போதும் இரண்டாயிரத்து நானூறு ரசீதுகளும் வர வேண்டுமா? இரு இணைப்புகளையும் சோதியுங்கள்.',
    ],
    result: [
      'North → 113 orders',
      'One hundred and thirteen orders remain in the north. If the total never changes, inspect the active relationship and whether the slicer interacts with the visual.',
      'வடக்கில் நூற்றுப் பதின்மூன்று ரசீதுகள் உள்ளன. எண் மாறவில்லை என்றால் இணைப்பு செயல்படுகிறதா, ஸ்லைசர் அந்தக் காட்சியை மாற்றுகிறதா என்று பாருங்கள்.',
    ],
    task: [
      'Pick the matching Sales key for each table. Verify North and then North with Electronics.',
      'ஒவ்வொரு அட்டவணைக்கும் சரியான சாவியை இணைத்து வடக்கையும் அதிலுள்ள மின்னணுப் பொருட்களையும் சரிபாருங்கள்.',
    ],
    trap: 'Repeated IDs are normal in Sales. A duplicate on the one side breaks the intended relationship.',
    quiz: [
      'Where does the one side belong for products?',
      ['Products', 'Sales', 'Customers'],
      0,
      'Products contains the unique catalogue keys.',
    ],
    discussion: [
      'Why use separate lookup tables?',
      'A single product record describes many orders. Filtering a unique category list through Products avoids copying descriptive fields onto every order and makes the model easier to maintain.',
      'ஒரு பொருளின் விவரம் பல ரசீதுகளுக்குப் பொருந்தும். தனிப் பட்டியலில் வைத்தால் ஒரு இடத்தில் மாற்றி அதனுடன் தொடர்புடைய எல்லா விற்பனையையும் வடிகட்டலாம்.',
    ],
  },
  {
    id: 'margin',
    title: 'Write a DAX margin measure',
    ta: 'லாப விகிதத்தைக் கணக்கிடுவோம்',
    story: [
      'Two bills · one margin',
      'A ten rupee order earns five rupees. A ninety rupee order also earns five. Should both percentages have the same weight? Imagine putting all the money in one cash drawer.',
      'பத்து ரூபாய் விற்பனையில் ஐந்து ரூபாய் லாபம். தொண்ணூறு ரூபாய் விற்பனையிலும் ஐந்து ரூபாய் லாபம். இரண்டு சதவீதங்களுக்கும் ஒரே முக்கியத்துவமா? பணத்தை ஒரே கல்லாவில் போடுவதாக நினையுங்கள்.',
    ],
    rows: [
      [
        'Revenue = SUM(Sales[Sales])',
        'In Power BI choose New measure. Name it Revenue. Sum the sales column inside the sales table. With our two receipts the drawer holds one hundred rupees.',
        'நியூ மெஷர் என்பதைத் தேர்வு செய்து ரெவன்யூ என்று பெயர் வையுங்கள். விற்பனைத் தொகை நிரலைக் கூட்டுங்கள். உதாரணத்தில் நூறு ரூபாய் வருகிறது.',
      ],
      [
        'Earnings = SUM(Sales[Profit])',
        'Create a second measure for profit. These two sales earned ten rupees in total. Give the measures distinct names so that you can reuse them.',
        'இரண்டாவது அளவீட்டுக்கு எர்னிங்ஸ் என்று பெயர் வைத்து லாபத்தைக் கூட்டுங்கள். இரண்டு ரசீதுகளின் லாபம் பத்து ரூபாய். இதே அளவீடுகளை மீண்டும் பயன்படுத்தலாம்.',
      ],
      [
        'Margin = DIVIDE([Earnings],[Revenue])',
        'Create Margin. Divide total profit by total sales. Without an alternate result, divide returns blank for a zero denominator. That helps us distinguish no sales from no profit.',
        'மொத்த லாபத்தை மொத்த விற்பனையால் வகுக்கவும். விற்பனை பூஜ்ஜியமாக இருக்கும்போது இந்தச் சூத்திரம் வெற்றிடத்தைக் கொடுக்கும். விற்பனை இல்லாததும் லாபம் இல்லாததும் வெவ்வேறு.',
      ],
      [
        'Format → Percentage   ·   2 decimals',
        'Format the measure as a percentage with two decimals. Do not multiply by one hundred again. Add it to a card and try the Region slicer.',
        'சதவீத வடிவத்தில் இரண்டு தசம இடங்களைத் தேர்வு செய்யுங்கள். மீண்டும் நூறால் பெருக்க வேண்டாம். கார்டில் வைத்து பகுதியை மாற்றிப் பாருங்கள்.',
      ],
    ],
    predict: [
      '₹10 profit ÷ ₹100 sales',
      'What margin does the combined drawer actually earn? Compare this with an average of the two individual percentages.',
      'நூறு ரூபாய் விற்பனையில் பத்து ரூபாய் லாபம் என்றால் விகிதம் என்ன? தனித்தனி சதவீதங்களின் சராசரியுடன் ஒப்பிடுங்கள்.',
    ],
    result: [
      'Example 10% · Workbook 17.46%',
      'Ten percent in the small example. Across the entire workbook the weighted margin is seventeen point four six percent. A region filter changes both totals.',
      'சிறிய உதாரணத்தில் பத்து சதவீதம். முழுக் கோப்பில் பதினேழு புள்ளி நான்கு ஆறு சதவீதம். பகுதியை மாற்றும்போது லாபமும் விற்பனையும் மாறுகின்றன.',
    ],
    task: [
      'Write Margin using the Earnings and Revenue measures. Check the total, North and a zero-sales case.',
      'எர்னிங்ஸ் மற்றும் ரெவன்யூ கொண்டு லாப விகிதம் எழுதுங்கள். மொத்தம், வடக்கு, விற்பனை இல்லாத நிலைகளைச் சோதியுங்கள்.',
    ],
    cell: 'Margin',
    example: 'Margin = DIVIDE([Earnings],[Revenue])',
    starter: 'Margin = DIVIDE([Revenue],[Earnings])',
    trap: 'Revenue divided by profit is the inverse. An average of order margins gives a small bill as much weight as a large bill.',
    quiz: [
      '₹5 profit on ₹10 plus ₹5 on ₹90. What is the combined margin?',
      ['50%', '27.78%', '10%'],
      2,
      'Divide ₹10 by ₹100. The denominator is money, not the order count.',
    ],
    discussion: [
      'Why use a measure for margin?',
      'A measure recomputes the ratio of totals for the current filter context. Adding or averaging stored row percentages can give an incorrect total.',
      'தேர்வு மாறும்போது இரண்டு மொத்தங்களையும் புதிதாகக் கணக்கிட்டு வகுக்க வேண்டும். வரிசை விகிதங்களைச் சராசரி எடுப்பது தவறான விடை தரலாம்.',
    ],
  },
  {
    id: 'share',
    title: 'Change only the denominator',
    ta: 'வகையின் பங்கைச் சரியாகக் கணக்கிடுவோம்',
    story: [
      'Electronics within North',
      'What share of northern sales comes from electronics? The manager needs the entire northern region as the comparison. Using the whole country would answer a different question.',
      'வடக்கில் விற்பனையான மொத்தத் தொகையில் மின்னணுப் பொருட்களின் பங்கு என்ன? ஒப்பிட வேண்டிய மொத்தம் வடக்குப் பகுதி மட்டும். நாடு முழுவதையும் எடுத்தால் கேள்வியே மாறிவிடும்.',
    ],
    rows: [
      [
        'North + Electronics   →   [Revenue]',
        'Select North and Electronics. Revenue is now limited by both filters. Keep this as the numerator.',
        'வடக்கையும் மின்னணுப் பொருட்களையும் தேர்வு செய்யுங்கள். இரண்டு வடிகட்டிகளையும் கடந்த விற்பனைதான் மேலே வரும் தொகை.',
      ],
      [
        'REMOVEFILTERS(Products[Category])',
        'For the lower number, remove the category filter only. That lets furniture and accessories back into the calculation. The customer region stays selected.',
        'கீழே வரும் மொத்தத்துக்கு வகை வடிகட்டியை மட்டும் நீக்குங்கள். மரச்சாமான்களும் உதிரிப் பொருட்களும் மீண்டும் கணக்கில் வரும். வடக்கு என்ற தேர்வு மாறாது.',
      ],
      [
        'CALCULATE([Revenue], REMOVEFILTERS(Products[Category]))',
        'Calculate evaluates a measure with that modified selection. Use the revenue measure again. The same orders are grouped under a wider category selection.',
        'கால்குலேட் என்ற செயல்பாடு மாற்றிய தேர்வில் அளவீட்டை மீண்டும் கணக்கிடுகிறது. அதே ரெவன்யூவை எல்லா வகைகளுக்கும் சேர்த்துப் பெறுகிறோம்.',
      ],
      [
        'Share = DIVIDE([Revenue], [Region total])',
        'Divide selected revenue by this regional total. You can save the denominator as its own measure, or put the calculation directly inside divide as we do in the exercise.',
        'தேர்வின் விற்பனையைப் பகுதியின் மொத்தத்தால் வகுக்கவும். மொத்தத்தைத் தனி அளவீடாகச் சேமிக்கலாம். இங்கே நேரடியாக வகுத்தல் சூத்திரத்திற்குள் எழுதுவோம்.',
      ],
    ],
    predict: [
      'Clear Category, keep Region',
      'If you clear the region too, will the answer get larger or smaller? Compare the two denominators.',
      'பகுதியையும் நீக்கினால் பங்கு அதிகமாகுமா குறையுமா? இரண்டு மொத்தங்களையும் ஒப்பிடுங்கள்.',
    ],
    result: [
      'North · Electronics → 61.01%',
      'The answer is sixty one point zero one percent. Clear the category slicer. One hundred percent is now a useful check because the two amounts must be equal.',
      'அறுபத்து ஒன்று புள்ளி பூஜ்ஜியம் ஒன்று சதவீதம். வகைத் தேர்வை நீக்கினால் நூறு சதவீதம் வர வேண்டும். ஏனென்றால் இப்போது இரண்டு தொகைகளும் சமம்.',
    ],
    task: [
      'Create Share with DIVIDE and CALCULATE. Remove only Products[Category] in the denominator. Change the region and retest.',
      'விற்பனைப் பங்கைக் கணக்கிட வகை வடிகட்டியை மட்டும் கீழ்த்தொகையிலிருந்து நீக்குங்கள். பகுதியை மாற்றி மீண்டும் பாருங்கள்.',
    ],
    cell: 'Share',
    example: 'Share = DIVIDE([Revenue],CALCULATE([Revenue],REMOVEFILTERS(Products[Category])))',
    starter: 'Share = DIVIDE([Revenue],[Revenue])',
    trap: 'Removing all filters discards the region as well. Test a single category and a single region together.',
    quiz: [
      'After clearing only Category, which filter remains here?',
      ['Region', 'None', 'All categories stay excluded'],
      0,
      'Only the specified category filter was removed.',
    ],
    discussion: [
      'What would you check if every category showed 100%?',
      'Display numerator and denominator as two cards. Select one region and category. The denominator should remain constant across categories and change across regions.',
      'இரண்டு தொகைகளையும் தனித்தனியாகக் காட்டுவேன். வகை மாறினாலும் கீழ்த்தொகை மாறக்கூடாது. பகுதி மாறினால் அது மாற வேண்டும்.',
    ],
  },
  {
    id: 'review',
    title: 'Present and defend the dashboard',
    ta: 'அறிக்கையை விளக்கி முடிவெடுப்போம்',
    story: [
      'Revenue or margin?',
      'A store lead wants to expand the department with the best results. First ask what best means. A large sales total and a high profit rate measure different things.',
      'சிறப்பாகச் செயல்படும் பிரிவை விரிவாக்க மேலாளர் விரும்புகிறார். சிறப்பு என்றால் என்ன? மொத்த விற்பனையா, லாப விகிதமா? இரண்டும் வெவ்வேறு கேள்விகள்.',
    ],
    rows: [
      [
        'Cards → Revenue · Earnings · Margin',
        'Start a report page with three cards. Use the existing measures. Check the total against Excel before adding slicers. Display the reporting period and currency.',
        'அறிக்கையில் விற்பனை, லாபம், லாப விகிதம் என மூன்று கார்டுகள் வையுங்கள். முதலில் எக்செல் மொத்தத்துடன் ஒப்பிடுங்கள். காலத்தையும் ரூபாய் என்பதையும் குறிப்பிடுங்கள்.',
      ],
      [
        'Bar chart → Category · Revenue',
        'Put category on the vertical axis and revenue on the horizontal axis. Sort descending. Add a matrix showing profit and margin next to the sales figures.',
        'பட்டை வரைபடத்தில் செங்குத்தாக வகை, கிடைமட்டமாக விற்பனை. அதிகத்திலிருந்து குறைவாக வரிசைப்படுத்துங்கள். அருகில் அட்டவணையில் லாபமும் விகிதமும் வையுங்கள்.',
      ],
      [
        'Slicer → Customers[Region]',
        'Choose South. Read the first bar, then compare the margins. Check the number of orders behind each rate. A small group can be unstable.',
        'தெற்கைத் தேர்வு செய்யுங்கள். முதல் பட்டையைப் பார்த்த பிறகு விகிதங்களை ஒப்பிடுங்கள். ஒவ்வொரு வகையிலும் எத்தனை ரசீதுகள் உள்ளன என்று பாருங்கள். சிறு குழுவின் முடிவு மாறலாம்.',
      ],
      [
        'Refresh → Reconcile → Review access',
        'Before sharing, refresh and check row count, date range and totals again. Review who should see the report. A slicer alone does not restrict access to data.',
        'பகிரும் முன் புதுப்பித்து வரிசைகளின் எண்ணிக்கை, தேதிகள், மொத்தம் ஆகியவற்றைச் சரிபாருங்கள். யாருக்கு அனுமதி என்று பாருங்கள். வடிகட்டி மட்டும் அணுகலைத் தடுக்காது.',
      ],
    ],
    predict: [
      'Does one group lead both?',
      'Which department in the south sells the most, and which keeps the most profit per rupee?',
      'தெற்கில் அதிக விற்பனை எந்தப் பிரிவு? ஒரு ரூபாய் விற்பனைக்கு அதிக லாபம் தரும் பிரிவு எது?',
    ],
    result: [
      'South · Electronics vs Accessories',
      'Electronics leads sales. Accessories leads margin. These figures describe past orders. They cannot predict what happens if we move the advertising budget.',
      'மின்னணுப் பொருட்கள் விற்பனையில் முதல் இடம். உதிரிப் பொருட்கள் லாப விகிதத்தில் முதல் இடம். விளம்பரச் செலவை மாற்றினால் என்ன நடக்கும் என்று இந்த எண்களால் மட்டும் சொல்ல முடியாது.',
    ],
    task: [
      'Now investigate West on your own. Reconcile revenue, identify both leaders and explain a next step with a limitation.',
      'இப்போது மேற்கு பகுதியை நீங்களே ஆய்வு செய்யுங்கள். விற்பனையையும் இரு முன்னணி வகைகளையும் சரிபார்த்து அடுத்த நடவடிக்கையையும் ஒரு வரம்பையும் விளக்குங்கள்.',
    ],
    mins: 45,
    trap: 'A slicer is for exploration. Set permissions separately and test the report as the intended reader.',
    quiz: [
      'Which conclusion can the report support?',
      [
        'A promotion caused the margin',
        'Past margins differ across categories',
        'More spending will increase profit',
      ],
      1,
      'There was no controlled change to spending. The workbook supports descriptive comparisons.',
    ],
    discussion: [
      'How would you validate this dashboard before release?',
      'Reconcile the unfiltered cards with the workbook. Test region and category intersections, a blank denominator and a refresh. State what the numbers cannot tell us.',
      'வடிகட்டாத மொத்தத்தை மூலத்துடன் ஒப்பிட்டு, இரு வடிகட்டிகள், வெற்றிட விடை, புதுப்பிப்பு ஆகியவற்றைச் சோதிப்பேன். முடிவின் வரம்பையும் விளக்குவேன்.',
    ],
  },
].map((u) => ({ ...u, group: 'Power BI' }))

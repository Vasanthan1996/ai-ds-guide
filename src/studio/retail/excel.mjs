// Each frame is a visible action, an English explanation and a Tamil explanation.
export default [
  {
    id: 'bill',
    title: 'Read a bill and fill a formula',
    ta: 'ரசீதிலிருந்து முதல் சூத்திரம் வரை',
    story: [
      'One laptop · 5% off',
      'A customer in Coimbatore bought a laptop. The price tag says fifty two thousand rupees. The receipt is smaller. Before calling the cashier, let us rebuild the bill from the order.',
      'கோவையில் ஒருவர் மடிக்கணினி வாங்குகிறார். விலை ஐம்பத்து இரண்டாயிரம் ரூபாய். ஆனால் ரசீதில் சற்றுக் குறைவாக இருக்கிறது. கடைக்காரரிடம் கேட்பதற்கு முன் கணக்கை நாமே போட்டுப் பார்ப்போம்.',
    ],
    rows: [
      [
        'Sales!E2   →   1',
        'Open the Sales sheet. A column has a letter and a row has a number. The first row names the columns. Read E two, the quantity on our first receipt.',
        'சேல்ஸ் தாளைத் திறக்கலாம். மேலே எழுத்து, இடப்பக்கம் வரிசை எண். முதல் வரியில் தலைப்புகள். ஈ என்ற நிரலும் இரண்டாம் வரியும் சந்திக்கும் இடத்தில் எண்ணிக்கை ஒன்று.',
      ],
      [
        '=E2*F2',
        'In the empty cell K two, start with an equals sign. Multiply the quantity by the unit price in F two. The star means multiply. This is the price before discount.',
        'காலியாக இருக்கும் கே இரண்டு கட்டத்தில் சமக்குறி போடுங்கள். எண்ணிக்கையை எஃப் இரண்டில் இருக்கும் விலையால் பெருக்குவோம். நட்சத்திரக் குறி என்றால் பெருக்கல். இன்னும் தள்ளுபடி கழிக்கவில்லை.',
      ],
      [
        '1-G2   →   95%',
        'G two holds five percent. Think of one as the whole bill. Subtract the discount to get the fraction the customer actually pays.',
        'ஜி இரண்டில் ஐந்து சதவீதம் தள்ளுபடி. முழு விலையையும் ஒன்று என எடுத்துக்கொள்ளுங்கள். அதிலிருந்து ஐந்து சதவீதத்தைக் கழித்தால் செலுத்த வேண்டியது தொண்ணூற்று ஐந்து சதவீதம்.',
      ],
      [
        '=E2*F2*(1-G2)',
        'Put that subtraction in brackets. Multiply the original amount by the remaining fraction. Fill down from K two. Relative references change to E three, F three and G three on the next order.',
        'கழித்தலை அடைப்புக்குறிக்குள் வைத்து மொத்த விலையால் பெருக்குங்கள். கே இரண்டிலிருந்து கீழே நகலெடுங்கள். அடுத்த வரியில் ஈ மூன்று, எஃப் மூன்று, ஜி மூன்று என்று முகவரிகள் மாறும்.',
      ],
    ],
    predict: [
      'What should K2 contain?',
      'How much remains after a saving of two thousand six hundred rupees? Pause and enter the formula.',
      'இரண்டாயிரத்து அறுநூறு ரூபாய் சேமித்தால் எவ்வளவு கொடுக்க வேண்டும்? இங்கே நிறுத்தி சூத்திரத்தை எழுதிப் பாருங்கள்.',
    ],
    result: [
      'K2 = 49,400',
      'Forty nine thousand four hundred agrees with H two. Check row three as well. Twelve units at four hundred and fifty, without a discount, give five thousand four hundred.',
      'நாற்பத்தொன்பதாயிரத்து நானூறு ரூபாய். எச் இரண்டுடன் பொருந்துகிறது. மூன்றாம் வரியில் தள்ளுபடி இல்லை. நானூற்று ஐம்பது ரூபாய் விலையில் பன்னிரண்டு பொருட்கள். மொத்தம் ஐந்தாயிரத்து நானூறு.',
    ],
    task: [
      'In K2 calculate net sales from E, F and G. Fill down and inspect the first seven receipts.',
      'ஈ, எஃப், ஜி நிரல்களைப் பயன்படுத்தி கே இரண்டில் விற்பனைத் தொகையைக் கணக்கிடுங்கள். முதல் ஏழு ரசீதுகளை ஒப்பிடுங்கள்.',
    ],
    cell: 'K2',
    example: '=E2*F2*(1-G2)',
    starter: '=E2*F2',
    trap: 'A fixed reference such as $G$2 would give every order the first discount.',
    quiz: [
      'What changes when you copy =E2*F2 down one row?',
      ['=E2*F2', '=E3*F3', '=F2*G2'],
      1,
      'The row shifts for each relative reference.',
    ],
    discussion: [
      'How do you check a new calculated column?',
      'Rebuild a known bill by hand. Check a no-discount order, then compare every result with the ledger before investigating the exceptions.',
      'முதலில் தெரிந்த ஒரு ரசீதை கையால் கணக்கிடுவேன். தள்ளுபடி இல்லாத ரசீதையும் மொத்தக் கணக்கில் வேறுபடும் வரிகளையும் பார்ப்பேன்.',
    ],
  },
  {
    id: 'audit',
    title: 'Investigate rounding differences',
    ta: 'அரை ரூபாய் வேறுபாட்டை ஆராய்வோம்',
    story: [
      '74 lines need review',
      'The finance team asks whether the order file is wrong. Open row thirty seven. Thirteen computer mice were sold at four hundred and fifty rupees each, with fifteen percent off.',
      'கணக்குப் பிரிவு கோப்பில் பிழையா என்று கேட்கிறது. முப்பத்தேழாம் வரியைப் பாருங்கள். ஒவ்வொன்றும் நானூற்று ஐம்பது ரூபாய் என பதின்மூன்று மவுஸ்கள். பதினைந்து சதவீதத் தள்ளுபடி.',
    ],
    rows: [
      [
        'K37 = 13*450*(1-15%)',
        'Use the calculated amount from our previous step. The customer owes four thousand nine hundred and seventy two rupees and fifty paise before any rounding to whole rupees.',
        'முந்தைய சூத்திரத்தின்படி நான்காயிரத்து தொள்ளாயிரத்து எழுபத்து இரண்டு ரூபாய் ஐம்பது காசு. இன்னும் முழு ரூபாயாக மாற்றவில்லை.',
      ],
      [
        '=K2-H2',
        'In L two subtract recorded sales from calculated sales. On row thirty seven, the recorded amount is fifty paise lower. The direction matters when investigating.',
        'எல் இரண்டில் கணக்கிட்ட தொகையிலிருந்து பதிவான தொகையைக் கழிப்போம். முப்பத்தேழாம் வரியில் பதிவு ஐம்பது காசு குறைவு. எது அதிகம் என்று தெரிகிறது.',
      ],
      [
        '=ABS(K2-H2)',
        'Some receipts differ the other way. Absolute value makes both directions positive. Otherwise one overstatement can hide an understatement.',
        'வேறு சில ரசீதுகளில் பதிவு அதிகம். ஏ பி எஸ் பயன்படுத்தினால் இரு திசையிலும் வித்தியாசத்தின் அளவு கிடைக்கும். கூட்டினால் ஒரு பிழை இன்னொன்றை மறைக்காது.',
      ],
      [
        '=IF(ABS(K2-H2)>0.01,"Review","OK")',
        'Use IF to label differences larger than one paisa. The first quoted word is the result when the test is true. The second is for everything within tolerance. Copy down.',
        'ஒரு காசுக்கு மேல் வேறுபாடு இருந்தால் ரிவ்யூ, இல்லையென்றால் ஓகே. இஃப் சூத்திரத்தில் முதலில் சோதனை, பிறகு சரி என்றால் ஒரு சொல், தவறு என்றால் அடுத்த சொல். கீழே நகலெடுங்கள்.',
      ],
    ],
    predict: [
      'Review or OK?',
      'Should a difference of minus fifty paise pass this check? Think before you run.',
      'மைனஸ் ஐம்பது காசு என்றால் சோதனையில் என்ன வரும்? இயக்கும் முன் யோசியுங்கள்.',
    ],
    result: [
      '74 Review · 2,326 OK',
      'Both signs trigger a review. Seventy four receipts differ by half a rupee. This is evidence of a rounding difference. Ask which rounding policy was used before replacing any stored amount.',
      'இரு திசையிலும் சோதனை வேலை செய்கிறது. எழுபத்து நான்கு ரசீதுகளில் அரை ரூபாய் வித்தியாசம். பதிவை மாற்றும் முன் முழு ரூபாயாக மாற்றிய விதியைக் கேட்டறிய வேண்டும்.',
    ],
    task: [
      'In L2 flag differences above ₹0.01 in either direction as Review. Otherwise return OK. K is the unrounded calculation.',
      'ஒரு காசுக்கு மேல் இரு திசையிலும் வேறுபட்டால் ரிவ்யூ எனவும் மற்றவற்றுக்கு ஓகே எனவும் காட்டுங்கள்.',
    ],
    cell: 'L2',
    example: '=IF(ABS(K2-H2)>0.01,"Review","OK")',
    starter: '=IF(K2-H2>0.01,"Review","OK")',
    trap: 'The stored sales are the reporting source. Preserve them until the business owner approves a change.',
    quiz: [
      'What can a zero sum of signed differences hide?',
      ['Opposite errors that cancel', 'A missing formula in every row', 'Nothing'],
      0,
      'Compare absolute differences per row before combining them.',
    ],
    discussion: [
      'Would you overwrite the 74 rows?',
      'Keep original values and a separate exception column. Inspect both signs, confirm the policy, quantify the impact and get approval for any correction.',
      'மூலத்தை மாற்றாமல் தனியே வேறுபாடுகளைப் பதிவிடுவேன். இரு திசைகளையும் பார்த்து விதியை உறுதிசெய்து அனுமதி பெற்ற பிறகே திருத்துவேன்.',
    ],
  },
  {
    id: 'lookup',
    title: 'Look up a product category',
    ta: 'பொருள் குறியீட்டிலிருந்து வகையைத் தேடுவோம்',
    story: [
      'P01 → which shelf?',
      'The store manager wants a report by department. Sales has product codes. The names and departments live in a separate list, like an index at the back of a book.',
      'கடை மேலாளருக்கு பொருள் வகை வாரியாக விற்பனை வேண்டும். விற்பனைத் தாளில் குறியீடு மட்டுமே உள்ளது. புத்தகத்தின் பின்னுள்ள அட்டவணை போல இன்னொரு தாளில் பெயரும் வகையும் இருக்கின்றன.',
    ],
    rows: [
      [
        'Sales!D2   →   P01',
        'D two contains the product code. Two customers may buy the same product. A customer code would answer a different question.',
        'டி இரண்டில் பொருளின் குறியீடு. ஒரே பொருளை இருவர் வாங்கலாம். வாடிக்கையாளரின் குறியீட்டை இங்கே பயன்படுத்தக் கூடாது.',
      ],
      [
        'Products!$A$2:$C$9',
        'Open Products. The first column is the key. The third is category. The dollar signs lock the lookup table as you fill the formula down.',
        'ப்ராடக்ட்ஸ் தாளில் முதல் நிரல் குறியீடு, மூன்றாவது நிரல் வகை. டாலர் குறி வைத்தால் கீழே நகலெடுத்தாலும் தேடும் அட்டவணை நகராது.',
      ],
      [
        '=VLOOKUP(D2,Products!$A$2:$C$9,3,FALSE)',
        'In M two use V lookup. Give it the code, the fixed table, the third column and false for an exact match. A nearby code is a different product.',
        'எம் இரண்டில் வி லுக்கப் எழுதுவோம். முதலில் குறியீடு, அடுத்தது நிலையான அட்டவணை, பிறகு மூன்று. கடைசியில் ஃபால்ஸ் என்றால் சரியான குறியீடு மட்டுமே பொருந்தும்.',
      ],
      [
        '=XLOOKUP(D2,Products!$A$2:$A$9,Products!$C$2:$C$9)',
        'With X lookup you can name the search and return columns separately. Exact matching is the default here. A missing key should be investigated.',
        'எக்ஸ் லுக்கப்பில் தேடும் நிரலையும் விடை வரும் நிரலையும் தனித்தனியாகக் கொடுக்கலாம். குறியீடு இல்லையென்றால் அதை விசாரிக்க வேண்டும்.',
      ],
    ],
    predict: [
      'P03 → ?',
      'Check the second receipt. Which department contains the mouse?',
      'இரண்டாவது ரசீதில் உள்ள மவுஸ் எந்த வகையில் உள்ளது என்று பாருங்கள்.',
    ],
    result: [
      'P03 → Accessories',
      'We get Accessories. The laptop maps to Electronics. Make sure the product list contains each code once, because a lookup could silently return the first duplicate.',
      'மவுஸ் உதிரிப் பொருட்கள் வகையிலும் மடிக்கணினி மின்னணுப் பொருட்கள் வகையிலும் வருகின்றன. பட்டியலில் ஒரே குறியீடு இருமுறை இருந்தால் முதல் விடை மட்டும் வரலாம்.',
    ],
    task: [
      'In M2 return the category for D2 with an exact lookup. Lock the reference ranges and fill down.',
      'டி இரண்டில் உள்ள பொருளின் வகையைத் துல்லியமாகத் தேடுங்கள். அட்டவணையை நிலையாக வைத்துக் கீழே நகலெடுங்கள்.',
    ],
    cell: 'M2',
    example: '=VLOOKUP(D2,Products!$A$2:$C$9,3,FALSE)',
    starter: '=VLOOKUP(D2,Products!$A$2:$C$9,2,FALSE)',
    trap: 'If XLOOKUP is unavailable, use the exact VLOOKUP shown here. An approximate match can return another product.',
    quiz: [
      'Which part should move on the next row?',
      ['The Products table', 'The category column number', 'The order’s product reference'],
      2,
      'The order changes. The catalogue stays fixed.',
    ],
    discussion: [
      'How do you know a lookup is reliable?',
      'Check that the key is unique in Products and every sales key is present. Sample the output and investigate unmatched rows.',
      'பொருள் பட்டியலில் ஒவ்வொரு குறியீடும் ஒரே முறை உள்ளதா என்றும் விற்பனைக் குறியீடுகள் அனைத்தும் கிடைக்கின்றனவா என்றும் பார்ப்பேன்.',
    ],
  },
  {
    id: 'sumifs',
    title: 'Total sales with two conditions',
    ta: 'இரண்டு நிபந்தனைகளில் விற்பனை',
    story: [
      'P01 · No discount',
      'The manager asks how many rupees came from laptop orders at full price. Counting orders will not tell us the amount collected. We need a conditional sum.',
      'தள்ளுபடி இல்லாமல் விற்ற மடிக்கணினிகளால் எத்தனை ரூபாய் வந்தது? ரசீதுகளை எண்ணினால் தொகை தெரியாது. நிபந்தனையுடன் கூட்ட வேண்டும்.',
    ],
    rows: [
      [
        '=SUM(H2:H2401)',
        'Column H holds recorded sales. The colon includes every cell between the two addresses. Row one is a heading, so two thousand four hundred orders end on row twenty four hundred and one.',
        'எச் நிரலில் பதிவான விற்பனை உள்ளது. இரு முகவரிகளுக்கும் இடையில் உள்ள எல்லாக் கட்டங்களையும் எடுக்கிறோம். முதல் வரி தலைப்பு என்பதால் கடைசி வரி இரண்டாயிரத்து நானூற்று ஒன்று.',
      ],
      [
        'D2:D2401   →   "P01"',
        'The first test selects only the laptop code in column D. Put text codes in double quotes, including the zero.',
        'டி நிரலில் மடிக்கணினிக் குறியீடு மட்டும் வேண்டும். எழுத்தையும் பூஜ்ஜியத்தையும் சேர்த்து இரட்டை மேற்கோள் குறிக்குள் எழுதுங்கள்.',
      ],
      [
        'G2:G2401   →   0',
        'The second test keeps rows with zero discount. A laptop sold at ten percent off fails this condition. Each range must cover the same rows.',
        'ஜி நிரலில் தள்ளுபடி பூஜ்ஜியமாக இருக்க வேண்டும். பத்து சதவீதம் தள்ளுபடி இருந்தால் அந்த ரசீது வராது. எல்லா நிரல்களிலும் ஒரே வரம்பு வேண்டும்.',
      ],
      [
        '=SUMIFS(H2:H2401,D2:D2401,"P01",G2:G2401,0)',
        'Start SUM I F S with the amount range. Then add one range and one condition for each test. Both tests must pass on the same receipt.',
        'சம் இஃப்ஸ் சூத்திரத்தில் முதலில் கூட்ட வேண்டிய நிரல். பிறகு ஒவ்வொரு நிபந்தனைக்கும் நிரலும் மதிப்பும் ஒரு ஜோடி. ஒரே ரசீதில் இரண்டும் பொருந்த வேண்டும்.',
      ],
    ],
    predict: [
      'Does the first order count?',
      'The first order was for a laptop. Look at the discount again before including it.',
      'முதல் ரசீது மடிக்கணினிதான். ஆனால் சேர்ப்பதற்கு முன் தள்ளுபடியை மீண்டும் பாருங்கள்.',
    ],
    result: [
      'P01 · ₹1,79,40,000',
      'The first order is excluded. The remaining full price laptop sales total one crore seventy nine lakh forty thousand rupees. Change the code to compare another product.',
      'முதலில் தள்ளுபடி இருப்பதால் அந்த ரசீது வராது. தள்ளுபடி இல்லாத மடிக்கணினிகளின் விற்பனை ஒரு கோடியே எழுபத்து ஒன்பது லட்சத்து நாற்பதாயிரம் ரூபாய்.',
    ],
    task: [
      'Sum recorded sales for full-price laptops, code P01. Include all 2,400 orders in the ranges.',
      'தள்ளுபடி இல்லாத மடிக்கணினிகளின் விற்பனையைக் கூட்டுங்கள். எல்லா ரசீதுகளையும் வரம்பில் சேருங்கள்.',
    ],
    cell: 'O2',
    example: '=SUMIFS(H2:H2401,D2:D2401,"P01",G2:G2401,0)',
    starter: '=SUMIFS(H2:H2401,D2:D2401,"P01")',
    trap: 'A discount of zero is a numeric test. Do not add the discount column or use a different starting row.',
    quiz: [
      'How does SUMIFS combine these conditions?',
      ['Either may match', 'Both must match the same row', 'The second test replaces the first'],
      1,
      'The ranges correspond row by row.',
    ],
    discussion: [
      'How would you independently verify a conditional total?',
      'Filter D to P01 and G to zero. Use a PivotTable or SUBTOTAL on visible Sales and compare the results.',
      'குறியீட்டையும் தள்ளுபடியையும் வடிகட்டி தெரியும் விற்பனையை மட்டும் கூட்டி ஒப்பிடுவேன்.',
    ],
  },
  {
    id: 'pivot',
    title: 'Build and reconcile a PivotTable',
    ta: 'பிவட் அட்டவணையைச் சரிபார்ப்போம்',
    story: [
      'Which product earns more?',
      'Our manager now wants every product on one page. Instead of writing eight separate formulas, let Excel form groups and total each group.',
      'இப்போது எட்டு பொருட்களையும் ஒரே பக்கத்தில் பார்க்க வேண்டும். எட்டு சூத்திரங்கள் எழுதாமல் பொருள் வாரியாகப் பிரித்துக் கூட்டலாம்.',
    ],
    rows: [
      [
        'Sales!A1:J2401',
        'Select the complete original rectangle with its headers. Use Insert, PivotTable, and a new worksheet. Exclude the separate summary in column O.',
        'தலைப்புகளுடன் மூலத் தரவை மட்டும் தேர்ந்தெடுங்கள். இன்சர்ட் பகுதியில் பிவட் டேபிளைத் தேர்ந்தெடுத்து புதிய தாளில் வையுங்கள். ஏற்கெனவே கூட்டிய தொகையைச் சேர்க்காதீர்கள்.',
      ],
      [
        'Rows   →   ProductID',
        'Put product code in Rows. Every matching order rolls up to one product line. Count the distinct products before choosing a winner.',
        'ரோஸ் பகுதியில் பொருள் குறியீட்டை இடுங்கள். ஒரே குறியீட்டில் உள்ள எல்லா ரசீதுகளும் ஒரு வரியில் சேர்ந்துவிடும். மொத்தம் எத்தனை பொருட்கள் என்று எண்ணுங்கள்.',
      ],
      [
        'Values   →   Sum of Profit',
        'Drag Profit to Values. Check that Excel says sum. A count tells us how often the product appeared. It cannot tell us how much profit it earned.',
        'வேல்யூஸ் பகுதியில் லாபத்தை இடுங்கள். சம் என்று உள்ளதா என்று பாருங்கள். கவுண்ட் என்றால் ரசீதுகள் எத்தனை என்று தெரியும். லாபம் எவ்வளவு என்று தெரியாது.',
      ],
      [
        'Grand Total   ↔   SUM(J2:J2401)',
        'Sort largest first. Compare the grand total to a separate sum of column J. After changing source rows, refresh the pivot and repeat this check.',
        'அதிக லாபத்தை முதலில் காட்ட வரிசைப்படுத்துங்கள். கடைசி மொத்தத்தை ஜே நிரலின் கூட்டுத்தொகையுடன் ஒப்பிடுங்கள். மூலத் தரவு மாறினால் புதுப்பித்து மறுபடியும் சரிபாருங்கள்.',
      ],
    ],
    predict: [
      'Most orders = most profit?',
      'Does the most frequent item have to generate the highest total profit? Change the value field to test it.',
      'அதிக ரசீதுகளில் உள்ள பொருள்தான் அதிக லாபம் தருமா? கூட்ட வேண்டிய நிரலை மாற்றிப் பாருங்கள்.',
    ],
    result: [
      'P01 · ₹34,92,200',
      'Laptop orders earn thirty four lakh ninety two thousand two hundred rupees of profit. All eight products together must reconcile to one crore twenty lakh eight thousand six hundred and thirty eight.',
      'மடிக்கணினியின் லாபம் முப்பத்து நான்கு லட்சத்து தொண்ணூற்று இரண்டாயிரத்து இருநூறு ரூபாய். எட்டு பொருட்களின் மொத்த லாபம் ஒரு கோடியே இருபது லட்சத்து எட்டாயிரத்து அறுநூற்று முப்பத்து எட்டு ரூபாய்.',
    ],
    task: [
      'Group by ProductID, sum Profit and enter the leading code and grand total.',
      'பொருள் குறியீடு வாரியாக லாபத்தைக் கூட்டி முதல் இடத்தையும் மொத்தத்தையும் எழுதுங்கள்.',
    ],
    trap: 'A pivot can still display yesterday’s result. Check the source range and refresh after adding rows.',
    quiz: [
      'Which value field answers how many orders were recorded?',
      ['Sum of Profit', 'Sum of Sales', 'Count of OrderID'],
      2,
      'Each order ID occurs once in this workbook. Confirm that grain before counting another file.',
    ],
    discussion: [
      'Why might a pivot disagree with the raw data?',
      'Check the source range, refresh, filters, text stored as numbers and whether the value is Count instead of Sum. Reconcile one product before comparing totals.',
      'மூல வரம்பு, புதுப்பித்த நேரம், வடிகட்டி, எண்களின் வகை, கூட்டலா எண்ணிக்கையா என்று சரிபார்ப்பேன்.',
    ],
  },
]

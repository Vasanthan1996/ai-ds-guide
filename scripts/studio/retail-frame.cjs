// An animated reconstruction of a teaching example, never a recording of Excel.
module.exports = function retailFrame({
  story,
  n,
  progress,
  k,
  box,
  line,
  text,
  mid,
  ink,
  mint,
  violet,
  gold,
  paper,
  ta,
}) {
  const id = story.id
  const money = (v) => v.toLocaleString('en-IN')
  const source = story.rows[n][0]
  box(40, 150, 880, 328, 18, paper)
  box(56, 162, 848, 66, 12, ink)
  text('fx', 78, 195, 34, 52, '#b5afff', 'Notes')
  let t = source.slice(0, Math.max(1, Math.ceil(progress * source.length)))
  text(t, 138, 195, 29, 739, '#fff', 'DejaVu Sans Mono')
  const center = (s, x, y, w, color = ink, sz = 25) =>
    text(s, x, y, sz, w - 10, color, 'Board', 'center')
  function grid(data, chosen = [], start = 65, width = 830) {
    const cellWidth = width / data[0].length
    data.forEach((row, i) =>
      row.forEach((s, j) => {
        const x = start + j * cellWidth,
          y = 246 + i * 53
        const mark = i && chosen.includes(j)
        box(x, y, cellWidth - 3, 50, 6, !i ? '#e5e5f6' : mark ? '#d3f4e7' : '#f0f3f7')
        if (mark) line(x, y + 48, x + (cellWidth - 3) * progress, y + 48, mint, 3)
        center(s, x + (cellWidth - 3) / 2, y + 25, cellWidth - 4, mark ? mint : ink, 23)
      }),
    )
  }
  function tile(x, y, w, title, value, active) {
    box(x, y, w, 134, 13, active ? '#e5e1ff' : '#e8f6f0')
    center(title, x + w / 2, y + 38, w - 12, active ? violet : mint, 23)
    center(value, x + w / 2, y + 86, w - 18, ink, 34)
    line(x + 20, y + 118, x + 20 + (w - 40) * progress, y + 118, active ? violet : mint, 4)
  }
  if (id === 'bill') {
    grid(
      [
        ['Row', 'E · Qty', 'F · Price', 'G · Off', 'K · Net'],
        ['2', '1', '52,000', '5%', n > 2 ? '49,400' : '?'],
        ['3', '12', '450', '0%', n > 2 ? '5,400' : '?'],
        ['4', '4', '2,200', '0%', n > 2 ? '8,800' : '?'],
      ],
      [[1], [1, 2], [3], [4]][n],
    )
  } else if (id === 'audit') {
    grid(
      [
        ['Row', 'K · Exact', 'H · Booked', n < 2 ? 'K − H' : 'ABS', 'L · Flag'],
        ...[
          [37, '4,972.50', '4,972', '+0.50'],
          [64, '2,677.50', '2,678', '−0.50'],
          [2, '49,400', '49,400', '0.00'],
        ].map(([r, a, b, d], j) => [
          String(r),
          a,
          b,
          n === 0 ? '?' : n === 1 ? d : d.replace(/^[+−]/, ''),
          n < 3 ? '?' : j === 2 ? 'OK' : 'Review',
        ]),
      ],
      [[1], [1, 2], [3], [4]][n],
    )
  } else if (id === 'lookup') {
    grid(
      [
        ['Sales · D', 'Products · A', 'B · Product', 'C · Category'],
        ['P01', 'P01', 'Laptop', n < 2 ? '?' : 'Electronics'],
        ['P03', 'P03', 'Mouse', n < 2 ? '?' : 'Accessories'],
        ['P08', 'P08', 'Headset', n < 2 ? '?' : 'Accessories'],
      ],
      [[0], [1], [1, 3], [0, 3]][n],
    )
  } else if (id === 'sumifs') {
    grid(
      [
        ['Row', 'D · Code', 'G · Off', 'H · Sales', 'Keep?'],
        ['2', 'P01', '5%', '49,400', n < 2 ? '?' : 'No'],
        ['3', 'P03', '0%', '5,400', n < 1 ? '?' : 'No'],
        ['17', 'P01', '0%', '1,56,000', n < 2 ? '?' : 'Yes'],
      ],
      [[3], [1], [2], [4]][n],
    )
  } else if (id === 'pivot') {
    grid(
      [
        ['ProductID', 'Orders', 'Profit'],
        ['P01', '279', n < 2 ? '?' : '34,92,200'],
        ['P03', '486', n < 2 ? '?' : '9,79,473'],
        ['All 8 products', '2,400', n < 3 ? '?' : '1,20,08,638'],
      ],
      [[0, 1, 2], [0], [2], [2]][n],
    )
  } else if (id === 'clean') {
    grid(
      [
        ['OrderID', 'OrderDate', 'Quantity', 'Discount', 'Key'],
        ['Text', 'Date', 'Whole', 'Decimal', 'Text'],
        ['SO10001', '01 Apr 24', '1', '0.05', n === 3 ? 'P01' : '" P01 "'],
        ['SO10002', '01 Apr 24', '12', '0.00', 'P03'],
      ],
      [[0, 1, 2, 3, 4], [0, 1], [2, 3], [4]][n],
    )
  } else if (id === 'model') {
    tile(62, 272, 228, 'Products', '8', n === 1)
    tile(367, 272, 226, 'Sales', n === 3 ? '113' : '2,400', n === 0)
    tile(672, 272, 226, 'Customers', n === 3 ? 'North' : '16', n >= 2)
    if (n > 0) center('1 → *', 328, 336, 80, mint, 26)
    if (n > 1) text('* ← 1', 632, 336, 24, 66, mint, 'DejaVu Sans', 'center')
    mid(
      n === 3 ? 'North  →  113 orders' : 'ProductID                      CustomerID',
      437,
      24,
      730,
      violet,
    )
  } else if (id === 'margin') {
    grid(
      [
        ['Order', 'Sales', 'Profit', 'Margin'],
        ['A', '10', '5', '50%'],
        ['B', '90', '5', '5.56%'],
        ['Both', '100', '10', n < 2 ? '?' : n === 2 ? '0.10' : '10.00%'],
      ],
      [[1], [2], [1, 2], [3]][n],
    )
  } else if (id === 'share') {
    tile(62, 276, 258, 'Electronics', money(1849800), n === 0)
    tile(350, 276, 266, 'North', n < 1 ? '?' : money(3031914), n === 1 || n === 2)
    tile(646, 276, 252, 'Share', n === 3 ? '61.01%' : '?', n === 3)
    mid('North   /   Electronics', 442, 24, 710, mint)
  } else {
    const reg = n >= 2
    const rows = reg
      ? [
          ['Electronics', 40901100],
          ['Furniture', 9876575],
          ['Accessories', 7091228],
        ]
      : [
          ['Electronics', 47499450],
          ['Furniture', 12566275],
          ['Accessories', 8728443],
        ]
    text(reg ? 'South' : 'All regions', 70, 270, 24, 216, violet)
    text('Sales · INR', 324, 270, 24, 236, mint)
    rows.forEach(([label, v], j) => {
      const y = 314 + j * 53
      text(label, 70, y, 23, 202)
      box(
        279,
        y - 15,
        Math.max(1, (v / rows[0][1]) * 372 * progress),
        30,
        4,
        [violet, mint, '#d18d00'][j],
      )
      text(money(v), 877, y, 23, 202, ink, 'Board', 'right')
    })
  }
}

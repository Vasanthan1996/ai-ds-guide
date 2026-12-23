// Only for the committed teaching workbook. This is deliberately not an XLSX upload parser.
import { unzipSync, strFromU8 } from 'fflate'
import { readFileSync } from 'node:fs'
export function retailData() {
  const bytes = readFileSync(new URL('../../static/downloads/data/retail_sales.xlsx', import.meta.url))
  const zip = unzipSync(bytes)
  const xml = (name) => strFromU8(zip['xl/' + name + '.xml'])
  const strings = [...xml('sharedStrings').matchAll(/<si><t>([^<]*)<\/t><\/si>/g)].map((m) =>
    m[1].replaceAll('&amp;', '&'),
  )
  const tables = ['Sales', 'Products', 'Customers'].map((name, i) => {
    if (!xml('workbook').includes('name="' + name + '" sheetId="' + (i + 1) + '"'))
      throw Error('Check the sheet order')
    const rows = [...xml('worksheets/sheet' + (i + 1)).matchAll(/<row [^>]+>(.*?)<\/row>/gs)].map(
      (match, index) => {
        const cells = [...match[1].matchAll(/<c r="([A-Z]\d+)"([^>]*)><v>([^<]+)<\/v><\/c>/g)]
        if (cells.length !== (i ? 5 : 10)) throw Error('Unexpected shape in ' + name)
        return cells.map(([, address, attr, value], c) => {
          if (address !== String.fromCharCode(65 + c) + (index + 1))
            throw Error('Check blank cells in ' + name)
          const parsed = attr.includes('t="s"') ? strings[Number(value)] : Number(value)
          if (parsed === undefined || Number.isNaN(parsed)) throw Error('Check source at ' + address)
          return parsed
        })
      },
    )
    if (rows.length !== [2401, 9, 17][i] || new Set(rows.map((r) => r[0])).size !== rows.length)
      throw Error('Check keys and record count in ' + name)
    return rows
  })
  const [sales, products, customers] = tables
  if (
    sales[0].join() !==
      'OrderID,OrderDate,CustomerID,ProductID,Quantity,UnitPrice,Discount,Sales,Cost,Profit' ||
    products[0][2] !== 'Category' ||
    customers[0][3] !== 'Region'
  )
    throw Error('Workbook headers changed')
  for (const row of sales.slice(1)) {
    if (
      !products.some((p) => p[0] === row[3]) ||
      !customers.some((c) => c[0] === row[2]) ||
      row[7] - row[8] !== row[9]
    )
      throw Error('Review order ' + row[0])
  }
  // Only the columns used for filtering, no customer names.
  return {
    sales: sales.slice(1),
    products: products.slice(1).map((v) => v.slice(0, 3)),
    customers: customers.slice(1).map((v) => [v[0], v[3]]),
  }
}

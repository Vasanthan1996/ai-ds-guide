import { unzipSync, strFromU8 } from 'fflate'

export async function extract(file) {
  if (file.size > 6 * 1024 * 1024)
    throw Error('Choose a file under 6 MB or paste just the project section.')
  const extension = file.name.toLowerCase().split('.').pop()
  if (extension === 'txt') return file.text()
  const data = new Uint8Array(await file.arrayBuffer())
  if (extension === 'docx') {
    const name = 'word/document.xml'
    const docs = unzipSync(data, {
      filter: (part) => part.name === name && part.originalSize < 4 * 1024 * 1024,
    })
    if (!docs[name]) throw Error('Could not read this Word document. Paste the relevant text instead.')
    const xml = new DOMParser().parseFromString(strFromU8(docs[name]), 'application/xml')
    return [...xml.getElementsByTagNameNS('*', 'p')].map((p) => p.textContent).join('\n')
  }
  if (extension !== 'pdf') throw Error('Choose a TXT, PDF or DOCX file.')
  const pdf = await import('/studio/runtime/pdf.mjs')
  pdf.GlobalWorkerOptions.workerSrc = '/studio/runtime/pdf.worker.mjs'
  const task = pdf.getDocument({ data, isEvalSupported: false, useSystemFonts: true })
  try {
    const doc = await task.promise
    if (doc.numPages > 12) throw Error('Please paste the relevant pages.')
    const text = []
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i)
      const { items } = await page.getTextContent()
      text.push(items.map((item) => (item.str || '') + (item.hasEOL ? '\n' : ' ')).join(''))
    }
    return text.join('\n')
  } finally {
    await task.destroy()
  }
}

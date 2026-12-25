export const MAX_FILE_SIZE = 5 * 1024 * 1024
export const MAX_TEXT_LENGTH = 100_000
const MAX_PDF_PAGES = 50
const MAX_DOCX_EXPANDED_SIZE = 30 * 1024 * 1024
const PARSE_TIMEOUT = 15_000

function validateDocx(buffer: ArrayBuffer) {
  const view = new DataView(buffer)
  const invalid = () => new Error('Invalid or unsupported Word document.')
  let end = -1

  // Locate the ZIP end-of-central-directory record.
  for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 65557); i--) {
    if (
      view.getUint32(i, true) === 0x06054b50 &&
      i + 22 + view.getUint16(i + 20, true) === buffer.byteLength
    ) {
      end = i
      break
    }
  }

  if (end < 0) throw invalid()

  const count = view.getUint16(end + 10, true)
  const size = view.getUint32(end + 12, true)
  let offset = view.getUint32(end + 16, true)

  if (
    view.getUint16(end + 4, true) !== 0 ||
    view.getUint16(end + 6, true) !== 0 ||
    view.getUint16(end + 8, true) !== count ||
    count === 0 || count > 1000 || offset + size !== end
  ) throw invalid()

  let expandedSize = 0
  let hasDocument = false
  let hasContentTypes = false
  const decoder = new TextDecoder()

  for (let entry = 0; entry < count; entry++) {
    if (offset + 46 > end || view.getUint32(offset, true) !== 0x02014b50) {
      throw invalid()
    }

    const flags = view.getUint16(offset + 8, true)
    const nameLength = view.getUint16(offset + 28, true)
    const extraLength = view.getUint16(offset + 30, true)
    const commentLength = view.getUint16(offset + 32, true)
    const next = offset + 46 + nameLength + extraLength + commentLength

    if ((flags & 1) !== 0 || next > end) throw invalid()

    expandedSize += view.getUint32(offset + 24, true)
    if (expandedSize > MAX_DOCX_EXPANDED_SIZE) {
      throw new Error('Word document exceeds the expanded size limit.')
    }

    const name = decoder.decode(new Uint8Array(buffer, offset + 46, nameLength))
    if (name === 'word/document.xml') hasDocument = true
    if (name === '[Content_Types].xml') hasContentTypes = true
    if (name.toLowerCase().endsWith('vbaproject.bin')) throw invalid()

    offset = next
  }

  if (offset !== end || !hasDocument || !hasContentTypes) throw invalid()
}

function extractDocx(buffer: ArrayBuffer): Promise<string> {
  validateDocx(buffer)

  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./docx.worker.ts', import.meta.url), {
      type: 'module',
    })

    function cleanup() {
      window.clearTimeout(timer)
      worker.terminate()
    }

    const timer = window.setTimeout(() => {
      cleanup()
      reject(new Error('Word document took too long to read.'))
    }, PARSE_TIMEOUT)

    worker.onmessage = (event: MessageEvent<{ text?: string; error?: string }>) => {
      cleanup()
      if (typeof event.data.text === 'string') resolve(event.data.text)
      else reject(new Error('Unable to read this Word document.'))
    }

    worker.onerror = () => {
      cleanup()
      reject(new Error('Unable to read this Word document.'))
    }

    worker.postMessage(buffer, [buffer])
  })
}

async function extractPdf(buffer: ArrayBuffer): Promise<string> {
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist')
  const workerUrl = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  GlobalWorkerOptions.workerSrc = workerUrl.default

  const task = getDocument({
    data: new Uint8Array(buffer),
    enableXfa: false,
    stopAtErrors: true,
    disableFontFace: true,
    useWorkerFetch: false,
  })

  let timer: number | undefined

  try {
    const extract = async () => {
      const pdf = await task.promise

      if (pdf.numPages > MAX_PDF_PAGES) {
        throw new Error('PDF exceeds the 50-page limit.')
      }

      let text = ''
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber)
        const content = await page.getTextContent()

        for (const item of content.items) {
          if ('str' in item) text += item.str + (item.hasEOL ? '\n' : ' ')
          if (text.length > MAX_TEXT_LENGTH) {
            throw new Error('Document exceeds the text length limit.')
          }
        }
        text += '\n\n'
      }
      return text
    }

    return await Promise.race([
      extract(),
      new Promise<string>((_, reject) => {
        timer = window.setTimeout(() => {
          reject(new Error('PDF took too long to read.'))
        }, PARSE_TIMEOUT)
      }),
    ])
  } finally {
    window.clearTimeout(timer)
    await task.destroy()
  }
}

export async function extractDocumentText(file: File): Promise<string> {
  if (file.size === 0) throw new Error('This file is empty.')
  if (file.size > MAX_FILE_SIZE) throw new Error('File must be 5 MB or smaller.')

  const extension = file.name.toLowerCase().split('.').pop()
  if (extension !== 'pdf' && extension !== 'docx') {
    throw new Error('Select a PDF or DOCX file.')
  }

  const buffer = await file.arrayBuffer()
  const header = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 5))

  const isPdf = header.length === 5 &&
    String.fromCharCode(...header) === '%PDF-'
  const isZip = header[0] === 0x50 && header[1] === 0x4b &&
    header[2] === 0x03 && header[3] === 0x04

  if ((extension === 'pdf' && !isPdf) || (extension === 'docx' && !isZip)) {
    throw new Error('File contents do not match the selected format.')
  }

  const extracted = extension === 'pdf'
    ? await extractPdf(buffer)
    : await extractDocx(buffer)

  const text = extracted.replace(/\0/g, '').trim()
  if (!text) throw new Error('No readable text found. Scanned PDFs are not supported yet.')
  if (text.length > MAX_TEXT_LENGTH) throw new Error('Document exceeds the text length limit.')

  return text
}
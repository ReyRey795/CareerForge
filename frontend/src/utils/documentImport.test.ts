import { describe, expect, it } from 'vitest'
import { extractDocumentText, MAX_FILE_SIZE } from './documentImport'

describe('document import validation', () => {
  it('rejects empty files', async () => {
    const file = new File([], 'empty.pdf')
    await expect(extractDocumentText(file)).rejects.toThrow('empty')
  })

  it('rejects unsupported formats', async () => {
    const file = new File(['example'], 'resume.exe')
    await expect(extractDocumentText(file)).rejects.toThrow('PDF or DOCX')
  })

  it('rejects files over the size limit', async () => {
    const file = new File([new Uint8Array(MAX_FILE_SIZE + 1)], 'large.pdf')
    await expect(extractDocumentText(file)).rejects.toThrow('5 MB')
  })

  it('rejects a fake PDF regardless of extension', async () => {
    const file = new File(['Not a PDF'], 'fake.pdf')
    await expect(extractDocumentText(file)).rejects.toThrow('do not match')
  })

  it('rejects a fake DOCX regardless of extension', async () => {
    const file = new File(['Not a Word document'], 'fake.docx')
    await expect(extractDocumentText(file)).rejects.toThrow('do not match')
  })

  it('rejects a corrupt or incomplete Word archive', async () => {
    const file = new File([new Uint8Array([0x50, 0x4b, 0x03, 0x04])], 'corrupt.docx')
    await expect(extractDocumentText(file)).rejects.toThrow('Invalid or unsupported')
  })
})
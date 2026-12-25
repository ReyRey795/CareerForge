import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { extractDocumentText, MAX_TEXT_LENGTH } from '../utils/documentImport'
import './DocumentEditor.css'

type DocumentEditorProps = {
  id: string
  title: string
  label: string
  text: string
  onTextChange: (text: string) => void
  onClose: () => void
}

function DocumentEditor({
  id,
  title,
  label,
  text,
  onTextChange,
  onClose,
}: DocumentEditorProps) {
  const [isImporting, setIsImporting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || isImporting) return

    setMessage('')
    setError('')
    setIsImporting(true)

    try {
      const importedText = await extractDocumentText(file)
      if (!mounted.current) return
      onTextChange(importedText)
      setMessage('Document imported. Review the extracted text before analyzing.')
    } catch (error) {
      if (!mounted.current) return
      setError(error instanceof Error ? error.message : 'Unable to import this document.')
    } finally {
      if (mounted.current) setIsImporting(false)
    }
  }

  return (
    <div className="document-editor">
      <div className="editor-heading">
        <div>
          <h3>{title}</h3>
          <p>Import a file or paste text directly.</p>
        </div>
        <button
          className="close-button"
          type="button"
          onClick={onClose}
          disabled={isImporting}
          aria-label={`Close ${title} editor`}
        >
          ×
        </button>
      </div>

      <div className="document-import">
        <label className="field-label" htmlFor={`${id}-file`}>
          Import PDF or Word document
        </label>
        <input
          id={`${id}-file`}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
          disabled={isImporting}
        />
        <small>PDF or DOCX, up to 5 MB. Processed in your browser.</small>
        {isImporting && <p role="status">Reading document...</p>}
        {message && <p role="status">{message}</p>}
        {error && <p className="import-error" role="alert">{error}</p>}
      </div>

      <label className="field-label" htmlFor={`${id}-text`}>
        {label}
      </label>
      <textarea
        id={`${id}-text`}
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        maxLength={MAX_TEXT_LENGTH}
        disabled={isImporting}
        placeholder={`Paste your ${label.toLowerCase()} here...`}
        rows={12}
      />

      <div className="editor-footer">
        <span>{text.length.toLocaleString()} characters</span>
        <button
          className="done-button"
          type="button"
          onClick={onClose}
          disabled={isImporting}
        >
          Done
        </button>
      </div>
    </div>
  )
}

export default DocumentEditor
import DocumentEditor from './DocumentEditor'

type ResumeUploadProps = {
  resumeText: string
  setResumeText: (text: string) => void
  onClose: () => void
}

function ResumeUpload({
  resumeText,
  setResumeText,
  onClose,
}: ResumeUploadProps) {
  return (
    <DocumentEditor
      id="resume"
      title="Resume Content"
      label="Resume text"
      text={resumeText}
      onTextChange={setResumeText}
      onClose={onClose}
    />
  )
}

export default ResumeUpload
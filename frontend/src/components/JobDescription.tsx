import DocumentEditor from './DocumentEditor'

type JobDescriptionProps = {
  jobDescription: string
  setJobDescription: (text: string) => void
  onClose: () => void
}

function JobDescription({
  jobDescription,
  setJobDescription,
  onClose,
}: JobDescriptionProps) {
  return (
    <DocumentEditor
      id="job-description"
      title="Job Description"
      label="Job description text"
      text={jobDescription}
      onTextChange={setJobDescription}
      onClose={onClose}
    />
  )
}

export default JobDescription
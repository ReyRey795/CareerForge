import './CareerJourney.css'
type CareerJourneyProps = {
  hasResume: boolean
  hasJobDescription: boolean
  hasAnalysis: boolean
}

function CareerJourney({
  hasResume,
  hasJobDescription,
  hasAnalysis,
}: CareerJourneyProps) {
  const steps = [
    {
      title: 'Where you are',
      detail: 'Build your candidate profile',
      complete: hasResume,
    },
    {
      title: 'Bridge the gap',
      detail: hasJobDescription
        ? 'Compare against your target role'
        : 'Add your target job description',
      complete: hasAnalysis,
    },
    {
      title: 'Where you’re going',
      detail: 'Find your next development steps',
      complete: hasAnalysis,
    },
  ]

  const activeStep = hasAnalysis ? -1 : hasResume ? 1 : 0

  return (
    <section className="career-journey" aria-label="Your career journey">
      <ol className="journey-steps">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className={`journey-step${step.complete ? ' is-complete' : ''}${index === activeStep ? ' is-active' : ''}`}
            aria-current={index === activeStep ? 'step' : undefined}
          >
            <span className="journey-marker" aria-hidden="true">
              {step.complete ? '✓' : index + 1}
            </span>
            <strong>{step.title}</strong>
            <span className="journey-detail">{step.detail}</span>
            <span className="journey-status">
              {step.complete
                ? 'Complete'
                : index === activeStep
                  ? 'Current step'
                  : 'Upcoming'}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default CareerJourney
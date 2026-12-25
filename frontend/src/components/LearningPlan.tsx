import { getLearningPlan } from '../utils/learningPlan'
import './LearningPlan.css'

type LearningPlanProps = {
  missingRequired: string[]
  missingPreferred: string[]
}

function LearningPlan({ missingRequired, missingPreferred }: LearningPlanProps) {
  const plan = getLearningPlan(missingRequired, missingPreferred)

  return (
    <article className="result-card learning-plan-card" aria-labelledby="learning-plan-title">
      <div className="result-card-heading">
        <div>
          <p className="result-category-label">Your next move</p>
          <h3 id="learning-plan-title">Build Your Skills</h3>
        </div>
        <span className="count-badge">{plan.length}</span>
      </div>

      <p className="learning-plan-intro">
        Focus on missing required skills first. Start with these free learning materials,
        then put your knowledge into practice with a small project.
      </p>

      {plan.length === 0 ? (
        <p className="empty-message">
          No missing skills were found among the skills SkillTrestle recognizes.
          Review the full job posting for additional qualifications.
        </p>
      ) : (
        <ul className="learning-plan-grid">
          {plan.map(({ skill, priority, resource }) => (
            <li key={skill} className="learning-plan-item">
              <span className={`learning-priority ${priority}`}>
                {priority === 'required' ? 'Required · Start here' : 'Preferred · Build next'}
              </span>
              <h4>{skill}</h4>

              {resource ? (
                <>
                  <p className="learning-provider">{resource.provider}</p>
                  <a
                    className="learning-resource-link"
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {resource.title} ↗
                  </a>
                  <p className="learning-practice">
                    <strong>Practice:</strong> {resource.practice}
                  </p>
                </>
              ) : (
                <p className="empty-message">
                  A verified resource is not available for this skill yet.
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="qualification-note">
        Learning materials are free to access. External providers may offer optional paid
        services or certifications; acquiring a credential is not guaranteed.
      </p>
    </article>
  )
}

export default LearningPlan
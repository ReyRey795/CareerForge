import LearningPlan from './LearningPlan'
import type {
  CertificationRequirement,
  EducationRequirement,
  ExperienceRequirement,
} from '../utils/analyzeResume'

type AnalysisResultData = {
  score: number
  requiredScore: number
  preferredScore: number
  requiredSkills: string[]
  preferredSkills: string[]
  matchedRequiredSkills: string[]
  missingRequiredSkills: string[]
  matchedPreferredSkills: string[]
  missingPreferredSkills: string[]
  experienceRequirements: ExperienceRequirement[]
  educationRequirements: EducationRequirement[]
  certificationRequirements: CertificationRequirement[]
  suggestions: string[]
}

type AnalysisResultProps = {
  result: AnalysisResultData
}

function getScoreLabel(score: number) {
  if (score >= 90) {
    return 'Excellent Match'
  }

  if (score >= 70) {
    return 'Good Match'
  }

  if (score >= 50) {
    return 'Fair Match'
  }

  return 'Needs Improvement'
}

function getScoreClass(score: number) {
  if (score >= 90) {
    return 'excellent'
  }

  if (score >= 70) {
    return 'good'
  }

  if (score >= 50) {
    return 'fair'
  }

  return 'needs-improvement'
}

function formatYears(years: number) {
  return `${years} ${years === 1 ? 'year' : 'years'}`
}

function formatEducationStatus(
  requirement: EducationRequirement
) {
  if (requirement.status === 'completed') {
    return 'Completed'
  }

  if (requirement.status === 'in-progress') {
    return 'In progress'
  }

  return 'Not found'
}

function getEducationStatusClass(
  requirement: EducationRequirement
) {
  if (requirement.meetsRequirement) {
    return 'status-met'
  }

  if (requirement.status === 'in-progress') {
    return 'status-progress'
  }

  return 'status-unconfirmed'
}

function AnalysisResult({ result }: AnalysisResultProps) {
  const experienceRequirements =
    result.experienceRequirements ?? []

  const educationRequirements =
    result.educationRequirements ?? []

  const certificationRequirements =
    result.certificationRequirements ?? []

  const hasRequiredSkills =
    result.requiredSkills.length > 0

  const hasPreferredSkills =
    result.preferredSkills.length > 0

  function summarizeQualifications(
    category: 'required' | 'preferred'
  ) {
    const isRequired = category === 'required'

    const skills = isRequired
      ? result.requiredSkills
      : result.preferredSkills

    const matchedSkills = isRequired
      ? result.matchedRequiredSkills
      : result.matchedPreferredSkills

    const experience = experienceRequirements.filter(
      (requirement) =>
        requirement.category === category
    )

    const education = educationRequirements.filter(
      (requirement) =>
        requirement.category === category
    )

    const certifications = certificationRequirements.filter(
      (requirement) =>
        requirement.category === category
    )

    const total =
      skills.length +
      experience.length +
      education.length +
      certifications.length

    const met =
      matchedSkills.length +
      experience.filter(
        (requirement) => requirement.meetsRequirement
      ).length +
      education.filter(
        (requirement) => requirement.meetsRequirement
      ).length +
      certifications.filter(
        (requirement) => requirement.foundInResume
      ).length

    return {
      total,
      met,
    }
  }

  const requiredQualifications =
    summarizeQualifications('required')

  const preferredQualifications =
    summarizeQualifications('preferred')

  const hasRequiredQualifications =
    requiredQualifications.total > 0

  const hasPreferredQualifications =
    preferredQualifications.total > 0

  const hasQualifications =
    hasRequiredQualifications ||
    hasPreferredQualifications

  const scoreLabel = getScoreLabel(result.score)
  const scoreClass = getScoreClass(result.score)

  return (
    <section className="analysis-result">
      <div className="results-heading">
        <div className="results-title">
          <span
            className="results-icon"
            aria-hidden="true"
          >
            ↗
          </span>

          <div>
            <p className="section-kicker">
              Your comparison
            </p>

            <h2>Analysis Results</h2>
          </div>
        </div>

        <span className="results-status">
          Analysis complete
        </span>
      </div>

      <div className="results-grid">
        <article className="result-card score-card">
          <p className="result-card-label">
            Overall match score
          </p>

          {hasQualifications ? (
            <>
              <p className={`score ${scoreClass}`}>
                {result.score}%
              </p>

              <p className={`score-label ${scoreClass}`}>
                {scoreLabel}
              </p>

              <div
                className="score-bar"
                role="progressbar"
                aria-label="Overall resume match score"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={result.score}
              >
                <div
                  className={`score-bar-fill ${scoreClass}`}
                  style={{
                    width: `${Math.min(
                      result.score,
                      100
                    )}%`,
                  }}
                />
              </div>

              <div
                className="score-scale"
                aria-hidden="true"
              >
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>

              <div className="score-breakdown">
                {hasRequiredQualifications && (
                  <div className="score-breakdown-row">
                    <div>
                      <span className="breakdown-label">
                        Required qualifications
                      </span>

                      <span className="breakdown-weight">
                        {hasPreferredQualifications
                          ? '80%'
                          : '100%'}{' '}
                        weight
                      </span>

                      <span className="breakdown-weight">
                        {requiredQualifications.met} of{' '}
                        {requiredQualifications.total}{' '}
                        matched
                      </span>
                    </div>

                    <strong>
                      {result.requiredScore}%
                    </strong>
                  </div>
                )}

                {hasPreferredQualifications && (
                  <div className="score-breakdown-row preferred-breakdown">
                    <div>
                      <span className="breakdown-label">
                        Preferred qualifications
                      </span>

                      <span className="breakdown-weight">
                        {hasRequiredQualifications
                          ? '20%'
                          : '100%'}{' '}
                        weight
                      </span>

                      <span className="breakdown-weight">
                        {preferredQualifications.met} of{' '}
                        {preferredQualifications.total}{' '}
                        matched
                      </span>
                    </div>

                    <strong>
                      {result.preferredScore}%
                    </strong>
                  </div>
                )}
              </div>

              <p className="score-details">
                Score based on recognized skills,
                stated experience, education level,
                and certification mentions. This score
                does not represent a hiring probability.
              </p>
            </>
          ) : (
            <>
              <p className="score">
                N/A
              </p>

              <p className="score-label">
                No recognized qualifications
              </p>

              <p className="score-details">
                A match score is unavailable because
                no supported qualifications were
                recognized in the job description.
              </p>
            </>
          )}
        </article>

        <article className="result-card skill-summary-card">
          <div className="result-card-heading">
            <div>
              <p className="result-category-label">
                Required
              </p>

              <h3>Matched Skills</h3>
            </div>

            <span className="count-badge">
              {result.matchedRequiredSkills.length}
            </span>
          </div>

          {!hasRequiredSkills ? (
            <p className="empty-message">
              No required skills were detected
              in the job description.
            </p>
          ) : result.matchedRequiredSkills.length > 0 ? (
            <ul className="skill-list">
              {result.matchedRequiredSkills.map(
                (skill) => (
                  <li key={skill}>
                    <span className="list-icon success-icon">
                      ✓
                    </span>

                    {skill}
                  </li>
                )
              )}
            </ul>
          ) : (
            <p className="empty-message">
              No required skills were matched.
            </p>
          )}
        </article>

        <article className="result-card skill-summary-card">
          <div className="result-card-heading">
            <div>
              <p className="result-category-label">
                Required
              </p>

              <h3>Missing Skills</h3>
            </div>

            <span className="count-badge gold-badge">
              {result.missingRequiredSkills.length}
            </span>
          </div>

          {!hasRequiredSkills ? (
            <p className="empty-message">
              No required skills were detected
              in the job description.
            </p>
          ) : result.missingRequiredSkills.length > 0 ? (
            <ul className="skill-list">
              {result.missingRequiredSkills.map(
                (skill) => (
                  <li key={skill}>
                    <span className="list-icon missing-icon">
                      •
                    </span>

                    {skill}
                  </li>
                )
              )}
            </ul>
          ) : (
            <p className="empty-message">
              No required skills appear to be
              missing.
            </p>
          )}
        </article>

        <article className="result-card skill-summary-card preferred-card">
          <div className="result-card-heading">
            <div>
              <p className="result-category-label preferred-label">
                Preferred
              </p>

              <h3>Matched Skills</h3>
            </div>

            <span className="count-badge preferred-badge">
              {result.matchedPreferredSkills.length}
            </span>
          </div>

          {!hasPreferredSkills ? (
            <p className="empty-message">
              No preferred skills were detected
              in the job description.
            </p>
          ) : result.matchedPreferredSkills.length > 0 ? (
            <ul className="skill-list">
              {result.matchedPreferredSkills.map(
                (skill) => (
                  <li key={skill}>
                    <span className="list-icon preferred-icon">
                      ✓
                    </span>

                    {skill}
                  </li>
                )
              )}
            </ul>
          ) : (
            <p className="empty-message">
              No preferred skills were matched.
            </p>
          )}
        </article>

        <article className="result-card skill-summary-card preferred-card">
          <div className="result-card-heading">
            <div>
              <p className="result-category-label preferred-label">
                Preferred
              </p>

              <h3>Missing Skills</h3>
            </div>

            <span className="count-badge preferred-badge">
              {result.missingPreferredSkills.length}
            </span>
          </div>

          {!hasPreferredSkills ? (
            <p className="empty-message">
              No preferred skills were detected
              in the job description.
            </p>
          ) : result.missingPreferredSkills.length > 0 ? (
            <ul className="skill-list">
              {result.missingPreferredSkills.map(
                (skill) => (
                  <li key={skill}>
                    <span className="list-icon preferred-missing-icon">
                      •
                    </span>

                    {skill}
                  </li>
                )
              )}
            </ul>
          ) : (
            <p className="empty-message">
              No preferred skills appear to be
              missing.
            </p>
          )}
        </article>

        <article className="result-card experience-card">
          <div className="result-card-heading">
            <div>
              <p className="result-category-label">
                Qualifications
              </p>

              <h3>Experience Requirements</h3>
            </div>

            <span className="count-badge">
              {experienceRequirements.length}
            </span>
          </div>

          {experienceRequirements.length === 0 ? (
            <p className="empty-message">
              No explicit years-of-experience
              requirements were detected.
            </p>
          ) : (
            <>
              <ul className="experience-list">
                {experienceRequirements.map(
                  (requirement) => (
                    <li
                      className={`experience-item ${
                        requirement.meetsRequirement
                          ? 'experience-met'
                          : 'experience-unconfirmed'
                      }`}
                      key={`${requirement.category}-${requirement.label}`}
                    >
                      <div className="experience-item-heading">
                        <div>
                          <span
                            className={`experience-category ${requirement.category}`}
                          >
                            {requirement.category}
                          </span>

                          <h4>
                            {requirement.label}
                          </h4>
                        </div>

                        <span
                          className={`experience-status ${
                            requirement.meetsRequirement
                              ? 'status-met'
                              : 'status-unconfirmed'
                          }`}
                        >
                          {requirement.meetsRequirement
                            ? 'Meets stated requirement'
                            : 'Not confirmed'}
                        </span>
                      </div>

                      <div className="experience-values">
                        <span>
                          Job asks for{' '}

                          <strong>
                            {formatYears(
                              requirement.years
                            )}
                          </strong>
                        </span>

                        <span>
                          Resume states{' '}

                          <strong>
                            {requirement.resumeYears === null
                              ? 'Not stated'
                              : formatYears(
                                  requirement.resumeYears
                                )}
                          </strong>
                        </span>
                      </div>

                      <p className="experience-source">
                        “{requirement.sourceText}”
                      </p>
                    </li>
                  )
                )}
              </ul>

              <p className="experience-note">
                Explicit experience requirements
                are included in the current
                qualification score.
              </p>
            </>
          )}
        </article>

        <article className="result-card qualification-card">
          <div className="result-card-heading">
            <div>
              <p className="result-category-label">
                Qualifications
              </p>

              <h3>Education Requirements</h3>
            </div>

            <span className="count-badge">
              {educationRequirements.length}
            </span>
          </div>

          {educationRequirements.length === 0 ? (
            <p className="empty-message">
              No recognized education
              requirements were detected.
            </p>
          ) : (
            <ul className="qualification-list">
              {educationRequirements.map(
                (requirement) => (
                  <li
                    className="qualification-item"
                    key={`${requirement.category}-${requirement.level}`}
                  >
                    <div className="qualification-item-heading">
                      <div>
                        <span
                          className={`qualification-category ${requirement.category}`}
                        >
                          {requirement.category}
                        </span>

                        <h4>
                          {requirement.label}
                        </h4>
                      </div>

                      <span
                        className={`qualification-status ${getEducationStatusClass(
                          requirement
                        )}`}
                      >
                        {formatEducationStatus(
                          requirement
                        )}
                      </span>
                    </div>

                    <div className="qualification-details">
                      <span>
                        Resume:{' '}

                        <strong>
                          {requirement.resumeEducationLabel ??
                            'Not found'}
                        </strong>
                      </span>

                      <span>
                        Degree level requirement:{' '}

                        <strong>
                          {requirement.meetsRequirement
                            ? 'Met'
                            : 'Not confirmed'}
                        </strong>
                      </span>

                      {requirement.allowsEquivalentExperience && (
                        <span>
                          Equivalent experience:{' '}

                          <strong>
                            Allowed
                          </strong>
                        </span>
                      )}
                    </div>

                    <p className="qualification-source">
                      “{requirement.sourceText}”
                    </p>
                  </li>
                )
              )}
            </ul>
          )}

          <p className="qualification-note">
            Recognized education requirements count
            toward the match score. SkillTrestle compares
            degree levels but does not verify the field
            of study or equivalent experience.
          </p>
        </article>

        <article className="result-card qualification-card">
          <div className="result-card-heading">
            <div>
              <p className="result-category-label">
                Qualifications
              </p>

              <h3>Certification Requirements</h3>
            </div>

            <span className="count-badge">
              {certificationRequirements.length}
            </span>
          </div>

          {certificationRequirements.length === 0 ? (
            <p className="empty-message">
              No recognized certification
              requirements were detected.
            </p>
          ) : (
            <ul className="qualification-list">
              {certificationRequirements.map(
                (requirement) => (
                  <li
                    className="qualification-item"
                    key={`${requirement.category}-${requirement.label}`}
                  >
                    <div className="qualification-item-heading">
                      <div>
                        <span
                          className={`qualification-category ${requirement.category}`}
                        >
                          {requirement.category}
                        </span>

                        <h4>
                          {requirement.label}
                        </h4>
                      </div>

                      <span
                        className={`qualification-status ${
                          requirement.foundInResume
                            ? 'status-met'
                            : 'status-unconfirmed'
                        }`}
                      >
                        {requirement.foundInResume
                          ? 'Found in resume'
                          : 'Not found'}
                      </span>
                    </div>

                    <div className="qualification-details">
                      <span>
                        Resume match:{' '}

                        <strong>
                          {requirement.foundInResume
                            ? 'Mention detected'
                            : 'Not found'}
                        </strong>
                      </span>
                    </div>

                    <p className="qualification-source">
                      “{requirement.sourceText}”
                    </p>
                  </li>
                )
              )}
            </ul>
          )}

          <p className="qualification-note">
            Recognized certification requirements count
            toward the match score. A resume mention
            does not verify that a certification is
            earned, active, or valid.
          </p>

        </article>

                <LearningPlan
          missingRequired={result.missingRequiredSkills}
          missingPreferred={result.missingPreferredSkills}
        />
        
        <article className="result-card suggestions-card">
          <div className="result-card-heading">
            <div>
              <p className="result-category-label">
                Next steps
              </p>

              <h3>Suggestions</h3>
            </div>

            <span className="count-badge">
              {result.suggestions.length}
            </span>
          </div>

          {result.suggestions.length > 0 ? (
            <ul className="suggestion-list">
              {result.suggestions.map(
                (suggestion) => (
                  <li key={suggestion}>
                    <span className="suggestion-icon">
                      ✦
                    </span>

                    {suggestion}
                  </li>
                )
              )}
            </ul>
          ) : (
            <p className="empty-message">
              No suggestions are available.
            </p>
          )}
        </article>
      </div>
    </section>
  )
}

export default AnalysisResult
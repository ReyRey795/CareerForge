import {
  knownSkills,
  type SkillDefinition,
} from '../data/skills'

import {
  knownCertifications,
  knownEducationRequirements,
  type CertificationDefinition,
  type EducationDefinition,
  type EducationLevel,
} from '../data/qualifications'

type JobSection =
  | 'general'
  | 'required'
  | 'preferred'

type ExperienceCategory =
  | 'required'
  | 'preferred'

type JobDescriptionSections = {
  required: string
  preferred: string
}

type ClassifiedSegment = {
  text: string
  section: JobSection
}

type YearMention = {
  years: number
  index: number
}

type SkillOccurrence = {
  skill: SkillDefinition
  index: number
}

type DetectedExperienceRequirement = {
  label: string
  skillName: string | null
  years: number
  category: ExperienceCategory
  sourceText: string
}

export type ExperienceRequirement = {
  label: string
  years: number
  category: ExperienceCategory
  resumeYears: number | null
  meetsRequirement: boolean
  sourceText: string
}

type DetectedEducationRequirement = {
  definition: EducationDefinition
  category: ExperienceCategory
  allowsEquivalentExperience: boolean
  sourceText: string
}

type DetectedCertificationRequirement = {
  definition: CertificationDefinition
  category: ExperienceCategory
  sourceText: string
}

export type EducationStatus =
  | 'completed'
  | 'in-progress'
  | 'not-found'

export type EducationRequirement = {
  label: string
  level: EducationLevel
  category: ExperienceCategory
  status: EducationStatus
  resumeEducationLabel: string | null
  meetsRequirement: boolean
  allowsEquivalentExperience: boolean
  sourceText: string
}

export type CertificationRequirement = {
  label: string
  category: ExperienceCategory
  foundInResume: boolean
  sourceText: string
}

export function analyzeResume(
  resumeText: string,
  jobDescription: string
) {
  const skills: SkillDefinition[] = knownSkills
  const educationDefinitions: EducationDefinition[] =
    knownEducationRequirements
  const certificationDefinitions: CertificationDefinition[] =
    knownCertifications

  const numberWords: Record<string, number> = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12,
    thirteen: 13,
    fourteen: 14,
    fifteen: 15,
  }

  const yearNumberPattern =
    'one|two|three|four|five|six|seven|' +
    'eight|nine|ten|eleven|twelve|' +
    'thirteen|fourteen|fifteen|\\d{1,2}'

  function escapeRegExp(value: string) {
    return value.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    )
  }

  function createSkillPattern(
    alias: string,
    flags = 'i'
  ) {
    const aliasPattern = alias
      .trim()
      .split(/\s+/)
      .map(escapeRegExp)
      .join('\\s+')

    return new RegExp(
      `(^|[^A-Za-z0-9])${aliasPattern}` +
        `(?=$|[^A-Za-z0-9])`,
      flags
    )
  }

  function containsSkill(
    text: string,
    aliases: string[]
  ) {
    return aliases.some((alias) => {
      const pattern = createSkillPattern(alias)

      return pattern.test(text)
    })
  }

  function findSkills(text: string) {
    return skills.filter((skill: SkillDefinition) =>
      containsSkill(text, skill.aliases)
    )
  }

  function findSkillOccurrences(
    text: string
  ): SkillOccurrence[] {
    const occurrences: SkillOccurrence[] = []
    const occurrenceKeys = new Set<string>()

    skills.forEach((skill: SkillDefinition) => {
      skill.aliases.forEach((alias: string) => {
        const pattern = createSkillPattern(
          alias,
          'gi'
        )

        let match = pattern.exec(text)

        while (match) {
          const index =
            match.index + match[1].length

          const key = `${skill.name}:${index}`

          if (!occurrenceKeys.has(key)) {
            occurrences.push({
              skill,
              index,
            })

            occurrenceKeys.add(key)
          }

          match = pattern.exec(text)
        }
      })
    })

    return occurrences.sort(
      (first, second) =>
        first.index - second.index
    )
  }

  function parseYearValue(value: string) {
    const normalizedValue =
      value.toLowerCase()

    if (normalizedValue in numberWords) {
      return numberWords[normalizedValue]
    }

    return Number.parseInt(
      normalizedValue,
      10
    )
  }

  function findYearMentions(
    text: string
  ): YearMention[] {
    const pattern = new RegExp(
      `\\b(${yearNumberPattern})` +
        `(?:\\s*(?:-|–|to)\\s*` +
        `(${yearNumberPattern}))?` +
        `\\s*\\+?\\s*(?:years?|yrs?)\\b`,
      'gi'
    )

    const mentions: YearMention[] = []
    let match = pattern.exec(text)

    while (match) {
      mentions.push({
        years: parseYearValue(match[1]),
        index: match.index,
      })

      match = pattern.exec(text)
    }

    return mentions
  }

  function splitIntoSegments(text: string) {
    return text
      .replace(/([.!?;])\s+/g, '$1\n')
      .split(/\r?\n|•/)
      .map((segment) => segment.trim())
      .filter(Boolean)
  }

  function splitResumeIntoSegments(
    text: string
  ): string[] {
    return text
      .replace(/\r\n/g, '\n')
      .split(/\n{2,}/)
      .map((paragraph) =>
        paragraph
          .replace(/\n/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
      )
      .filter(Boolean)
      .flatMap((paragraph) =>
        splitIntoSegments(paragraph)
      )
  }

  function matchSectionHeading(
    line: string
  ) {
    const cleanedLine = line
      .trim()
      .replace(/^[-•*]\s*/, '')

    const requiredPattern =
      /^(required(?:\s+(?:skills|qualifications|experience))?|requirements|core requirements|minimum qualifications|basic qualifications|qualifications|must[-\s]?haves?|what we(?:'|’)re looking for)\s*(?::|—|-)?\s*(.*)$/i

    const preferredPattern =
      /^(preferred(?:\s+(?:skills|qualifications|experience))?|nice[-\s]?to[-\s]?haves?|bonus(?:\s+skills)?|desired qualifications|additional qualifications)\s*(?::|—|-)?\s*(.*)$/i

    const requiredMatch =
      cleanedLine.match(requiredPattern)

    if (requiredMatch) {
      return {
        section: 'required' as JobSection,
        content:
          requiredMatch[2]?.trim() ?? '',
      }
    }

    const preferredMatch =
      cleanedLine.match(preferredPattern)

    if (preferredMatch) {
      return {
        section: 'preferred' as JobSection,
        content:
          preferredMatch[2]?.trim() ?? '',
      }
    }

    return null
  }

  function isLikelyHeading(line: string) {
    const trimmedLine = line.trim()

    return (
      trimmedLine.length <= 60 &&
      trimmedLine.endsWith(':')
    )
  }

  function classifyJobDescription(
    text: string
  ): ClassifiedSegment[] {
    const segments: ClassifiedSegment[] = []

    let currentSection: JobSection =
      'general'

    const lines = text.split(/\r?\n/)

    lines.forEach((line) => {
      const trimmedLine = line.trim()

      if (!trimmedLine) {
        return
      }

      const headingMatch =
        matchSectionHeading(trimmedLine)

      if (headingMatch) {
        currentSection =
          headingMatch.section

        if (headingMatch.content) {
          splitIntoSegments(
            headingMatch.content
          ).forEach((segment) => {
            segments.push({
              text: segment,
              section: currentSection,
            })
          })
        }

        return
      }

      if (isLikelyHeading(trimmedLine)) {
        currentSection = 'general'
        return
      }

      splitIntoSegments(
        trimmedLine
      ).forEach((segment) => {
        segments.push({
          text: segment,
          section: currentSection,
        })
      })
    })

    return segments
  }

  function resolveRequirementCategory(
    segment: ClassifiedSegment
  ): ExperienceCategory {
    const requiredCue =
      /\b(required|must|required to|minimum)\b/i

    const preferredCue =
      /\b(preferred|nice to have|desired|bonus|a plus|is a plus)\b/i

    if (requiredCue.test(segment.text)) {
      return 'required'
    }

    if (preferredCue.test(segment.text)) {
      return 'preferred'
    }

    return segment.section === 'preferred'
      ? 'preferred'
      : 'required'
  }

  function deduplicateByRequirementPriority<
    Requirement extends {
      category: ExperienceCategory
    }
  >(
    requirements: Requirement[],
    getLabel: (requirement: Requirement) => string
  ) {
    const deduplicated = new Map<
      string,
      Requirement
    >()

    requirements.forEach((requirement) => {
      const label = getLabel(requirement)
      const existing = deduplicated.get(label)

      if (
        !existing ||
        (
          requirement.category === 'required' &&
          existing.category === 'preferred'
        )
      ) {
        deduplicated.set(label, requirement)
      }
    })

    return [...deduplicated.values()]
  }

  function detectEducationRequirements(
    segments: ClassifiedSegment[]
  ): DetectedEducationRequirement[] {
    const detected:
      DetectedEducationRequirement[] = []

    segments.forEach((segment) => {
      educationDefinitions.forEach(
        (definition: EducationDefinition) => {
          if (
            !containsSkill(
              segment.text,
              definition.aliases
            )
          ) {
            return
          }

          detected.push({
            definition,
            category:
              resolveRequirementCategory(segment),
            allowsEquivalentExperience:
              /\b(or equivalent|equivalent experience|equivalent professional experience)\b/i.test(
                segment.text
              ),
            sourceText: segment.text,
          })
        }
      )
    })

    return deduplicateByRequirementPriority(
      detected,
      (requirement) =>
        requirement.definition.label
    ).sort((first, second) => {
      if (first.category !== second.category) {
        return first.category === 'required'
          ? -1
          : 1
      }

      return (
        second.definition.rank -
        first.definition.rank
      )
    })
  }

  function getEducationMentionStatus(
    segment: string
  ): EducationStatus {
    const inProgressPattern =
      /\b(currently pursuing|pursuing|working toward|working towards|in progress|expected|candidate for|enrolled)\b/i

    return inProgressPattern.test(segment)
      ? 'in-progress'
      : 'completed'
  }

  function evaluateEducationRequirements(
    detectedRequirements:
      DetectedEducationRequirement[],
    text: string
  ): EducationRequirement[] {
    const resumeSegments =
      splitResumeIntoSegments(text)

    return detectedRequirements.map(
      (requirement) => {
        const eligibleDefinitions =
          educationDefinitions.filter(
            (definition: EducationDefinition) =>
              definition.rank >=
              requirement.definition.rank
          )

        const matches: Array<{
          definition: EducationDefinition
          status: EducationStatus
        }> = []

        eligibleDefinitions.forEach(
          (definition: EducationDefinition) => {
            resumeSegments.forEach((segment) => {
              if (
                containsSkill(
                  segment,
                  definition.aliases
                )
              ) {
                matches.push({
                  definition,
                  status:
                    getEducationMentionStatus(
                      segment
                    ),
                })
              }
            })
          }
        )

        const completedMatch = matches
          .filter(
            (match) =>
              match.status === 'completed'
          )
          .sort(
            (first, second) =>
              second.definition.rank -
              first.definition.rank
          )[0]

        const inProgressMatch = matches
          .filter(
            (match) =>
              match.status === 'in-progress'
          )
          .sort(
            (first, second) =>
              second.definition.rank -
              first.definition.rank
          )[0]

        const bestMatch =
          completedMatch ?? inProgressMatch

        const status = bestMatch
          ? bestMatch.status
          : 'not-found'

        return {
          label: requirement.definition.label,
          level: requirement.definition.level,
          category: requirement.category,
          status,
          resumeEducationLabel:
            bestMatch?.definition.label ?? null,
          meetsRequirement:
            status === 'completed',
          allowsEquivalentExperience:
            requirement.allowsEquivalentExperience,
          sourceText: requirement.sourceText,
        }
      }
    )
  }

  function detectCertificationRequirements(
    segments: ClassifiedSegment[]
  ): DetectedCertificationRequirement[] {
    const detected:
      DetectedCertificationRequirement[] = []

    segments.forEach((segment) => {
      certificationDefinitions.forEach(
        (definition: CertificationDefinition) => {
          if (
            !containsSkill(
              segment.text,
              definition.jobAliases
            )
          ) {
            return
          }

          detected.push({
            definition,
            category:
              resolveRequirementCategory(segment),
            sourceText: segment.text,
          })
        }
      )
    })

    return deduplicateByRequirementPriority(
      detected,
      (requirement) =>
        requirement.definition.label
    ).sort((first, second) => {
      if (first.category !== second.category) {
        return first.category === 'required'
          ? -1
          : 1
      }

      return first.definition.label.localeCompare(
        second.definition.label
      )
    })
  }

  function evaluateCertificationRequirements(
    detectedRequirements:
      DetectedCertificationRequirement[],
    text: string
  ): CertificationRequirement[] {
    return detectedRequirements.map(
      (requirement) => ({
        label: requirement.definition.label,
        category: requirement.category,
        foundInResume: containsSkill(
          text,
          requirement.definition.resumeAliases
        ),
        sourceText: requirement.sourceText,
      })
    )
  }

  function splitJobDescription(
    segments: ClassifiedSegment[]
  ): JobDescriptionSections {
    const sections: Record<
      ExperienceCategory,
      string[]
    > = {
      required: [],
      preferred: [],
    }

    segments.forEach((segment) => {
      const category =
        resolveRequirementCategory(segment)

      sections[category].push(
        segment.text
      )
    })

    return {
      required: sections.required.join(' '),
      preferred: sections.preferred.join(' '),
    }
  }

  function findClosestYear(
    skillIndex: number,
    yearMentions: YearMention[]
  ) {
    return yearMentions.reduce(
      (closest, current) => {
        const closestDistance = Math.abs(
          closest.index - skillIndex
        )

        const currentDistance = Math.abs(
          current.index - skillIndex
        )

        return currentDistance <
          closestDistance
          ? current
          : closest
      }
    )
  }

  function getGeneralExperienceLabel(
    text: string
  ) {
    if (
      /software development|software developer|software engineering|programming/i.test(
        text
      )
    ) {
      return 'Software development'
    }

    if (/engineering/i.test(text)) {
      return 'Engineering'
    }

    return 'General experience'
  }

  function detectExperienceRequirements(
    segments: ClassifiedSegment[]
  ): DetectedExperienceRequirement[] {
    const detectedRequirements:
      DetectedExperienceRequirement[] = []

    segments.forEach((segment) => {
      const yearMentions =
        findYearMentions(segment.text)

      if (yearMentions.length === 0) {
        return
      }

      const category =
        resolveRequirementCategory(segment)

      const skillOccurrences =
        findSkillOccurrences(segment.text)

      if (skillOccurrences.length > 0) {
        skillOccurrences.forEach(
          (occurrence) => {
            const closestYear =
              findClosestYear(
                occurrence.index,
                yearMentions
              )

            detectedRequirements.push({
              label:
                occurrence.skill.name,
              skillName:
                occurrence.skill.name,
              years: closestYear.years,
              category,
              sourceText: segment.text,
            })
          }
        )

        return
      }

      const label =
        getGeneralExperienceLabel(
          segment.text
        )

      yearMentions.forEach((mention) => {
        detectedRequirements.push({
          label,
          skillName: null,
          years: mention.years,
          category,
          sourceText: segment.text,
        })
      })
    })

    const deduplicatedRequirements =
      new Map<
        string,
        DetectedExperienceRequirement
      >()

    detectedRequirements.forEach(
      (requirement) => {
        const key =
          `${requirement.category}:` +
          requirement.label

        const existingRequirement =
          deduplicatedRequirements.get(key)

        if (
          !existingRequirement ||
          requirement.years >
            existingRequirement.years
        ) {
          deduplicatedRequirements.set(
            key,
            requirement
          )
        }
      }
    )

    const requiredLabels = new Set(
      [...deduplicatedRequirements.values()]
        .filter(
          (requirement) =>
            requirement.category ===
            'required'
        )
        .map(
          (requirement) =>
            requirement.label
        )
    )

    return [
      ...deduplicatedRequirements.values(),
    ]
      .filter(
        (requirement) =>
          requirement.category ===
            'required' ||
          !requiredLabels.has(
            requirement.label
          )
      )
      .sort((first, second) => {
        if (
          first.category ===
          second.category
        ) {
          return first.label.localeCompare(
            second.label
          )
        }

        return first.category ===
          'required'
          ? -1
          : 1
      })
  }

  function findResumeYearsForSkill(
    resumeSegments: string[],
    skillName: string
  ) {
    const skill = skills.find(
      (knownSkill: SkillDefinition) =>
        knownSkill.name === skillName
    )

    if (!skill) {
      return null
    }

    const detectedYears: number[] = []

    resumeSegments.forEach((segment) => {
      const yearMentions =
        findYearMentions(segment)

      if (
        yearMentions.length === 0 ||
        !containsSkill(
          segment,
          skill.aliases
        )
      ) {
        return
      }

      const skillOccurrences =
        findSkillOccurrences(
          segment
        ).filter(
          (occurrence) =>
            occurrence.skill.name ===
            skillName
        )

      skillOccurrences.forEach(
        (occurrence) => {
          const closestYear =
            findClosestYear(
              occurrence.index,
              yearMentions
            )

          detectedYears.push(
            closestYear.years
          )
        }
      )
    })

    if (detectedYears.length === 0) {
      return null
    }

    return Math.max(...detectedYears)
  }

  function findGeneralResumeYears(
    resumeSegments: string[],
    label: string
  ) {
    const detectedYears: number[] = []

    resumeSegments.forEach((segment) => {
      const yearMentions =
        findYearMentions(segment)

      if (yearMentions.length === 0) {
        return
      }

      const isRelevant =
        label === 'Software development'
          ? /software|developer|development|programming/i.test(
              segment
            )
          : label === 'Engineering'
            ? /engineering|engineer/i.test(
                segment
              )
            : /experience|professional|worked|working/i.test(
                segment
              )

      if (!isRelevant) {
        return
      }

      yearMentions.forEach((mention) => {
        detectedYears.push(
          mention.years
        )
      })
    })

    if (detectedYears.length === 0) {
      return null
    }

    return Math.max(...detectedYears)
  }

  function evaluateExperienceRequirements(
    detectedRequirements:
      DetectedExperienceRequirement[],
    text: string
  ): ExperienceRequirement[] {
    const resumeSegments =
      splitResumeIntoSegments(text)

    return detectedRequirements.map(
      (requirement) => {
        const resumeYears =
          requirement.skillName
            ? findResumeYearsForSkill(
                resumeSegments,
                requirement.skillName
              )
            : findGeneralResumeYears(
                resumeSegments,
                requirement.label
              )

        return {
          label: requirement.label,
          years: requirement.years,
          category:
            requirement.category,
          resumeYears,
          meetsRequirement:
            resumeYears !== null &&
            resumeYears >=
              requirement.years,
          sourceText:
            requirement.sourceText,
        }
      }
    )
  }

  function calculateQualificationScore(
    matchedSkillCount: number,
    skillCount: number,
    metExperienceCount: number,
    experienceCount: number,
    metEducationCount: number,
    educationCount: number,
    metCertificationCount: number,
    certificationCount: number
  ) {
    const totalCriteria =
      skillCount +
      experienceCount +
      educationCount +
      certificationCount

    if (totalCriteria === 0) {
      return 0
    }

    const metCriteria =
      matchedSkillCount +
      metExperienceCount +
      metEducationCount +
      metCertificationCount

    return (
      (metCriteria / totalCriteria) *
      100
    )
  }

  function calculateOverallScore(
    requiredScore: number,
    preferredScore: number,
    requiredCriteriaCount: number,
    preferredCriteriaCount: number
  ) {
    if (
      requiredCriteriaCount > 0 &&
      preferredCriteriaCount > 0
    ) {
      return (
        requiredScore * 0.8 +
        preferredScore * 0.2
      )
    }

    if (requiredCriteriaCount > 0) {
      return requiredScore
    }

    if (preferredCriteriaCount > 0) {
      return preferredScore
    }

    return 0
  }

  function generateSuggestions(
    requiredSkills: string[],
    matchedRequiredSkills: string[],
    missingRequiredSkills: string[],
    preferredSkills: string[],
    matchedPreferredSkills: string[],
    missingPreferredSkills: string[],
    percentMatched: number,
    experienceRequirements:
      ExperienceRequirement[],
    educationRequirements:
      EducationRequirement[],
    certificationRequirements:
      CertificationRequirement[]
  ) {
    const suggestions: string[] = []

    const recognizedRequirementCount =
      requiredSkills.length +
      preferredSkills.length +
      experienceRequirements.length +
      educationRequirements.length +
      certificationRequirements.length

    if (
      recognizedRequirementCount === 0
    ) {
      suggestions.push(
        'SkillTrestle did not recognize any supported qualifications in the job description. Review the full job description; this result does not establish your suitability for the role.'
      )

      return suggestions
    }

    if (
      missingRequiredSkills.length > 0
    ) {
      suggestions.push(
        `If you have relevant experience or completed projects, highlight how they demonstrate these required skills: ${missingRequiredSkills.join(', ')}. Otherwise, prioritize developing these skills.`
      )
    }

    if (
      missingPreferredSkills.length > 0
    ) {
      suggestions.push(
        `If applicable, highlight experience with these preferred skills: ${missingPreferredSkills.join(', ')}.`
      )
    }

    const unmetRequiredExperience =
      experienceRequirements.filter(
        (requirement) =>
          requirement.category ===
            'required' &&
          !requirement.meetsRequirement
      )

    const unmetPreferredExperience =
      experienceRequirements.filter(
        (requirement) =>
          requirement.category ===
            'preferred' &&
          !requirement.meetsRequirement
      )

    if (
      unmetRequiredExperience.length > 0
    ) {
      const requirementText =
        unmetRequiredExperience
          .map(
            (requirement) =>
              `${requirement.label} (${requirement.years}+ years)`
          )
          .join(', ')

      suggestions.push(
        `Accurately document your existing years of experience for these requirements: ${requirementText}. If you have less experience than requested, highlight relevant accomplishments without overstating your experience.`
      )
    }

    if (
      unmetPreferredExperience.length > 0
    ) {
      const requirementText =
        unmetPreferredExperience
          .map(
            (requirement) =>
              `${requirement.label} (${requirement.years}+ years)`
          )
          .join(', ')

      suggestions.push(
        `If applicable, document your experience for these preferred qualifications: ${requirementText}.`
      )
    }

    const unmetRequiredEducation =
      educationRequirements.filter(
        (requirement) =>
          requirement.category ===
            'required' &&
          !requirement.meetsRequirement
      )

    const unmetPreferredEducation =
      educationRequirements.filter(
        (requirement) =>
          requirement.category ===
            'preferred' &&
          !requirement.meetsRequirement
      )

    unmetRequiredEducation.forEach(
      (requirement) => {
        if (
          requirement.status ===
          'in-progress'
        ) {
          const educationInProgress =
            requirement.resumeEducationLabel ??
            requirement.label

          suggestions.push(
            `Your ${educationInProgress} appears to be in progress, but a completed ${requirement.label} or higher has not been identified in your resume.`
          )

          return
        }

        if (
          requirement.allowsEquivalentExperience
        ) {
          suggestions.push(
            `This role lists ${requirement.label} or equivalent experience as a required qualification. SkillTrestle could not confirm the education requirement, so make any qualifying education or equivalent experience clear on your resume.`
          )

          return
        }

        suggestions.push(
          `This role lists ${requirement.label} as a required education qualification, but SkillTrestle could not confirm it in your resume.`
        )
      }
    )

    unmetPreferredEducation.forEach(
      (requirement) => {
        if (
          requirement.status ===
          'in-progress'
        ) {
          const educationInProgress =
            requirement.resumeEducationLabel ??
            requirement.label

          suggestions.push(
            `Your ${educationInProgress} appears to be in progress, but a completed ${requirement.label} or higher has not been identified for this preferred education qualification.`
          )

          return
        }

        if (
          requirement.allowsEquivalentExperience
        ) {
          suggestions.push(
            `This role prefers ${requirement.label} or equivalent experience. If applicable, make that education or experience clear on your resume.`
          )

          return
        }

        suggestions.push(
          `SkillTrestle could not confirm this preferred education qualification in your resume: ${requirement.label}.`
        )
      }
    )

    const missingRequiredCertifications =
      certificationRequirements.filter(
        (requirement) =>
          requirement.category ===
            'required' &&
          !requirement.foundInResume
      )

    const missingPreferredCertifications =
      certificationRequirements.filter(
        (requirement) =>
          requirement.category ===
            'preferred' &&
          !requirement.foundInResume
      )

    if (
      missingRequiredCertifications.length >
      0
    ) {
      suggestions.push(
        `This role lists these required certifications, but SkillTrestle did not find them in your resume: ${missingRequiredCertifications
          .map(
            (requirement) =>
              requirement.label
          )
          .join(', ')}.`
      )
    }

    if (
      missingPreferredCertifications.length >
      0
    ) {
      suggestions.push(
        `If you have earned these preferred certifications, make them clear on your resume: ${missingPreferredCertifications
          .map(
            (requirement) =>
              requirement.label
          )
          .join(', ')}. Otherwise, consider pursuing them if relevant to your goals.`
      )
    }

    if (percentMatched < 50) {
      suggestions.push(
        'Focus your resume on the requirements most relevant to this position.'
      )
    }

    if (
      percentMatched >= 50 &&
      percentMatched < 80
    ) {
      suggestions.push(
        'Strengthen your matched qualifications with specific examples and measurable results.'
      )
    }

    if (percentMatched >= 80) {
      suggestions.push(
        'Your qualifications align well with this role. Tailor your summary and accomplishments to the position.'
      )
    }

    const allMatchedSkills = [
      ...matchedRequiredSkills,
      ...matchedPreferredSkills,
    ]

    if (allMatchedSkills.length > 0) {
      suggestions.push(
        `Highlight your experience with ${allMatchedSkills.join(', ')} near the top of your resume.`
      )
    }

    suggestions.push(
      'Use measurable achievements such as percentages, time saved, revenue, or project size.'
    )

    return suggestions
  }

  const classifiedSegments =
    classifyJobDescription(
      jobDescription
    )

  const sections =
    splitJobDescription(
      classifiedSegments
    )

  const requiredSkillDefinitions =
    findSkills(
      sections.required
    )

  const requiredSkillNames = new Set(
    requiredSkillDefinitions.map(
      (skill: SkillDefinition) => skill.name
    )
  )

  const preferredSkillDefinitions =
    findSkills(
      sections.preferred
    ).filter(
      (skill: SkillDefinition) =>
        !requiredSkillNames.has(
          skill.name
        )
    )

  const requiredSkills =
    requiredSkillDefinitions.map(
      (skill: SkillDefinition) => skill.name
    )

  const preferredSkills =
    preferredSkillDefinitions.map(
      (skill: SkillDefinition) => skill.name
    )

  const matchedRequiredSkills =
    requiredSkillDefinitions
      .filter((skill: SkillDefinition) =>
        containsSkill(
          resumeText,
          skill.aliases
        )
      )
      .map((skill: SkillDefinition) => skill.name)

  const missingRequiredSkills =
    requiredSkills.filter(
      (skill) =>
        !matchedRequiredSkills.includes(
          skill
        )
    )

  const matchedPreferredSkills =
    preferredSkillDefinitions
      .filter((skill: SkillDefinition) =>
        containsSkill(
          resumeText,
          skill.aliases
        )
      )
      .map((skill: SkillDefinition) => skill.name)

  const missingPreferredSkills =
    preferredSkills.filter(
      (skill) =>
        !matchedPreferredSkills.includes(
          skill
        )
    )

  const detectedExperienceRequirements =
    detectExperienceRequirements(
      classifiedSegments
    )

  const experienceRequirements =
    evaluateExperienceRequirements(
      detectedExperienceRequirements,
      resumeText
    )

  const detectedEducationRequirements =
    detectEducationRequirements(
      classifiedSegments
    )

  const educationRequirements =
    evaluateEducationRequirements(
      detectedEducationRequirements,
      resumeText
    )

  const detectedCertificationRequirements =
    detectCertificationRequirements(
      classifiedSegments
    )

  const certificationRequirements =
    evaluateCertificationRequirements(
      detectedCertificationRequirements,
      resumeText
    )

  const requiredExperienceRequirements =
    experienceRequirements.filter(
      (requirement) =>
        requirement.category ===
        'required'
    )

  const preferredExperienceRequirements =
    experienceRequirements.filter(
      (requirement) =>
        requirement.category ===
        'preferred'
    )

  const metRequiredExperienceCount =
    requiredExperienceRequirements.filter(
      (requirement) =>
        requirement.meetsRequirement
    ).length

  const metPreferredExperienceCount =
    preferredExperienceRequirements.filter(
      (requirement) =>
        requirement.meetsRequirement
    ).length

  const requiredEducationRequirements =
    educationRequirements.filter(
      (requirement) =>
        requirement.category ===
        'required'
    )

  const preferredEducationRequirements =
    educationRequirements.filter(
      (requirement) =>
        requirement.category ===
        'preferred'
    )

  const metRequiredEducationCount =
    requiredEducationRequirements.filter(
      (requirement) =>
        requirement.meetsRequirement
    ).length

  const metPreferredEducationCount =
    preferredEducationRequirements.filter(
      (requirement) =>
        requirement.meetsRequirement
    ).length

  const requiredCertificationRequirements =
    certificationRequirements.filter(
      (requirement) =>
        requirement.category ===
        'required'
    )

  const preferredCertificationRequirements =
    certificationRequirements.filter(
      (requirement) =>
        requirement.category ===
        'preferred'
    )

  const metRequiredCertificationCount =
    requiredCertificationRequirements.filter(
      (requirement) =>
        requirement.foundInResume
    ).length

  const metPreferredCertificationCount =
    preferredCertificationRequirements.filter(
      (requirement) =>
        requirement.foundInResume
    ).length

  const requiredScore =
    calculateQualificationScore(
      matchedRequiredSkills.length,
      requiredSkills.length,
      metRequiredExperienceCount,
      requiredExperienceRequirements.length,
      metRequiredEducationCount,
      requiredEducationRequirements.length,
      metRequiredCertificationCount,
      requiredCertificationRequirements.length
    )

  const preferredScore =
    calculateQualificationScore(
      matchedPreferredSkills.length,
      preferredSkills.length,
      metPreferredExperienceCount,
      preferredExperienceRequirements.length,
      metPreferredEducationCount,
      preferredEducationRequirements.length,
      metPreferredCertificationCount,
      preferredCertificationRequirements.length
    )

  const requiredCriteriaCount =
    requiredSkills.length +
    requiredExperienceRequirements.length +
    requiredEducationRequirements.length +
    requiredCertificationRequirements.length

  const preferredCriteriaCount =
    preferredSkills.length +
    preferredExperienceRequirements.length +
    preferredEducationRequirements.length +
    preferredCertificationRequirements.length

  const percentMatched =
    calculateOverallScore(
      requiredScore,
      preferredScore,
      requiredCriteriaCount,
      preferredCriteriaCount
    )

  const suggestions =
    generateSuggestions(
      requiredSkills,
      matchedRequiredSkills,
      missingRequiredSkills,
      preferredSkills,
      matchedPreferredSkills,
      missingPreferredSkills,
      percentMatched,
      experienceRequirements,
      educationRequirements,
      certificationRequirements
    )

  return {
    percentMatched: Number(
      percentMatched.toFixed(1)
    ),
    requiredScore: Number(
      requiredScore.toFixed(1)
    ),
    preferredScore: Number(
      preferredScore.toFixed(1)
    ),
    requiredSkills,
    preferredSkills,
    matchedRequiredSkills,
    missingRequiredSkills,
    matchedPreferredSkills,
    missingPreferredSkills,
    experienceRequirements,
    educationRequirements,
    certificationRequirements,
    suggestions,

    matchedSkills:
      matchedRequiredSkills,
    missingSkills:
      missingRequiredSkills,
  }
}
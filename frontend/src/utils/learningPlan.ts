import {
  learningResources,
  type LearningResource,
} from '../data/learningResources'

export type LearningPlanItem = {
  skill: string
  priority: 'required' | 'preferred'
  resource: LearningResource | null
}

export function getLearningPlan(
  missingRequired: string[],
  missingPreferred: string[],
): LearningPlanItem[] {
  const seen = new Set<string>()
  const plan: LearningPlanItem[] = []

  const addSkill = (skill: string, priority: 'required' | 'preferred') => {
    if (seen.has(skill)) return
    seen.add(skill)

    plan.push({
      skill,
      priority,
      resource: Object.hasOwn(learningResources, skill)
        ? learningResources[skill]
        : null,
    })
  }

  missingRequired.forEach((skill) => addSkill(skill, 'required'))
  missingPreferred.forEach((skill) => addSkill(skill, 'preferred'))

  return plan
}
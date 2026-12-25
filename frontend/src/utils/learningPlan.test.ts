import { describe, expect, it } from 'vitest'
import { getLearningPlan } from './learningPlan'
import { knownSkills } from '../data/skills'
import { learningResources } from '../data/learningResources'

describe('learning plan', () => {
  it('provides a resource for every recognized skill', () => {
    for (const skill of knownSkills) {
      expect(Object.hasOwn(learningResources, skill.name)).toBe(true)
      expect(learningResources[skill.name].url).toMatch(/^https:\/\//)
    }
  })

  it('prioritizes required skills', () => {
    const plan = getLearningPlan(['Docker'], ['React'])
    expect(plan.map((item) => item.priority)).toEqual(['required', 'preferred'])
    expect(plan[0].resource?.provider).toBe('Docker')
  })

  it('removes duplicates with required skills taking precedence', () => {
    const plan = getLearningPlan(['Docker', 'Docker'], ['Docker', 'Linux'])
    expect(plan.map((item) => item.skill)).toEqual(['Docker', 'Linux'])
    expect(plan[0].priority).toBe('required')
  })

  it('never invents a resource for an unknown skill', () => {
    expect(getLearningPlan(['Unknown skill'], [])[0].resource).toBeNull()
  })

  it('returns an empty plan when no skills are missing', () => {
    expect(getLearningPlan([], [])).toEqual([])
  })
})
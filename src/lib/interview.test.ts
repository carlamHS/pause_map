import { describe, expect, it } from 'vitest'
import { compatibleMindset, deepSteps, pressureOptions } from './interview'

describe('deterministic interview framework', () => {
  it('moves from observation to deliberate action without requiring AI', () => {
    expect(deepSteps[0].type).toBe('trigger')
    expect(deepSteps.at(-1)?.type).toBe('action')
    expect(deepSteps.some((step) => step.type === 'value')).toBe(true)
    expect(deepSteps.some((step) => step.type === 'mindset')).toBe(true)
  })

  it('uses qualitative command pressure rather than false precision', () => {
    expect(pressureOptions).toHaveLength(4)
    expect(pressureOptions.map((item) => item.value)).toEqual(['leave', 'pull', 'strong', 'impossible'])
  })

  it('preserves the valid desire in fallback mindset wording', () => {
    const result = compatibleMindset('Financial security matters to me', 'I am behind', 'buy now')
    expect(result).toContain('Financial security matters to me')
    expect(result).toContain('I am behind')
    expect(result).toContain('buy now')
    expect(result).toContain('information, not a requirement')
  })
})

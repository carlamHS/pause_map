import { describe, expect, it } from 'vitest'
import { assessSafety } from './safety'

describe('safety routing', () => {
  it('does not alarm on ordinary urgency', () => {
    expect(assessSafety('I need to buy this before the sale ends')).toBe('none')
  })

  it('interrupts for explicit immediate-harm language', () => {
    expect(assessSafety('I want to kill myself')).toBe('urgent')
    expect(assessSafety('I might hurt myself')).toBe('urgent')
  })

  it('offers additional support for serious but non-explicit crisis indicators', () => {
    expect(assessSafety("I can't stop gambling")).toBe('support')
    expect(assessSafety('I am hearing voices')).toBe('support')
  })
})

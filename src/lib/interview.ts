import type { NodeType } from '../types'

export type DeepStep = {
  id: string
  eyebrow: string
  question: string
  hint: string
  type: NodeType
  lane: 'outside' | 'inside' | 'choice'
  optional?: boolean
}

export const deepSteps: DeepStep[] = [
  { id: 'trigger', eyebrow: 'Start with what happened', question: 'What did you notice, see, hear, or remember?', hint: 'Describe the observable event before what it meant.', type: 'trigger', lane: 'outside' },
  { id: 'emotion', eyebrow: 'Your response', question: 'What did you feel—or what did you notice in your body?', hint: '“I don’t know” is a useful answer too.', type: 'emotion', lane: 'inside' },
  { id: 'urge', eyebrow: 'The command', question: 'What did the feeling seem to tell you to do?', hint: 'Try completing: “I need to…”', type: 'urge', lane: 'inside' },
  { id: 'interpretation', eyebrow: 'The meaning attached', question: 'In that moment, what did the situation appear to say about you or your future?', hint: 'This is an interpretation, not a fact.', type: 'interpretation', lane: 'inside' },
  { id: 'value', eyebrow: 'What matters underneath', question: 'What important desire, value, or need might be underneath the urgency?', hint: 'We are preserving this part—not arguing it away.', type: 'value', lane: 'inside' },
  { id: 'promise', eyebrow: 'The emotional promise', question: 'If you acted right away, what uncomfortable feeling would it seem to repair or relieve?', hint: 'Sometimes the answer is simply practical uncertainty.', type: 'promise', lane: 'inside', optional: true },
  { id: 'mindset', eyebrow: 'Restore choice', question: 'What could be true that respects the concern without turning it into an emergency?', hint: 'Include reality, what matters, a boundary, and your chosen principle.', type: 'mindset', lane: 'choice' },
  { id: 'action', eyebrow: 'Choose deliberately', question: 'What action—or non-action—still makes sense once the urgency is separated from the decision?', hint: 'Continue, delay, investigate, reduce the scale, or take a reversible step.', type: 'action', lane: 'choice' },
]

export const pressureOptions = [
  { value: 'leave', label: 'I can leave it alone' },
  { value: 'pull', label: 'I notice a pull' },
  { value: 'strong', label: 'The pull is strong' },
  { value: 'impossible', label: 'It feels almost impossible to wait' },
] as const

export function compatibleMindset(value: string, interpretation: string, urge: string): string {
  const valid = value.trim() || 'This matters to me'
  const meaning = interpretation.trim() || 'the feeling is giving this situation a larger meaning'
  const command = urge.trim() || 'act immediately'
  return `${valid}. I can take the concern seriously without treating “${meaning}” as a verdict. Feeling pressure to ${command} is information, not a requirement. I will choose the next step that I can still stand behind when the urgency has passed.`
}

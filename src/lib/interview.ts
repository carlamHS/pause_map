import type { NodeType } from '../types'
import type { PolishContext } from './model'

export type DeepStep = {
  id: string
  eyebrow: string
  question: string
  hint: string
  type: NodeType
  lane: 'outside' | 'inside' | 'choice'
  optional?: boolean
  polishContext: PolishContext
}

export const deepSteps: DeepStep[] = [
  { id: 'trigger', eyebrow: 'Start with what happened', question: 'What did you notice, see, hear, or remember?', hint: 'Describe the observable event before what it meant.', type: 'trigger', lane: 'outside', polishContext: { field: 'What happened', category: 'Event, signal, observation, or memory', goal: 'Clearly describe what the user noticed, saw, heard, read, or remembered.', preserve: 'Who or what was involved, sequence, timeframe, uncertainty, and observable details.', boundary: 'Do not add feelings, bodily sensations, motives, meanings, causes, predictions, or advice.' } },
  { id: 'emotion', eyebrow: 'Your response', question: 'What did you feel—or what did you notice in your body?', hint: '“I don’t know” is a useful answer too.', type: 'emotion', lane: 'inside', polishContext: { field: 'What I felt', category: 'Feeling or bodily response', goal: 'Clearly express only the emotions and bodily sensations stated by the user.', preserve: 'Every named feeling or sensation, its intensity, tense, and uncertainty.', boundary: 'Do not add causes, events, beliefs, self-explanations, diagnoses, advice, or emotions the user did not name.', grammar: 'You may correct an incorrect grammatical form only when the same feeling remains unmistakably unchanged.' } },
  { id: 'urge', eyebrow: 'The command', question: 'What did the feeling seem to tell you to do?', hint: 'Try completing: “I need to…”', type: 'urge', lane: 'inside', polishContext: { field: 'Action urge', category: 'Action urge', goal: 'Clearly express the action the user felt pulled, pressured, or compelled to take.', preserve: 'The exact action, urgency, uncertainty, and modal language such as want, need, must, should, or feel like.', boundary: 'Do not turn the urge into a decision, recommendation, plan, motive, judgment, or safer alternative.' } },
  { id: 'interpretation', eyebrow: 'The meaning attached', question: 'In that moment, what did the situation appear to say about you or your future?', hint: 'This is an interpretation, not a fact.', type: 'interpretation', lane: 'inside', polishContext: { field: 'What it appeared to mean', category: 'Interpretation', goal: 'Clearly express the meaning, conclusion, or prediction that occurred to the user in that moment.', preserve: 'The exact belief, subject, timeframe, intensity, and uncertainty.', boundary: 'Do not confirm, dispute, soften, strengthen, explain, or add evidence to the interpretation. Do not turn it into a fact or diagnosis.' } },
  { id: 'value', eyebrow: 'What matters underneath', question: 'What important desire, value, or need might be underneath the urgency?', hint: 'We are preserving this part—not arguing it away.', type: 'value', lane: 'inside', polishContext: { field: 'What matters', category: 'Value, desire, or need', goal: 'Clearly express the value, desire, need, or aspiration explicitly stated by the user.', preserve: 'Whether the user described it as a value, desire, need, preference, or goal.', boundary: 'Do not infer a deeper value, hidden motive, personality trait, moral judgment, or action.' } },
  { id: 'promise', eyebrow: 'The emotional promise', question: 'If you acted right away, what uncomfortable feeling would it seem to repair or relieve?', hint: 'Sometimes the answer is simply practical uncertainty.', type: 'promise', lane: 'inside', optional: true, polishContext: { field: 'Promised relief', category: 'Promised relief', goal: 'Clearly express the discomfort that the user believes immediate action might reduce.', preserve: 'The named discomfort, proposed action, and tentative language such as might, may, seems, or would.', boundary: 'Do not claim the action will work, add another emotion, diagnose the discomfort, recommend the action, or explain its origin.' } },
  { id: 'mindset', eyebrow: 'Restore choice', question: 'What could be true that respects the concern without turning it into an emergency?', hint: 'Include reality, what matters, a boundary, and your chosen principle.', type: 'mindset', lane: 'choice', polishContext: { field: 'Compatible mindset', category: 'Compatible mindset', goal: 'Clearly express the grounded perspective the user has already written.', preserve: 'The concern, the user’s values, uncertainty, limits, and chosen principle.', boundary: 'Do not generate a new mindset, dismiss the concern, offer reassurance, add evidence, promise an outcome, or tell the user what to believe.' } },
  { id: 'action', eyebrow: 'Choose deliberately', question: 'What action—or non-action—still makes sense once the urgency is separated from the decision?', hint: 'Continue, delay, investigate, reduce the scale, or take a reversible step.', type: 'action', lane: 'choice', polishContext: { field: 'Chosen action', category: 'Chosen action', goal: 'Clearly express the action, non-action, delay, boundary, or next step chosen by the user.', preserve: 'The exact choice, scale, timing, conditions, uncertainty, and reversibility.', boundary: 'Do not add steps, recommend a different action, increase commitment, guarantee an outcome, or provide financial, medical, or legal advice.' } },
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

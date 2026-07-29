import { ArrowLeft, ArrowRight, Check, ChevronRight, CornerDownLeft, ShieldCheck, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { assessSafety, type SafetyLevel } from '../lib/safety'
import { pressureOptions } from '../lib/interview'
import type { Reflection } from '../types'
import { now, uid } from '../types'
import type { PolishContext } from '../lib/model'
import { SafetyNotice } from './SafetyNotice'
import { PolishWithLocalAI } from './PolishWithLocalAI'

type Props = { onExit: () => void; onSave: (reflection: Reflection) => Promise<void>; onDeep: () => void }
type Outcome = NonNullable<Reflection['decision']>['outcome']

const outcomeOptions: { value: Outcome; label: string; detail: string }[] = [
  { value: 'delay', label: 'Give it time', detail: 'Set the decision down and review it later.' },
  { value: 'investigate', label: 'Find what is missing', detail: 'Gather one piece of information before choosing.' },
  { value: 'reduce', label: 'Make it smaller', detail: 'Reduce the scale, cost, or commitment.' },
  { value: 'reversible', label: 'Take a reversible step', detail: 'Move forward without locking yourself in.' },
  { value: 'continue', label: 'Continue deliberately', detail: 'The action still makes sense without the emergency.' },
  { value: 'none', label: 'Do nothing for now', detail: 'Let the urge pass without answering it.' },
]

const rapidPolishContexts: Record<'urge' | 'trigger' | 'note', PolishContext> = {
  urge: { field: 'What you feel you must do', category: 'Action urge', goal: 'Clearly express the action the user feels pulled, pressured, or compelled to take.', preserve: 'The exact action, urgency, uncertainty, and modal language such as want, need, must, should, or feel like.', boundary: 'Do not turn the urge into a decision, recommendation, plan, motive, judgment, or safer alternative.' },
  trigger: { field: 'What happened before the urge', category: 'Event, signal, observation, or memory', goal: 'Clearly describe what the user noticed, saw, heard, read, or remembered before the urge.', preserve: 'Who or what was involved, sequence, timeframe, uncertainty, and observable details.', boundary: 'Do not add feelings, bodily sensations, motives, meanings, causes, predictions, or advice.' },
  note: { field: 'A note for later', category: 'Personal note', goal: 'Clearly express the note the user wrote for their later self.', preserve: 'The exact reminder, commitment, timing, uncertainty, and point of view.', boundary: 'Do not add advice, a different action, interpretation, or any detail not supplied by the user.' },
}

export function RapidPause({ onExit, onSave, onDeep }: Props) {
  const [step, setStep] = useState(0)
  const [urge, setUrge] = useState('')
  const [trigger, setTrigger] = useState('')
  const [pressure, setPressure] = useState<Reflection['commandPressure']>()
  const [outcome, setOutcome] = useState<Outcome>('delay')
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [safety, setSafety] = useState<SafetyLevel>('none')
  const [saveError, setSaveError] = useState('')
  const [polishedFrom, setPolishedFrom] = useState<Record<string, string>>({})

  const progress = useMemo(() => `${Math.min(step + 1, 4)} of 4`, [step])
  function checkText(field: 'urge' | 'trigger' | 'note', value: string) {
    const next = { urge, trigger, note, [field]: value }
    if (field === 'urge') setUrge(value)
    if (field === 'trigger') setTrigger(value)
    if (field === 'note') setNote(value)
    setSafety(assessSafety(`${next.urge} ${next.trigger} ${next.note}`))
  }

  function restart() {
    setStep(0); setUrge(''); setTrigger(''); setPressure(undefined); setOutcome('delay'); setNote(''); setSaved(false); setSafety('none'); setSaveError(''); setPolishedFrom({})
  }

  function applyPolish(field: 'urge' | 'trigger' | 'note', value: string, original?: string) {
    checkText(field, value)
    setPolishedFrom((previous) => { const copy = { ...previous }; if (original) copy[field] = original; else delete copy[field]; return copy })
  }

  async function finish() {
    const timestamp = now()
    const triggerId = uid('node'), urgeId = uid('node'), actionId = uid('node')
    const reflection: Reflection = {
      id: uid('reflection'), mode: 'rapid', createdAt: timestamp, updatedAt: timestamp,
      title: urge.trim().slice(0, 64) || 'A rapid pause', status: 'completed', commandPressure: pressure,
      nodes: [
        { id: triggerId, type: 'trigger', lane: 'outside', label: trigger || 'No trigger added', provenance: { source: polishedFrom.trigger ? 'user_confirmed' : 'user', originalText: polishedFrom.trigger, createdAt: timestamp, confirmedAt: polishedFrom.trigger ? timestamp : undefined }, status: 'confirmed' },
        { id: urgeId, type: 'urge', lane: 'inside', label: urge, provenance: { source: polishedFrom.urge ? 'user_confirmed' : 'user', originalText: polishedFrom.urge, createdAt: timestamp, confirmedAt: polishedFrom.urge ? timestamp : undefined }, status: 'confirmed' },
        { id: actionId, type: 'action', lane: 'choice', label: note || outcomeOptions.find((item) => item.value === outcome)?.label || outcome, provenance: { source: polishedFrom.note ? 'user_confirmed' : 'user', originalText: polishedFrom.note, createdAt: timestamp, confirmedAt: polishedFrom.note ? timestamp : undefined }, status: 'confirmed' },
      ],
      edges: [
        { id: uid('edge'), from: triggerId, to: urgeId, relation: 'triggered' },
        { id: uid('edge'), from: urgeId, to: actionId, relation: 'led_to' },
      ],
      decision: { outcome, note },
    }
    try { await onSave(reflection); setSaved(true) }
    catch { setSaveError('This pause could not be saved in this browser session. You can still leave or try again.') }
  }

  if (safety === 'urgent') return <div className="focus-page urgent-page"><SafetyNotice level="urgent" onExit={onExit} /></div>

  if (saved) return <div className="focus-page complete-page">
    <div className="completion-mark"><Check /></div><span className="kicker"><span /> Pause saved</span>
    <h1>You made room<br />for a <em>choice.</em></h1>
    <p>The urge did not have to disappear. It only had to stop deciding silently.</p>
    <div className="choice-summary"><small>WHAT YOU CHOSE</small><strong>{outcomeOptions.find((item) => item.value === outcome)?.label}</strong>{note && <p>{note}</p>}</div>
    <div className="button-row"><button className="primary-button" onClick={restart}>Start another pause</button><button className="secondary-button" onClick={onDeep}>Explore this more deeply <ArrowRight size={16} /></button><button className="text-button" onClick={onExit}>Return home</button></div>
  </div>

  return <div className="focus-page">
    <div className="focus-topbar"><button className="quiet-button" onClick={step ? () => setStep(step - 1) : onExit}><ArrowLeft size={17} /> {step ? 'Back' : 'Leave'}</button><span className="step-count">{progress}</span><button className="icon-button" onClick={onExit} aria-label="Close rapid pause"><X size={20} /></button></div>
    <div className="progress-track"><i style={{ width: `${((step + 1) / 4) * 100}%` }} /></div>
    {safety === 'support' && <SafetyNotice level="support" onDismiss={() => setSafety('none')} />}
    <section className="question-card" aria-live="polite">
      {step === 0 && <>
        <span className="kicker"><span /> Start with the command</span><h1>What do you feel you <em>must</em><br />do right now?</h1>
        <p>Use the words already in your head. You do not need to explain yet.</p>
        <div className="input-wrap"><textarea autoFocus value={urge} onChange={(e) => checkText('urge', e.target.value)} placeholder="I need to…" rows={4} aria-label="What you feel you must do" /></div>
        <PolishWithLocalAI key={step} value={urge} context={rapidPolishContexts.urge} onApply={(value, original) => applyPolish('urge', value, original)} />
        <button className="primary-button next-button" disabled={!urge.trim()} onClick={() => setStep(1)}>Continue <ArrowRight size={17} /></button>
      </>}
      {step === 1 && <>
        <span className="kicker"><span /> Separate event from meaning</span><h1>What happened just<br /><em>before</em> the urge?</h1>
        <p>Something you saw, heard, remembered, or noticed. A short answer is enough.</p>
        <div className="input-wrap"><textarea autoFocus value={trigger} onChange={(e) => checkText('trigger', e.target.value)} placeholder="I saw / heard / remembered…" rows={4} aria-label="What happened before the urge" /></div>
        <PolishWithLocalAI key={step} value={trigger} context={rapidPolishContexts.trigger} onApply={(value, original) => applyPolish('trigger', value, original)} />
        <button className="primary-button next-button" disabled={!trigger.trim()} onClick={() => setStep(2)}>Continue <ArrowRight size={17} /></button>
      </>}
      {step === 2 && <>
        <span className="kicker"><span /> Notice the pressure</span><h1>How much does this feel like<br />a <em>command</em> rather than a choice?</h1>
        <p>No score. Just choose the closest description.</p>
        <div className="option-stack">{pressureOptions.map((item) => <button className={pressure === item.value ? 'selected' : ''} key={item.value} onClick={() => setPressure(item.value)}><span className="radio"><i /></span><strong>{item.label}</strong><ChevronRight size={17} /></button>)}</div>
        <button className="primary-button next-button" disabled={!pressure} onClick={() => setStep(3)}>Continue <ArrowRight size={17} /></button>
      </>}
      {step === 3 && <>
        <span className="kicker"><span /> Restore authorship</span><h1>What would leave you with<br />the most <em>choice?</em></h1>
        <p>Delay is not always the answer. Choose what makes the decision more deliberate.</p>
        <div className="outcome-grid">{outcomeOptions.map((item) => <button className={outcome === item.value ? 'selected' : ''} key={item.value} onClick={() => setOutcome(item.value)}><span className="radio"><i /></span><span><strong>{item.label}</strong><small>{item.detail}</small></span></button>)}</div>
        <label className="field-label">A note for later <span>Optional</span><input value={note} onChange={(e) => checkText('note', e.target.value)} placeholder="What do you want your later self to remember?" /></label>
        <PolishWithLocalAI key={step} value={note} context={rapidPolishContexts.note} onApply={(value, original) => applyPolish('note', value, original)} />
        <button className="primary-button next-button" onClick={finish}>Save this pause <ShieldCheck size={17} /></button>
      </>}
    </section>
    {saveError && <p className="form-message error" role="alert">{saveError}</p>}
    <p className="keyboard-hint"><CornerDownLeft size={13} /> Your words stay on this device.</p>
  </div>
}

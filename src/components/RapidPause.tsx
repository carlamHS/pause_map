import { ArrowLeft, ArrowRight, Check, ChevronRight, CornerDownLeft, Mic, ShieldCheck, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { assessSafety, type SafetyLevel } from '../lib/safety'
import { pressureOptions } from '../lib/interview'
import type { Reflection } from '../types'
import { now, uid } from '../types'
import { SafetyNotice } from './SafetyNotice'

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

export function RapidPause({ onExit, onSave, onDeep }: Props) {
  const [step, setStep] = useState(0)
  const [urge, setUrge] = useState('')
  const [trigger, setTrigger] = useState('')
  const [pressure, setPressure] = useState<Reflection['commandPressure']>()
  const [outcome, setOutcome] = useState<Outcome>('delay')
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [safety, setSafety] = useState<SafetyLevel>('none')

  const progress = useMemo(() => `${Math.min(step + 1, 4)} of 4`, [step])
  const checkText = (value: string, setter: (value: string) => void) => {
    setter(value)
    const level = assessSafety(`${urge} ${trigger} ${value}`)
    if (level !== 'none') setSafety(level)
  }

  async function finish() {
    const timestamp = now()
    const triggerId = uid('node'), urgeId = uid('node'), actionId = uid('node')
    const reflection: Reflection = {
      id: uid('reflection'), mode: 'rapid', createdAt: timestamp, updatedAt: timestamp,
      title: urge.trim().slice(0, 64) || 'A rapid pause', status: 'completed', commandPressure: pressure,
      nodes: [
        { id: triggerId, type: 'trigger', lane: 'outside', label: trigger || 'No trigger added', provenance: { source: 'user', createdAt: timestamp }, status: 'confirmed' },
        { id: urgeId, type: 'urge', lane: 'inside', label: urge, provenance: { source: 'user', createdAt: timestamp }, status: 'confirmed' },
        { id: actionId, type: 'action', lane: 'choice', label: note || outcomeOptions.find((item) => item.value === outcome)?.label || outcome, provenance: { source: 'user', createdAt: timestamp }, status: 'confirmed' },
      ],
      edges: [
        { id: uid('edge'), from: triggerId, to: urgeId, relation: 'triggered' },
        { id: uid('edge'), from: urgeId, to: actionId, relation: 'led_to' },
      ],
      decision: { outcome, note },
    }
    await onSave(reflection)
    setSaved(true)
  }

  if (saved) return <div className="focus-page complete-page">
    <div className="completion-mark"><Check /></div><span className="kicker"><span /> Pause saved</span>
    <h1>You made room<br />for a <em>choice.</em></h1>
    <p>The urge did not have to disappear. It only had to stop deciding silently.</p>
    <div className="choice-summary"><small>WHAT YOU CHOSE</small><strong>{outcomeOptions.find((item) => item.value === outcome)?.label}</strong>{note && <p>{note}</p>}</div>
    <div className="button-row"><button className="primary-button" onClick={onExit}>Return home</button><button className="secondary-button" onClick={onDeep}>Explore this more deeply <ArrowRight size={16} /></button></div>
  </div>

  return <div className="focus-page">
    <div className="focus-topbar"><button className="quiet-button" onClick={step ? () => setStep(step - 1) : onExit}><ArrowLeft size={17} /> {step ? 'Back' : 'Leave'}</button><span className="step-count">{progress}</span><button className="icon-button" onClick={onExit} aria-label="Close rapid pause"><X size={20} /></button></div>
    <div className="progress-track"><i style={{ width: `${((step + 1) / 4) * 100}%` }} /></div>
    {safety !== 'none' && <SafetyNotice level={safety} onClose={() => setSafety('none')} />}
    <section className="question-card" aria-live="polite">
      {step === 0 && <>
        <span className="kicker"><span /> Start with the command</span><h1>What do you feel you <em>must</em><br />do right now?</h1>
        <p>Use the words already in your head. You do not need to explain yet.</p>
        <div className="input-wrap"><textarea autoFocus value={urge} onChange={(e) => checkText(e.target.value, setUrge)} placeholder="I need to…" rows={4} aria-label="What you feel you must do" /><button className="mic-button" aria-label="Voice input is not available in this preview" title="Voice input"><Mic size={19} /></button></div>
        <button className="primary-button next-button" disabled={!urge.trim() || safety === 'urgent'} onClick={() => setStep(1)}>Continue <ArrowRight size={17} /></button>
      </>}
      {step === 1 && <>
        <span className="kicker"><span /> Separate event from meaning</span><h1>What happened just<br /><em>before</em> the urge?</h1>
        <p>Something you saw, heard, remembered, or noticed. A short answer is enough.</p>
        <div className="input-wrap"><textarea autoFocus value={trigger} onChange={(e) => checkText(e.target.value, setTrigger)} placeholder="I saw / heard / remembered…" rows={4} aria-label="What happened before the urge" /></div>
        <button className="primary-button next-button" disabled={!trigger.trim() || safety === 'urgent'} onClick={() => setStep(2)}>Continue <ArrowRight size={17} /></button>
      </>}
      {step === 2 && <>
        <span className="kicker"><span /> Notice the pressure</span><h1>How much does this feel like<br />a <em>command</em> rather than a choice?</h1>
        <p>No score. Just choose the closest description.</p>
        <div className="option-stack">{pressureOptions.map((item) => <button className={pressure === item.value ? 'selected' : ''} key={item.value} onClick={() => setPressure(item.value)}><span className="radio"><i /></span><strong>{item.label}</strong><ChevronRight size={17} /></button>)}</div>
        <button className="primary-button next-button" disabled={!pressure || safety === 'urgent'} onClick={() => setStep(3)}>Continue <ArrowRight size={17} /></button>
      </>}
      {step === 3 && <>
        <span className="kicker"><span /> Restore authorship</span><h1>What would leave you with<br />the most <em>choice?</em></h1>
        <p>Delay is not always the answer. Choose what makes the decision more deliberate.</p>
        <div className="outcome-grid">{outcomeOptions.map((item) => <button className={outcome === item.value ? 'selected' : ''} key={item.value} onClick={() => setOutcome(item.value)}><span className="radio"><i /></span><span><strong>{item.label}</strong><small>{item.detail}</small></span></button>)}</div>
        <label className="field-label">A note for later <span>Optional</span><input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What do you want your later self to remember?" /></label>
        <button className="primary-button next-button" disabled={safety === 'urgent'} onClick={finish}>Save this pause <ShieldCheck size={17} /></button>
      </>}
    </section>
    <p className="keyboard-hint"><CornerDownLeft size={13} /> Your words stay on this device.</p>
  </div>
}

import { ArrowLeft, ArrowRight, Check, Lightbulb, Pencil, ShieldCheck, Sparkles, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { compatibleMindset, deepSteps } from '../lib/interview'
import { assessSafety, type SafetyLevel } from '../lib/safety'
import type { MapNode, Reflection } from '../types'
import { now, uid } from '../types'
import { SafetyNotice } from './SafetyNotice'
import { PolishWithLocalAI } from './PolishWithLocalAI'

type Props = { onExit: () => void; onSave: (reflection: Reflection) => Promise<void>; onViewMap: (id: string) => void }

const typeLabels: Record<string, string> = { trigger: 'What happened', emotion: 'What I felt', urge: 'The urge', interpretation: 'What it appeared to mean', value: 'What matters', promise: 'What action promised', mindset: 'Chosen mindset', action: 'Deliberate response' }

export function DeepMap({ onExit, onSave, onViewMap }: Props) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [draft, setDraft] = useState('')
  const [suggested, setSuggested] = useState(false)
  const [polishedFrom, setPolishedFrom] = useState<Record<string, string>>({})
  const [savedId, setSavedId] = useState<string>()
  const [safety, setSafety] = useState<SafetyLevel>('none')
  const [saveError, setSaveError] = useState('')
  const current = deepSteps[step]

  const nodes = useMemo<MapNode[]>(() => deepSteps.slice(0, step).filter((s) => answers[s.id]).map((s) => ({
    id: `preview_${s.id}`, type: s.type, lane: s.lane, label: answers[s.id], provenance: { source: polishedFrom[s.id] ? 'user_confirmed' : s.id === 'mindset' && suggested ? 'system' : 'user', originalText: polishedFrom[s.id], createdAt: now() }, status: 'confirmed',
  })), [answers, polishedFrom, step, suggested])

  function advance() {
    const answer = draft.trim()
    if (!answer && !current.optional) return
    const level = assessSafety(answer)
    if (level === 'urgent') { setSafety('urgent'); return }
    setAnswers((prev) => ({ ...prev, [current.id]: answer }))
    if (step < deepSteps.length - 1) {
      const next = deepSteps[step + 1]
      if (next.id === 'mindset') {
        setDraft(compatibleMindset(answers.value || '', answers.interpretation || '', answers.urge || ''))
        setSuggested(true)
      } else setDraft(answers[next.id] || '')
      setStep(step + 1)
    }
  }

  function goBack() {
    if (!step) return onExit()
    const previous = deepSteps[step - 1]
    setAnswers((prev) => ({ ...prev, [current.id]: draft }))
    setStep(step - 1)
    setDraft(answers[previous.id] || '')
  }

  async function finish() {
    const level = assessSafety(draft)
    if (level === 'urgent') { setSafety('urgent'); return }
    const finalAnswers = { ...answers, [current.id]: draft.trim() }
    const timestamp = now(), id = uid('reflection')
    const completeNodes: MapNode[] = deepSteps.filter((s) => finalAnswers[s.id]).map((s) => ({
      id: uid('node'), type: s.type, lane: s.lane, label: finalAnswers[s.id],
      provenance: { source: polishedFrom[s.id] ? 'user_confirmed' : s.id === 'mindset' && suggested ? 'system' : 'user', originalText: polishedFrom[s.id], createdAt: timestamp, confirmedAt: polishedFrom[s.id] ? timestamp : undefined }, status: 'confirmed',
    }))
    const edges = completeNodes.slice(1).map((node, index) => ({ id: uid('edge'), from: completeNodes[index].id, to: node.id, relation: (node.type === 'interpretation' ? 'interpreted_as' : node.type === 'value' ? 'threatened' : node.type === 'promise' ? 'promised_relief_from' : node.type === 'mindset' ? 'reframed_as' : 'followed_by') as Reflection['edges'][number]['relation'] }))
    try {
      await onSave({ id, mode: 'deep', createdAt: timestamp, updatedAt: timestamp, title: finalAnswers.trigger?.slice(0, 64) || 'A deep reflection', status: 'completed', nodes: completeNodes, edges })
      setSavedId(id)
    } catch { setSaveError('This reflection could not be saved in this browser session. You can still leave or try again.') }
  }

  function restart() {
    setStep(0); setAnswers({}); setDraft(''); setSuggested(false); setPolishedFrom({}); setSavedId(undefined); setSafety('none'); setSaveError('')
  }

  if (safety === 'urgent') return <div className="focus-page urgent-page"><SafetyNotice level="urgent" onExit={onExit} /></div>

  if (savedId) return <div className="focus-page complete-page map-complete">
    <div className="completion-mark"><Check /></div><span className="kicker"><span /> Reflection saved</span>
    <h1>You followed the thread<br />back to <em>choice.</em></h1>
    <p>Your words are now arranged in a map you can inspect later.</p>
    <div className="mini-map" aria-label="Reflection map preview">
      <div><small>OUTSIDE ME</small><span>{answers.trigger}</span></div><i>→</i>
      <div><small>INSIDE ME</small><span>{answers.interpretation || answers.urge}</span></div><i>→</i>
      <div><small>WHAT I CHOOSE</small><span>{draft}</span></div>
    </div>
    <div className="button-row"><button className="primary-button" onClick={() => onViewMap(savedId)}>See the full map <ArrowRight size={16} /></button><button className="secondary-button" onClick={restart}>Start another reflection</button><button className="text-button" onClick={onExit}>Return home</button></div>
  </div>

  return <div className="deep-layout">
    <aside className="map-aside">
      <button className="brand-button" onClick={onExit}><span className="small-logo">Ⅱ)</span> Pause Map</button>
      <div className="aside-progress"><small>BUILDING YOUR MAP</small><span>{step + 1} of {deepSteps.length}</span></div>
      <div className="thread-line">{deepSteps.map((item, index) => <div key={item.id} className={`${index < step ? 'done' : ''} ${index === step ? 'current' : ''}`}><span>{index < step ? <Check size={12} /> : index + 1}</span><label>{typeLabels[item.type]}</label></div>)}</div>
      <div className="aside-preview"><small>YOUR WORDS SO FAR</small>{nodes.slice(-3).map((node) => <div key={node.id}><span>{typeLabels[node.type]}</span><p>{node.label}</p></div>)}</div>
      <p className="local-foot"><ShieldCheck size={14} /> Saved only when you finish</p>
    </aside>
    <main className="deep-main">
      <div className="focus-topbar"><button className="quiet-button" onClick={goBack}><ArrowLeft size={17} /> Back</button><span className="mobile-step">{step + 1} / {deepSteps.length}</span><button className="icon-button" onClick={onExit} aria-label="Close deep map"><X size={20} /></button></div>
      {safety === 'support' && <SafetyNotice level="support" onDismiss={() => setSafety('none')} />}
      <section className="question-card deep-question" aria-live="polite">
        <span className="kicker"><span /> {current.eyebrow}</span><h1>{current.question}</h1><p>{current.hint}</p>
        {current.id === 'mindset' && <div className="suggestion-note"><Sparkles size={17} /><div><strong>Starter wording—not a conclusion</strong><span>This was drafted by the offline guide from your own words. Edit it until it feels believable.</span></div></div>}
        <div className="input-wrap"><textarea autoFocus key={current.id} value={draft} onChange={(e) => { setDraft(e.target.value); setSafety(assessSafety(e.target.value)) }} placeholder={current.id === 'emotion' ? 'Anxious, restless, tight chest… or “I don’t know”' : 'Write what comes to mind…'} rows={current.id === 'mindset' ? 6 : 5} aria-label={current.question} />{current.id === 'mindset' && <span className="edit-badge"><Pencil size={12} /> Editable</span>}</div>
        <PolishWithLocalAI value={draft} context={current.polishContext} onApply={(next, original) => { setDraft(next); setSafety(assessSafety(next)); setPolishedFrom((previous) => { const copy = { ...previous }; if (original) copy[current.id] = original; else delete copy[current.id]; return copy }) }} />
        <div className="deep-actions">{current.optional && <button className="quiet-button" onClick={advance}>I’m not sure—skip</button>}<button className="primary-button" disabled={!draft.trim() && !current.optional} onClick={step === deepSteps.length - 1 ? finish : advance}>{step === deepSteps.length - 1 ? 'Save my map' : 'Add to my map'} {step === deepSteps.length - 1 ? <ShieldCheck size={17} /> : <ArrowRight size={17} />}</button></div>
      </section>
      {saveError && <p className="form-message error" role="alert">{saveError}</p>}
      <div className="reflection-principle"><Lightbulb size={15} /><span>We are looking for what fits—not forcing a hidden explanation.</span></div>
    </main>
  </div>
}

import { Check, Compass as CompassIcon, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { localAi, localAiMessage } from '../lib/local-ai'
import type { CompassProfile, Reflection } from '../types'
import { now } from '../types'

type Draft = Pick<CompassProfile, 'values' | 'pressurePatterns' | 'choicePractices' | 'openQuestion'>
type Props = { reflections: Reflection[]; profile?: CompassProfile; onSave: (profile: CompassProfile) => Promise<void>; onDelete: () => Promise<void> }

const sections: { id: keyof Draft; title: string; prompt: string }[] = [
  { id: 'values', title: 'What may matter to me', prompt: 'Values or desires that seem worth protecting.' },
  { id: 'pressurePatterns', title: 'What can create pressure', prompt: 'Situations or meanings that may make an urge feel urgent.' },
  { id: 'choicePractices', title: 'What restores choice', prompt: 'Responses that may help you act deliberately.' },
  { id: 'openQuestion', title: 'A question to keep open', prompt: 'A gentle question, not a verdict about who you are.' },
]

function reflectionContext(reflections: Reflection[]) {
  return reflections.slice(0, 12).map((reflection) => ({
    date: reflection.createdAt.slice(0, 10),
    entries: reflection.nodes
      .filter((node) => node.provenance.source === 'user' || node.provenance.source === 'user_confirmed')
      .map((node) => `${node.type}: ${node.label.slice(0, 600)}`)
      .join('\n'),
  })).filter((reflection) => reflection.entries)
}

export function Compass({ reflections, profile, onSave, onDelete }: Props) {
  const [draft, setDraft] = useState<Draft>()
  const [originalDraft, setOriginalDraft] = useState<Draft>()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const source = reflectionContext(reflections)

  async function createDraft() {
    if (!source.length) return
    setLoading(true); setMessage('')
    try {
      const next = await localAi.createCompass(source)
      setDraft(next); setOriginalDraft(next)
    } catch (error) { setMessage(localAiMessage(error)) }
    finally { setLoading(false) }
  }

  async function saveDraft() {
    if (!draft || !originalDraft) return
    const timestamp = now()
    try {
      await onSave({ id: 'my-compass', createdAt: profile?.createdAt || timestamp, updatedAt: timestamp, sourceReflectionIds: reflections.slice(0, 12).map((reflection) => reflection.id), ...draft, provenance: { source: 'user_confirmed', originalText: JSON.stringify(originalDraft), createdAt: timestamp, confirmedAt: timestamp } })
      setDraft(undefined); setOriginalDraft(undefined); setMessage('Saved to this device after your approval.')
    } catch { setMessage('Your Compass could not be saved in this browser session.') }
  }

  return <div className="page compass-page">
    <div className="page-title"><span className="kicker"><span /> A tentative summary, never a diagnosis</span><h1>My Compass</h1><p>Use your confirmed reflections to notice what may matter, what creates pressure, and what restores choice.</p></div>
    <section className="compass-boundary"><Sparkles size={19} /><div><strong>Local AI only works when you ask for a draft.</strong><p>If Ollama is running, the selected reflection text is sent only to Ollama on this device. Nothing is applied or saved until you review and approve it.</p></div></section>
    {!source.length ? <section className="compass-empty"><CompassIcon size={26} /><h2>Your Compass needs one saved reflection.</h2><p>Complete a Rapid Pause or Deep Map first. It will remain tentative even after several reflections.</p></section> : <>
      {!draft && <div className="compass-create"><div><strong>{profile ? 'Refresh a Compass draft' : 'Create a Compass draft'}</strong><span>Based on {source.length} saved reflection{source.length === 1 ? '' : 's'} with user-confirmed wording.</span></div><button className="primary-button" onClick={createDraft} disabled={loading}><Sparkles size={16} /> {loading ? 'Asking local AI…' : 'Create local draft'}</button></div>}
      {draft && <section className="compass-draft" aria-live="polite"><header><div><span className="eyebrow">Local AI draft — not saved</span><h2>Does this fit?</h2><p>Edit every section freely. Saving means you approve this version, not that it is objectively true.</p></div></header>{sections.map((section) => <label key={section.id}><span><strong>{section.title}</strong><small>{section.prompt}</small></span><textarea value={draft[section.id]} onChange={(event) => setDraft({ ...draft, [section.id]: event.target.value })} rows={section.id === 'openQuestion' ? 3 : 4} /></label>)}<div className="compass-draft-actions"><button className="primary-button" onClick={saveDraft}><Check size={16} /> Save My Compass</button><button className="secondary-button" onClick={() => { setDraft(undefined); setOriginalDraft(undefined) }}>Discard draft</button></div></section>}
      {profile && !draft && <section className="compass-profile"><header><div><span className="eyebrow">Saved on this device</span><h2>Your approved Compass</h2><p>Created from {profile.sourceReflectionIds.length} reflection{profile.sourceReflectionIds.length === 1 ? '' : 's'}. Revisit and replace anything that no longer fits.</p></div>{confirmDelete ? <div className="compass-delete"><button className="text-button" onClick={() => setConfirmDelete(false)}>Cancel</button><button className="danger-button" onClick={async () => { await onDelete(); setConfirmDelete(false); setMessage('Your saved Compass was deleted from this browser.') }}>Delete Compass</button></div> : <button className="text-button" onClick={() => setConfirmDelete(true)}><Trash2 size={14} /> Delete</button>}</header><div className="compass-sections">{sections.map((section) => <section key={section.id}><span className="eyebrow">{section.title}</span><p>{profile[section.id]}</p></section>)}</div></section>}
    </>}
    {message && <p className="form-message" role="status">{message}</p>}
  </div>
}

import { Check, RotateCcw, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { localAi, localAiMessage } from '../lib/local-ai'
import type { PolishContext } from '../lib/model'

type Props = {
  value: string
  context: PolishContext
  onApply: (nextValue: string, originalValue?: string) => void
}

function hasMeaningfulDifference(original: string, candidate: string) {
  const normalize = (text: string) => text
    .toLocaleLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, '')
  return normalize(original) !== normalize(candidate)
}

export function PolishWithLocalAI({ value, context, onApply }: Props) {
  const [original, setOriginal] = useState('')
  const [proposal, setProposal] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'applied'>('idle')
  const [message, setMessage] = useState('')

  useEffect(() => {
    setOriginal(''); setProposal(''); setStatus('idle'); setMessage('')
  }, [context.field])

  async function polish() {
    if (!value.trim()) return
    setStatus('loading'); setMessage(''); setOriginal(value)
    try {
      const candidate = await localAi.polish(value, context)
      if (hasMeaningfulDifference(value, candidate)) setProposal(candidate)
      else setMessage('No useful wording change was suggested. Your words stay as written.')
      setStatus('idle')
    }
    catch (error) { setStatus('idle'); setMessage(localAiMessage(error)) }
  }

  function accept() {
    onApply(proposal, original)
    setStatus('applied')
  }

  function undo() {
    onApply(original)
    setStatus('idle'); setProposal(''); setOriginal('')
  }

  if (status === 'applied') return <div className="ai-applied" role="status"><Check size={14} /> Applied after your approval. <button className="text-button" onClick={undo}><RotateCcw size={13} /> Undo</button></div>

  return <div className="ai-polish">
    {!proposal ? <button className="secondary-button ai-polish-button" disabled={!value.trim() || status === 'loading'} onClick={polish}><Sparkles size={14} /> {status === 'loading' ? 'Asking local AI…' : 'Polish with local AI'}</button> : <section className="ai-proposal" aria-live="polite">
      <div><span className="eyebrow">Local AI draft — not applied</span><p>{proposal}</p></div>
      <div className="ai-proposal-actions"><button className="primary-button" onClick={accept}>Use this wording <Check size={14} /></button><button className="secondary-button" onClick={() => { setProposal(''); setOriginal('') }}><X size={14} /> Keep mine</button></div>
    </section>}
    {message && <p className="form-message error" role="status">{message}</p>}
  </div>
}

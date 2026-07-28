import { ExternalLink, LogOut, ShieldAlert, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { safetyCopy, type SafetyLevel } from '../lib/safety'

type Props = { level: Exclude<SafetyLevel, 'none'>; onDismiss?: () => void; onExit?: () => void }

export function SafetyNotice({ level, onDismiss, onExit }: Props) {
  const copy = safetyCopy[level]
  const notice = useRef<HTMLElement>(null)
  useEffect(() => { if (level === 'urgent') notice.current?.focus() }, [level])
  return <aside ref={notice} tabIndex={-1} className={`safety-notice ${level}`} role={level === 'urgent' ? 'alert' : 'status'} aria-live={level === 'urgent' ? 'assertive' : 'polite'}>
    <ShieldAlert size={22} />
    <div><strong>{copy.title}</strong><p>{copy.body}</p><p className="safety-limitation">{copy.limitation}</p>{level === 'urgent' && <div className="safety-actions"><a className="secondary-button" href="tel:116123">Call Samaritans: 116 123 <ExternalLink size={13} /></a><a className="text-button" href="https://www.samaritans.org/how-we-can-help/contact-samaritan/talk-us-phone/" target="_blank" rel="noreferrer">Other ways to contact Samaritans <ExternalLink size={13} /></a>{onExit && <button className="text-button" onClick={onExit}>Leave Pause Map <LogOut size={13} /></button>}</div>}</div>
    {level === 'support' && onDismiss && <button onClick={onDismiss} aria-label="Dismiss support message"><X size={18} /></button>}
  </aside>
}

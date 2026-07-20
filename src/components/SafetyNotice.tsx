import { ExternalLink, ShieldAlert, X } from 'lucide-react'
import { safetyCopy, type SafetyLevel } from '../lib/safety'

export function SafetyNotice({ level, onClose }: { level: Exclude<SafetyLevel, 'none'>; onClose: () => void }) {
  const copy = safetyCopy[level]
  return <aside className={`safety-notice ${level}`} role={level === 'urgent' ? 'alert' : 'status'}>
    <ShieldAlert size={22} />
    <div><strong>{copy.title}</strong><p>{copy.body}</p>{level === 'urgent' && <a href="tel:116123">Call Samaritans: 116 123 <ExternalLink size={13} /></a>}</div>
    <button onClick={onClose} aria-label="Close safety message"><X size={18} /></button>
  </aside>
}

import { ArrowRight, Clock3, Compass, LockKeyhole, Map, ShieldCheck, Sparkles } from 'lucide-react'
import type { Reflection } from '../types'

type Props = { reflections: Reflection[]; onRapid: () => void; onDeep: () => void; onOpen: (id: string) => void; onLibrary: () => void; onSettings: () => void }

function formatDate(value: string) {
  const date = new Date(value)
  const today = new Date()
  if (date.toDateString() === today.toDateString()) return 'Today'
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function Home({ reflections, onRapid, onDeep, onOpen, onLibrary, onSettings }: Props) {
  const recent = reflections.slice(0, 3)
  return <div className="page home-page">
    <section className="hero-grid">
      <div className="hero-copy">
        <span className="kicker"><span /> A quiet space between feeling and action</span>
        <h1>What needs a little<br /><em>room</em> today?</h1>
        <p>Pause Map helps you understand an emotionally urgent impulse before deciding what to do next.</p>
        <div className="hero-actions"><button className="primary-button" onClick={onRapid}>Start a Rapid Pause <ArrowRight size={17} /></button><button className="secondary-button" onClick={onDeep}>Explore a Deep Map</button></div>
        <p className="home-boundary"><ShieldCheck size={15} /> Private reflection, not therapy, diagnosis, or emergency support.</p>
      </div>
      <div className="hero-symbol" aria-hidden="true">
        <div className="orbit orbit-one" /><div className="orbit orbit-two" />
        <div className="pause-glyph"><i /><i /></div>
        <span className="path-dot dot-one" /><span className="path-dot dot-two" /><span className="path-dot dot-three" />
      </div>
    </section>

    <section className="mode-grid" aria-label="Choose a reflection mode">
      <button className="mode-card rapid-card" onClick={onRapid}>
        <div className="mode-icon"><Clock3 /></div>
        <div className="mode-copy"><span className="card-kicker">About one minute</span><h2>Rapid Pause</h2><p>When the urge feels close to action. Create enough space to choose your next move.</p></div>
        <span className="round-arrow"><ArrowRight /></span>
      </button>
      <button className="mode-card deep-card" onClick={onDeep}>
        <div className="mode-icon"><Compass /></div>
        <div className="mode-copy"><span className="card-kicker">A thoughtful conversation</span><h2>Deep Map</h2><p>Follow the thread from what happened to what it meant—and what you want to choose.</p></div>
        <span className="round-arrow"><ArrowRight /></span>
      </button>
    </section>

    <details className="privacy-strip"><summary><LockKeyhole size={16} /><span><strong>Your reflections stay in this browser.</strong> No account or Pause Map server is involved.</span><span className="privacy-summary">How privacy works</span></summary><div className="privacy-explainer"><p>Reflection text is stored in this browser’s local IndexedDB. Clearing browser data can erase it, and someone using the same unlocked browser profile may be able to read it. Encrypted backups can only be restored with the passphrase you chose.</p><button className="text-button" onClick={onSettings}>Open privacy & data settings <ArrowRight size={15} /></button></div></details>

    <details className="why-details"><summary>Why these questions?</summary><p>They create a little distance between what happened, what it appeared to mean, the urge it created, and the choice you want to make next. You can answer briefly, skip the optional question, or leave at any time.</p></details>

    <section className="recent-section">
      <div className="section-heading"><div><span className="eyebrow">Your recent thinking</span><h2>Reflections</h2></div>{reflections.length > 3 && <button className="text-button" onClick={onLibrary}>View all <ArrowRight size={15} /></button>}</div>
      {recent.length ? <div className="reflection-list">{recent.map((reflection) => {
        const urge = reflection.nodes.find((n) => n.type === 'urge')?.label
        const value = reflection.nodes.find((n) => n.type === 'value')?.label
        return <button className="reflection-row" key={reflection.id} onClick={() => onOpen(reflection.id)}>
          <span className={`reflection-symbol ${reflection.mode}`}><Map size={17} /></span>
          <span className="reflection-main"><strong>{reflection.title}</strong><small>{value || urge || 'A pause to restore choice'}</small></span>
          <span className="reflection-meta"><small>{formatDate(reflection.updatedAt)}</small><ArrowRight size={16} /></span>
        </button>
      })}</div> : <div className="empty-reflections"><Sparkles size={22} /><div><strong>Your map begins with one pause.</strong><p>Reflections you save will appear here—quietly, without streaks or scores.</p></div></div>}
    </section>
    <blockquote>“An emotion is information, not an instruction.”</blockquote>
  </div>
}

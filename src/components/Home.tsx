import { ArrowRight, Clock3, Compass, LockKeyhole, Map, Sparkles } from 'lucide-react'
import type { Reflection } from '../types'

type Props = { reflections: Reflection[]; onRapid: () => void; onDeep: () => void; onOpen: (id: string) => void }

function formatDate(value: string) {
  const date = new Date(value)
  const today = new Date()
  if (date.toDateString() === today.toDateString()) return 'Today'
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function Home({ reflections, onRapid, onDeep, onOpen }: Props) {
  const recent = reflections.slice(0, 3)
  return <div className="page home-page">
    <section className="hero-grid">
      <div className="hero-copy">
        <span className="kicker"><span /> A quiet space between feeling and action</span>
        <h1>What needs a little<br /><em>room</em> today?</h1>
        <p>Notice the urge. Understand what matters.<br className="desktop-only" /> Choose what happens next.</p>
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

    <div className="privacy-strip"><LockKeyhole size={16} /><span><strong>Your reflections stay here.</strong> Nothing leaves this device unless you choose to export it.</span><button>How privacy works</button></div>

    <section className="recent-section">
      <div className="section-heading"><div><span className="eyebrow">Your recent thinking</span><h2>Reflections</h2></div>{reflections.length > 3 && <button className="text-button">View all <ArrowRight size={15} /></button>}</div>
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

import { ArrowLeft, Check, CircleHelp, GitBranch, Pencil, Sparkles } from 'lucide-react'
import type { Reflection } from '../types'

const typeNames: Record<string, string> = { trigger: 'EXTERNAL SIGNAL', emotion: 'EMOTION', body: 'BODY SIGNAL', urge: 'ACTION URGE', interpretation: 'WHAT IT APPEARED TO PROVE', value: 'VALID DESIRE / VALUE', rule: 'INTERNAL RULE', belief: 'POSSIBLE BELIEF', promise: 'PROMISED RELIEF', mindset: 'COMPATIBLE MINDSET', action: 'CHOSEN ACTION', missing_context: 'MISSING CONTEXT' }

export function MapView({ reflection, onBack }: { reflection?: Reflection; onBack: () => void }) {
  if (!reflection) return <div className="page empty-map"><div className="map-illustration"><GitBranch /></div><span className="kicker"><span /> Your patterns, in your words</span><h1>Your map will grow<br />one reflection at a time.</h1><p>Complete a Rapid Pause or Deep Map to see the path from outside signal to deliberate choice.</p><button className="primary-button" onClick={onBack}>Begin from today</button></div>
  const lanes = [
    { id: 'outside', label: 'Outside me', sub: 'What happened' },
    { id: 'inside', label: 'Inside me', sub: 'What it stirred' },
    { id: 'choice', label: 'What I choose', sub: 'What happens next' },
  ] as const
  return <div className="map-page">
    <div className="map-header"><button className="quiet-button" onClick={onBack}><ArrowLeft size={17} /> Back</button><div><span className="eyebrow">Reflection map</span><h1>{reflection.title}</h1></div><button className="secondary-button"><Pencil size={15} /> Edit map</button></div>
    <div className="map-legend"><span><i className="legend-user" /> Your words</span><span><i className="legend-confirmed"><Check size={9} /></i> Confirmed suggestion</span><button><CircleHelp size={14} /> How to read this</button></div>
    <div className="lane-map">{lanes.map((lane, laneIndex) => <section className={`map-lane ${lane.id}`} key={lane.id}>
      <header><span>0{laneIndex + 1}</span><div><h2>{lane.label}</h2><p>{lane.sub}</p></div></header>
      <div className="lane-nodes">{reflection.nodes.filter((node) => node.lane === lane.id).map((node, index) => <article className={`map-node ${node.provenance.source === 'user_confirmed' ? 'confirmed' : ''}`} key={node.id}>
        <small>{typeNames[node.type] || node.type}</small><p>{node.label}</p>
        <footer>{node.provenance.source === 'user_confirmed' ? <><Sparkles size={12} /> Suggested, then confirmed by you</> : 'Written by you'}</footer>
        {index < reflection.nodes.filter((n) => n.lane === lane.id).length - 1 && <span className="node-connector">↓</span>}
      </article>)}{!reflection.nodes.some((n) => n.lane === lane.id) && <div className="empty-lane">Nothing added in this lane</div>}</div>
    </section>)}</div>
    <div className="map-footer-note"><Sparkles size={16} /><p><strong>This map is a working interpretation—not a diagnosis.</strong><br />Rename, correct, or remove anything that does not fit.</p></div>
  </div>
}

import { ArrowRight, BookOpen, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Reflection } from '../types'

export function Library({ reflections, onOpen, onDelete }: { reflections: Reflection[]; onOpen: (id: string) => void; onDelete: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const filtered = reflections.filter((item) => `${item.title} ${item.nodes.map((n) => n.label).join(' ')}`.toLowerCase().includes(query.toLowerCase()))
  return <div className="page library-page">
    <div className="page-title"><span className="kicker"><span /> Kept for you, not scored</span><h1>Your reflections</h1><p>Return to what you noticed. Revise what no longer fits.</p></div>
    <label className="search-field"><Search size={17} /><span className="sr-only">Search reflections</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your own words" /></label>
    {filtered.length ? <div className="library-list">{filtered.map((reflection) => <article key={reflection.id}>
      <button className="library-open" onClick={() => onOpen(reflection.id)}><span className={`reflection-symbol ${reflection.mode}`}><BookOpen size={17} /></span><span><small>{reflection.mode === 'rapid' ? 'RAPID PAUSE' : 'DEEP MAP'} · {new Date(reflection.updatedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</small><strong>{reflection.title}</strong><p>{reflection.nodes.find((n) => n.type === 'action')?.label || reflection.nodes.find((n) => n.type === 'urge')?.label}</p></span><ArrowRight size={18} /></button>
      <button className="delete-button" onClick={() => onDelete(reflection.id)} aria-label={`Delete ${reflection.title}`}><Trash2 size={16} /></button>
    </article>)}</div> : <div className="empty-reflections large"><BookOpen /><div><strong>{query ? 'No reflections match that search.' : 'No reflections saved yet.'}</strong><p>{query ? 'Try different words.' : 'Your first saved pause will appear here.'}</p></div></div>}
  </div>
}

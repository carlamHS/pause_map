import { ArrowRight, BookOpen, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Reflection } from '../types'

export function Library({ reflections, onOpen, onDelete }: { reflections: Reflection[]; onOpen: (id: string) => void; onDelete: (id: string) => Promise<void> }) {
  const [query, setQuery] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string>()
  const [deleteError, setDeleteError] = useState('')
  const filtered = reflections.filter((item) => `${item.title} ${item.nodes.map((n) => n.label).join(' ')}`.toLowerCase().includes(query.toLowerCase()))
  async function remove(id: string) {
    try { await onDelete(id); setConfirmDeleteId(undefined) }
    catch { setDeleteError('This reflection could not be deleted. Try again or clear local data from Settings.') }
  }
  return <div className="page library-page">
    <div className="page-title"><span className="kicker"><span /> Kept for you, not scored</span><h1>Your reflections</h1><p>Return to what you noticed, or remove a reflection from this browser.</p></div>
    <label className="search-field"><Search size={17} /><span className="sr-only">Search reflections</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your own words" /></label>
    {filtered.length ? <div className="library-list">{filtered.map((reflection) => <article key={reflection.id}>
      <button className="library-open" onClick={() => onOpen(reflection.id)}><span className={`reflection-symbol ${reflection.mode}`}><BookOpen size={17} /></span><span><small>{reflection.mode === 'rapid' ? 'RAPID PAUSE' : 'DEEP MAP'} · {new Date(reflection.updatedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</small><strong>{reflection.title}</strong><p>{reflection.nodes.find((n) => n.type === 'action')?.label || reflection.nodes.find((n) => n.type === 'urge')?.label}</p></span><ArrowRight size={18} /></button>
      {confirmDeleteId === reflection.id ? <div className="inline-delete-confirm" role="group" aria-label={`Confirm deletion of ${reflection.title}`}><span>Delete this reflection from this browser?</span><button onClick={() => setConfirmDeleteId(undefined)}>Cancel</button><button className="danger-button" onClick={() => remove(reflection.id)}>Delete</button></div> : <button className="delete-button" onClick={() => setConfirmDeleteId(reflection.id)} aria-label={`Delete ${reflection.title}`}><Trash2 size={16} /></button>}
    </article>)}</div> : <div className="empty-reflections large"><BookOpen /><div><strong>{query ? 'No reflections match that search.' : 'No reflections saved yet.'}</strong><p>{query ? 'Try different words.' : 'Your first saved pause will appear here.'}</p></div></div>}
    {deleteError && <p className="form-message error" role="alert">{deleteError}</p>}
  </div>
}

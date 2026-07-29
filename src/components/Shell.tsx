import { BookOpen, CircleHelp, Compass, Home, Map, Plus, Settings, Sparkles } from 'lucide-react'
import type { AppView } from '../types'
import { Brand } from './Brand'

type Props = { view: AppView; onNavigate: (view: AppView) => void; children: React.ReactNode }

const nav = [
  { id: 'home' as const, label: 'Today', icon: Home },
  { id: 'map' as const, label: 'My map', icon: Map },
  { id: 'library' as const, label: 'Reflections', icon: BookOpen },
  { id: 'compass' as const, label: 'My Compass', icon: Compass },
]

export function Shell({ view, onNavigate, children }: Props) {
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <aside className="sidebar">
      <button className="brand-button" onClick={() => onNavigate('home')}><Brand /></button>
      <nav aria-label="Main navigation">
        {nav.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${view === id ? 'active' : ''}`} onClick={() => onNavigate(id)} aria-current={view === id ? 'page' : undefined}>
          <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
        </button>)}
      </nav>
      <div className="sidebar-spacer" />
      <div className="local-card">
        <span className="local-dot" />
        <div><strong>Private by default</strong><small>Saved on this device</small></div>
      </div>
      <button className="nav-item" onClick={() => onNavigate('settings')}><Settings size={18} strokeWidth={1.8} /><span>Settings</span></button>
      <button className={`nav-item muted ${view === 'about' ? 'active' : ''}`} onClick={() => onNavigate('about')} aria-current={view === 'about' ? 'page' : undefined}><CircleHelp size={18} strokeWidth={1.8} /><span>About Pause Map</span></button>
    </aside>
    <header className="mobile-header">
      <Brand />
      <button className="icon-button" onClick={() => onNavigate('settings')} aria-label="Open settings"><Settings size={20} /></button>
    </header>
    <main id="main-content" className="main-content">{children}</main>
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {nav.map(({ id, label, icon: Icon }) => <button key={id} className={view === id ? 'active' : ''} onClick={() => onNavigate(id)}><Icon size={20} /><span>{label}</span></button>)}
      <button className={view === 'rapid' ? 'active' : ''} onClick={() => onNavigate('rapid')}><Plus size={20} /><span>Pause</span></button>
    </nav>
    <button className="floating-pause" onClick={() => onNavigate('rapid')}><Sparkles size={17} /> Begin a pause</button>
  </div>
}

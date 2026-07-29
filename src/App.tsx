import { useEffect, useState } from 'react'
import { DeepMap } from './components/DeepMap'
import { About } from './components/About'
import { Compass } from './components/Compass'
import { Home } from './components/Home'
import { Library } from './components/Library'
import { MapView } from './components/MapView'
import { RapidPause } from './components/RapidPause'
import { Settings } from './components/Settings'
import { Shell } from './components/Shell'
import { deleteCompassProfile, deleteReflection, getCompassProfile, listReflections, saveCompassProfile, saveReflection } from './lib/storage'
import { createSampleReflection } from './lib/sample'
import type { AppView, CompassProfile, Reflection } from './types'

export default function App() {
  const [view, setView] = useState<AppView>('home')
  const [reflections, setReflections] = useState<Reflection[]>([])
  const [selectedId, setSelectedId] = useState<string>()
  const [compass, setCompass] = useState<CompassProfile>()
  const [message, setMessage] = useState('')

  useEffect(() => {
    Promise.all([listReflections(), getCompassProfile()]).then(([savedReflections, savedCompass]) => { setReflections(savedReflections); setCompass(savedCompass) }).catch(() => setMessage('Local storage is unavailable in this browser session.'))
  }, [])
  async function save(reflection: Reflection) {
    await saveReflection(reflection)
    setReflections((prev) => [reflection, ...prev.filter((item) => item.id !== reflection.id)])
    setMessage('Saved on this device')
    setTimeout(() => setMessage(''), 2200)
  }
  function openMap(id: string) { setSelectedId(id); setView('map') }
  async function remove(id: string) { await deleteReflection(id); setReflections((prev) => prev.filter((item) => item.id !== id)) }
  async function saveCompass(profile: CompassProfile) { await saveCompassProfile(profile); setCompass(profile) }
  async function removeCompass() { await deleteCompassProfile(); setCompass(undefined) }

  if (view === 'rapid') return <><RapidPause onExit={() => setView('home')} onSave={save} onDeep={() => setView('deep')} />{message && <div className="toast" role="status">{message}</div>}</>
  if (view === 'deep') return <><DeepMap onExit={() => setView('home')} onSave={save} onViewMap={openMap} />{message && <div className="toast" role="status">{message}</div>}</>

  const selected = reflections.find((item) => item.id === selectedId) || reflections[0]
  return <Shell view={view} onNavigate={setView}>
    {view === 'home' && <Home reflections={reflections} onRapid={() => setView('rapid')} onDeep={() => setView('deep')} onOpen={openMap} onLibrary={() => setView('library')} onSettings={() => setView('settings')} />}
    {view === 'map' && <MapView reflection={selected} onBack={() => setView('home')} />}
    {view === 'library' && <Library reflections={reflections} onOpen={openMap} onDelete={remove} />}
    {view === 'compass' && <Compass reflections={reflections} profile={compass} onSave={saveCompass} onDelete={removeCompass} />}
    {view === 'settings' && <Settings reflections={reflections} compass={compass} onCleared={() => { setReflections([]); setCompass(undefined) }} onLoadSample={() => save(createSampleReflection())} />}
    {view === 'about' && <About onRapid={() => setView('rapid')} onSettings={() => setView('settings')} />}
    {message && <div className="toast" role="status">{message}</div>}
  </Shell>
}

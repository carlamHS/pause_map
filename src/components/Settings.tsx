import { Check, Database, Download, HardDrive, KeyRound, Laptop, LockKeyhole, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import type { CompassProfile, Reflection } from '../types'
import { clearAllData, downloadEncryptedExport, requestPersistentStorage, restoreEncryptedExport } from '../lib/storage'
import { localAi } from '../lib/local-ai'

export function Settings({ reflections, compass, onCleared, onLoadSample }: { reflections: Reflection[]; compass?: CompassProfile; onCleared: () => void; onLoadSample: () => Promise<void> }) {
  const [persisted, setPersisted] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [passphrase, setPassphrase] = useState('')
  const [backupMessage, setBackupMessage] = useState('')
  const [dataMessage, setDataMessage] = useState('')
  const [ollamaStatus, setOllamaStatus] = useState<'unknown' | 'checking' | 'ready' | 'missing_model' | 'unavailable'>('unknown')
  async function persist() { setPersisted(await requestPersistentStorage()); setDataMessage('Storage persistence was requested. Your browser decides whether to grant it.') }
  async function clear() { try { await clearAllData(); setConfirmDelete(false); onCleared(); setDataMessage('All Pause Map reflections were deleted from this browser.') } catch { setDataMessage('Local data could not be deleted. Try again from this browser session.') } }
  async function loadSample() { try { await onLoadSample(); setDataMessage('A fictional example reflection was added to this browser.') } catch { setDataMessage('The example reflection could not be saved.') } }
  async function backup() {
    try { await downloadEncryptedExport(reflections, passphrase, compass); setBackupMessage(`Encrypted backup downloaded${compass ? ', including My Compass' : ''}.`) }
    catch (error) { setBackupMessage(error instanceof Error ? error.message : 'Backup failed.') }
  }
  async function restore(file?: File) {
    if (!file) return
    try {
      const restored = await restoreEncryptedExport(file, passphrase)
      setBackupMessage(`Restored ${restored.length} reflection${restored.length === 1 ? '' : 's'}. Reloading…`)
      window.location.reload()
    } catch (error) { setBackupMessage(error instanceof Error ? error.message : 'Restore failed.') }
  }
  async function checkOllama() { setOllamaStatus('checking'); setOllamaStatus(await localAi.status()) }
  return <div className="page settings-page">
    <div className="page-title"><span className="kicker"><span /> You own what you write</span><h1>Privacy & settings</h1><p>Pause Map works without an account. Your reflection content stays in this browser.</p></div>
    <section className="settings-hero"><LockKeyhole /><div><h2>Private by default</h2><p>No reflection text is uploaded or used for advertising. If you explicitly use local AI, selected text is sent only to Ollama running on this device.</p></div><span className="status-pill"><Check size={13} /> Local only</span></section>
    <div className="settings-grid">
      <section className="settings-card"><header><HardDrive /><div><h2>Storage</h2><p>{reflections.length} saved reflection{reflections.length === 1 ? '' : 's'}</p></div></header><div className="setting-row"><div><strong>Ask the browser to keep data</strong><span>Reduces the chance of automatic storage cleanup. It is not a backup.</span></div><button className="secondary-button" onClick={persist}>{persisted ? 'Requested' : 'Request'}</button></div></section>
      <section className="settings-card"><header><Laptop /><div><h2>Local AI</h2><p>Optional local capability</p></div></header><div className="setting-row"><div><strong>Structured offline guide</strong><span>Active. The core interview does not require AI or a network connection.</span></div><span className="status-pill"><Check size={13} /> Ready</span></div><div className="setting-row"><div><strong>Ollama connection</strong><span>Use it only when you choose “Polish with local AI” or create a Compass draft. It runs at 127.0.0.1 on this device.</span></div><button className="secondary-button" onClick={checkOllama} disabled={ollamaStatus === 'checking'}>{ollamaStatus === 'checking' ? 'Checking…' : 'Check connection'}</button></div><p className={`backup-message ${ollamaStatus === 'unavailable' || ollamaStatus === 'missing_model' ? 'status-warning' : ''}`}>{ollamaStatus === 'ready' ? 'Ollama and the configured local model are ready.' : ollamaStatus === 'missing_model' ? 'Ollama is running, but llama3.2:3b is not installed. Run: ollama pull llama3.2:3b' : ollamaStatus === 'unavailable' ? 'Not found. Install and start Ollama to use optional AI features.' : 'No local model is required.'}</p></section>
      <section className="settings-card backup-card"><header><Download /><div><h2>Encrypted backup</h2><p>Take a private copy with you</p></div></header><label className="backup-passphrase"><span>Backup passphrase</span><input type="password" value={passphrase} onChange={(event) => setPassphrase(event.target.value)} placeholder="At least 10 characters" autoComplete="new-password" /></label><div className="backup-actions"><button className="secondary-button" onClick={backup} disabled={!reflections.length || passphrase.length < 10}><Download size={14} /> Download</button><label className={`secondary-button ${passphrase.length < 10 ? 'disabled-label' : ''}`}><Upload size={14} /> Restore<input type="file" accept=".pausemap,application/vnd.pause-map.encrypted+json" disabled={passphrase.length < 10} onChange={(event) => restore(event.target.files?.[0])} /></label></div>{backupMessage && <p className="backup-message" role="status">{backupMessage}</p>}<p className="backup-warning">Your passphrase cannot be recovered. Keep it somewhere safe.</p></section>
      <section className="settings-card"><header><KeyRound /><div><h2>Data boundaries</h2><p>Transparent limitations</p></div></header><ul><li><Database /> Stored in IndexedDB in this browser</li><li><LockKeyhole /> No account or cloud sync</li><li><Laptop /> Other device users may access an unlocked browser profile</li></ul><button className="secondary-button sample-button" onClick={loadSample}>Add a fictional example reflection</button></section>
    </div>
    <section className="danger-zone"><div><Trash2 /><span><strong>Delete all reflection data</strong><small>This permanently removes all Pause Map reflections from this browser.</small></span></div>{confirmDelete ? <div className="confirm-delete"><span>Are you sure?</span><button onClick={() => setConfirmDelete(false)}>Cancel</button><button className="danger-button" onClick={clear}>Delete everything</button></div> : <button className="danger-outline" onClick={() => setConfirmDelete(true)}>Delete all data</button>}</section>
    <p className="clinical-note">Pause Map is a reflection tool, not therapy, crisis support, medical advice, or financial advice. It does not diagnose or make decisions for you.</p>
    {dataMessage && <p className="form-message" role="status">{dataMessage}</p>}
  </div>
}

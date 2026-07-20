import { Check, Database, Download, HardDrive, KeyRound, Laptop, LockKeyhole, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import type { Reflection } from '../types'
import { clearAllData, downloadEncryptedExport, requestPersistentStorage, restoreEncryptedExport } from '../lib/storage'

export function Settings({ reflections, onCleared, onLoadSample }: { reflections: Reflection[]; onCleared: () => void; onLoadSample: () => void }) {
  const [persisted, setPersisted] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [passphrase, setPassphrase] = useState('')
  const [backupMessage, setBackupMessage] = useState('')
  async function persist() { setPersisted(await requestPersistentStorage()) }
  async function clear() { await clearAllData(); setConfirmDelete(false); onCleared() }
  async function backup() {
    try { await downloadEncryptedExport(reflections, passphrase); setBackupMessage('Encrypted backup downloaded.') }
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
  return <div className="page settings-page">
    <div className="page-title"><span className="kicker"><span /> You own what you write</span><h1>Privacy & settings</h1><p>Pause Map works without an account. Your reflection content stays in this browser.</p></div>
    <section className="settings-hero"><LockKeyhole /><div><h2>Private by default</h2><p>No reflection text is uploaded, used for advertising, or sent to a model by this MVP. Clearing browser site data can still remove it.</p></div><span className="status-pill"><Check size={13} /> Local only</span></section>
    <div className="settings-grid">
      <section className="settings-card"><header><HardDrive /><div><h2>Storage</h2><p>{reflections.length} saved reflection{reflections.length === 1 ? '' : 's'}</p></div></header><div className="setting-row"><div><strong>Ask the browser to keep data</strong><span>Reduces the chance of automatic storage cleanup. It is not a backup.</span></div><button className="secondary-button" onClick={persist}>{persisted ? 'Requested' : 'Request'}</button></div></section>
      <section className="settings-card"><header><Laptop /><div><h2>Local AI</h2><p>Optional capability</p></div></header><div className="setting-row"><div><strong>Structured offline guide</strong><span>Active. The core interview does not require AI.</span></div><span className="status-pill"><Check size={13} /> Ready</span></div><div className="setting-row"><div><strong>Ollama connection</strong><span>Adapter included; disabled until explicitly enabled in a future settings flow.</span></div><span className="status-pill neutral">Off</span></div></section>
      <section className="settings-card backup-card"><header><Download /><div><h2>Encrypted backup</h2><p>Take a private copy with you</p></div></header><label className="backup-passphrase"><span>Backup passphrase</span><input type="password" value={passphrase} onChange={(event) => setPassphrase(event.target.value)} placeholder="At least 10 characters" autoComplete="new-password" /></label><div className="backup-actions"><button className="secondary-button" onClick={backup} disabled={!reflections.length || passphrase.length < 10}><Download size={14} /> Download</button><label className={`secondary-button ${passphrase.length < 10 ? 'disabled-label' : ''}`}><Upload size={14} /> Restore<input type="file" accept=".pausemap,application/vnd.pause-map.encrypted+json" disabled={passphrase.length < 10} onChange={(event) => restore(event.target.files?.[0])} /></label></div>{backupMessage && <p className="backup-message" role="status">{backupMessage}</p>}<p className="backup-warning">Your passphrase cannot be recovered. Keep it somewhere safe.</p></section>
      <section className="settings-card"><header><KeyRound /><div><h2>Data boundaries</h2><p>Transparent limitations</p></div></header><ul><li><Database /> Stored in IndexedDB on this device</li><li><LockKeyhole /> No account or cloud sync</li><li><Laptop /> Other device users may access an unlocked browser profile</li></ul><button className="secondary-button sample-button" onClick={onLoadSample}>Add an editable example reflection</button></section>
    </div>
    <section className="danger-zone"><div><Trash2 /><span><strong>Delete all reflection data</strong><small>This permanently removes all Pause Map reflections from this browser.</small></span></div>{confirmDelete ? <div className="confirm-delete"><span>Are you sure?</span><button onClick={() => setConfirmDelete(false)}>Cancel</button><button className="danger-button" onClick={clear}>Delete everything</button></div> : <button className="danger-outline" onClick={() => setConfirmDelete(true)}>Delete all data</button>}</section>
    <p className="clinical-note">Pause Map is a reflection tool, not therapy, crisis support, medical advice, or financial advice. It does not diagnose or make decisions for you.</p>
  </div>
}

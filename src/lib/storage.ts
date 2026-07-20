import { reflectionSchema, type Reflection } from '../types'

const DB_NAME = 'pause-map'
const STORE = 'reflections'
const VERSION = 1

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('updatedAt', 'updatedAt')
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function saveReflection(reflection: Reflection): Promise<void> {
  const validated = reflectionSchema.parse(reflection)
  const db = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(validated)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  db.close()
}

export async function listReflections(): Promise<Reflection[]> {
  const db = await openDatabase()
  const rows = await new Promise<unknown[]>((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).getAll()
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  db.close()
  return rows.map((row) => reflectionSchema.parse(row)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function deleteReflection(id: string): Promise<void> {
  const db = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  db.close()
}

export async function clearAllData(): Promise<void> {
  const db = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).clear()
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  db.close()
}

export async function requestPersistentStorage(): Promise<boolean> {
  return navigator.storage?.persist ? navigator.storage.persist() : false
}

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  bytes.forEach((byte) => { binary += String.fromCharCode(byte) })
  return btoa(binary)
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0))
}

async function deriveKey(passphrase: string, salt: Uint8Array, usage: KeyUsage[]): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: 310_000, hash: 'SHA-256' }, material,
    { name: 'AES-GCM', length: 256 }, false, usage,
  )
}

export async function createEncryptedExport(reflections: Reflection[], passphrase: string): Promise<Blob> {
  if (passphrase.length < 10) throw new Error('Use at least 10 characters for the backup passphrase.')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(passphrase, salt, ['encrypt'])
  const plaintext = new TextEncoder().encode(JSON.stringify({ format: 'pause-map', version: 1, exportedAt: new Date().toISOString(), reflections }))
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext)
  const body = JSON.stringify({ format: 'pause-map-encrypted', version: 1, kdf: 'PBKDF2-SHA256', iterations: 310_000, cipher: 'AES-256-GCM', salt: toBase64(salt), iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(ciphertext)) })
  return new Blob([body], { type: 'application/vnd.pause-map.encrypted+json' })
}

export async function restoreEncryptedExport(file: File, passphrase: string): Promise<Reflection[]> {
  const envelope = JSON.parse(await file.text()) as Record<string, unknown>
  if (envelope.format !== 'pause-map-encrypted' || envelope.version !== 1) throw new Error('This is not a supported Pause Map backup.')
  if (typeof envelope.salt !== 'string' || typeof envelope.iv !== 'string' || typeof envelope.ciphertext !== 'string') throw new Error('The backup file is incomplete.')
  const salt = fromBase64(envelope.salt), iv = fromBase64(envelope.iv)
  const key = await deriveKey(passphrase, salt, ['decrypt'])
  let decrypted: ArrayBuffer
  try { decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, fromBase64(envelope.ciphertext)) }
  catch { throw new Error('The passphrase is incorrect or the backup is damaged.') }
  const payload = JSON.parse(new TextDecoder().decode(decrypted)) as { reflections?: unknown[] }
  const reflections = payload.reflections?.map((item) => reflectionSchema.parse(item)) ?? []
  await Promise.all(reflections.map(saveReflection))
  return reflections
}

export async function downloadEncryptedExport(reflections: Reflection[], passphrase: string): Promise<void> {
  const url = URL.createObjectURL(await createEncryptedExport(reflections, passphrase))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `pause-map-backup-${new Date().toISOString().slice(0, 10)}.pausemap`
  anchor.click()
  URL.revokeObjectURL(url)
}

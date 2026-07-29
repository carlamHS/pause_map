import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import type { CompassProfile, Reflection } from '../types'
import { clearAllData, createEncryptedExport, deleteReflection, getCompassProfile, listReflections, restoreEncryptedExport, saveCompassProfile, saveReflection } from './storage'

const reflection: Reflection = {
  id: 'storage_test', mode: 'rapid', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', title: 'Storage test', status: 'completed',
  nodes: [{ id: 'n1', type: 'urge', lane: 'inside', label: 'Act now', status: 'confirmed', provenance: { source: 'user', createdAt: '2026-01-01T00:00:00.000Z' } }], edges: [],
}

const compass: CompassProfile = {
  id: 'my-compass', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', sourceReflectionIds: [reflection.id],
  values: 'Independence may matter to me.', pressurePatterns: 'Comparison may create pressure.', choicePractices: 'Writing helps.', openQuestion: 'What would change my view?',
  provenance: { source: 'user_confirmed', createdAt: '2026-01-01T00:00:00.000Z', confirmedAt: '2026-01-01T00:00:00.000Z' },
}

describe('private local storage', () => {
  beforeEach(async () => clearAllData())

  it('saves, validates, lists, and deletes a reflection', async () => {
    await saveReflection(reflection)
    expect(await listReflections()).toEqual([reflection])
    await deleteReflection(reflection.id)
    expect(await listReflections()).toEqual([])
  })

  it('encrypts backups and restores them with the correct passphrase', async () => {
    const blob = await createEncryptedExport([reflection], 'a-private-passphrase')
    const raw = await blob.text()
    expect(raw).not.toContain('Act now')
    expect(raw).toContain('AES-256-GCM')
    const file = new File([raw], 'backup.pausemap', { type: blob.type })
    const restored = await restoreEncryptedExport(file, 'a-private-passphrase')
    expect(restored).toEqual([reflection])
    expect(await listReflections()).toEqual([reflection])
  })

  it('rejects an incorrect backup passphrase', async () => {
    const blob = await createEncryptedExport([reflection], 'the-right-passphrase')
    const file = new File([await blob.text()], 'backup.pausemap')
    await expect(restoreEncryptedExport(file, 'the-wrong-passphrase')).rejects.toThrow('incorrect')
  })

  it('stores Compass locally and includes it in an encrypted backup when provided', async () => {
    await saveCompassProfile(compass)
    expect(await getCompassProfile()).toEqual(compass)
    const blob = await createEncryptedExport([reflection], 'a-private-passphrase', compass)
    const file = new File([await blob.text()], 'backup.pausemap')
    await clearAllData()
    await restoreEncryptedExport(file, 'a-private-passphrase')
    expect(await getCompassProfile()).toEqual(compass)
  })
})

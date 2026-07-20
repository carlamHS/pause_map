import { describe, expect, it } from 'vitest'
import { reflectionSchema } from './types'

describe('reflection schema', () => {
  it('rejects unknown provenance and invalid graph relations', () => {
    const result = reflectionSchema.safeParse({
      id: 'r1', mode: 'rapid', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      title: 'Test', status: 'completed',
      nodes: [{ id: 'n1', type: 'urge', lane: 'inside', label: 'Act now', status: 'confirmed', provenance: { source: 'model_magic', createdAt: new Date().toISOString() } }],
      edges: [],
    })
    expect(result.success).toBe(false)
  })

  it('keeps AI suggestions explicitly unconfirmed', () => {
    const result = reflectionSchema.parse({
      id: 'r1', mode: 'deep', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z', title: 'Test', status: 'active',
      nodes: [{ id: 'n1', type: 'belief', lane: 'inside', label: 'I may be behind', status: 'suggested', provenance: { source: 'ai_suggested', createdAt: '2026-01-01T00:00:00.000Z' } }], edges: [],
    })
    expect(result.nodes[0].status).toBe('suggested')
    expect(result.nodes[0].provenance.source).toBe('ai_suggested')
  })
})

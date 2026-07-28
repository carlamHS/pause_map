import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Reflection } from '../types'
import { MapView } from './MapView'

const reflection: Reflection = {
  id: 'reflection_1', mode: 'deep', createdAt: '2026-07-01T00:00:00.000Z', updatedAt: '2026-07-01T00:00:00.000Z', title: 'A map', status: 'completed',
  nodes: [{ id: 'mindset', type: 'mindset', lane: 'choice', label: 'This is tentative.', status: 'suggested', provenance: { source: 'ai_suggested', createdAt: '2026-07-01T00:00:00.000Z' } }], edges: [],
}

describe('Map view', () => {
  it('explains the map and labels an unconfirmed AI suggestion honestly', async () => {
    const user = userEvent.setup()
    render(<MapView reflection={reflection} onBack={vi.fn()} />)

    expect(screen.getByText('Suggested by local AI — unconfirmed')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'How to read this' }))
    expect(screen.getByRole('status')).toHaveTextContent('does not prove that one thing caused another')
  })
})

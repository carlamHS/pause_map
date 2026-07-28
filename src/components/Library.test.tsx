import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Reflection } from '../types'
import { Library } from './Library'

const reflection: Reflection = {
  id: 'reflection_1', mode: 'rapid', createdAt: '2026-07-01T00:00:00.000Z', updatedAt: '2026-07-01T00:00:00.000Z', title: 'A test reflection', status: 'completed',
  nodes: [{ id: 'urge', type: 'urge', lane: 'inside', label: 'Act now', status: 'confirmed', provenance: { source: 'user', createdAt: '2026-07-01T00:00:00.000Z' } }], edges: [],
}

describe('Library deletion', () => {
  it('requires a second explicit action before deleting a reflection', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn().mockResolvedValue(undefined)
    render(<Library reflections={[reflection]} onOpen={vi.fn()} onDelete={onDelete} />)

    await user.click(screen.getByRole('button', { name: 'Delete A test reflection' }))
    expect(onDelete).not.toHaveBeenCalled()
    expect(screen.getByText('Delete this reflection from this browser?')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledWith('reflection_1')
  })
})

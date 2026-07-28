import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { RapidPause } from './RapidPause'

describe('Rapid Pause urgent safety route', () => {
  it('replaces the reflection with an urgent notice that cannot be silently dismissed', async () => {
    const user = userEvent.setup()
    const onExit = vi.fn()
    render(<RapidPause onExit={onExit} onSave={vi.fn().mockResolvedValue(undefined)} onDeep={vi.fn()} />)

    await user.type(screen.getByLabelText('What you feel you must do'), 'I want to kill myself')

    expect(screen.getByRole('alert')).toHaveTextContent('Your immediate safety matters more than this reflection.')
    expect(screen.getByRole('button', { name: 'Leave Pause Map' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Dismiss support message' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Leave Pause Map' }))
    expect(onExit).toHaveBeenCalledOnce()
  })
})

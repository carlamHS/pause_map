import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PolishWithLocalAI } from './PolishWithLocalAI'

const testContext = { field: 'Test', category: 'Test answer', goal: 'Test only.', preserve: 'The user’s stated meaning.', boundary: 'Do not add new details.' }

describe('PolishWithLocalAI', () => {
  afterEach(() => { cleanup(); vi.unstubAllGlobals() })

  it('only replaces text after explicit approval and can undo it', async () => {
    const user = userEvent.setup()
    const onApply = vi.fn()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: { content: '{"text":"I want to wait."}' } }), { status: 200 })))
    render(<PolishWithLocalAI value="I need act now" context={testContext} onApply={onApply} />)

    await user.click(screen.getByRole('button', { name: 'Polish with local AI' }))
    expect(await screen.findByText('Local AI draft — not applied')).toBeVisible()
    expect(onApply).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Use this wording' }))
    expect(onApply).toHaveBeenCalledWith('I want to wait.', 'I need act now')

    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(onApply).toHaveBeenLastCalledWith('I need act now')
  })

  it('leaves the input unchanged when Ollama is unavailable', async () => {
    const user = userEvent.setup()
    const onApply = vi.fn()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    render(<PolishWithLocalAI value="I need act now" context={testContext} onApply={onApply} />)

    await user.click(screen.getByRole('button', { name: 'Polish with local AI' }))
    expect(await screen.findByText(/Ollama is not available/)).toBeVisible()
    expect(onApply).not.toHaveBeenCalled()
  })

  it('does not offer a draft when the model only changes punctuation or capitalization', async () => {
    const user = userEvent.setup()
    const onApply = vi.fn()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: { content: '{"text":"I feel bad, frustrated, and felt uselessness."}' } }), { status: 200 })))
    render(<PolishWithLocalAI value="I feel bad, frustrated and felt uselessness." context={{ ...testContext, field: 'What I felt' }} onApply={onApply} />)

    await user.click(screen.getByRole('button', { name: 'Polish with local AI' }))
    expect(await screen.findByText('No useful wording change was suggested. Your words stay as written.')).toBeVisible()
    expect(screen.queryByText('Local AI draft — not applied')).not.toBeInTheDocument()
    expect(onApply).not.toHaveBeenCalled()
  })

  it('offers a fresh polish action when the reflection field changes', async () => {
    const user = userEvent.setup()
    const onApply = vi.fn()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: { content: '{"text":"I want to wait."}' } }), { status: 200 })))
    const view = render(<PolishWithLocalAI value="I need act now" context={{ ...testContext, field: 'What happened' }} onApply={onApply} />)

    await user.click(screen.getByRole('button', { name: 'Polish with local AI' }))
    await user.click(await screen.findByRole('button', { name: 'Use this wording' }))
    expect(screen.getByRole('button', { name: 'Undo' })).toBeVisible()

    view.rerender(<PolishWithLocalAI value="I felt tense" context={{ ...testContext, field: 'What I felt' }} onApply={onApply} />)
    expect(screen.getByRole('button', { name: 'Polish with local AI' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument()
  })
})

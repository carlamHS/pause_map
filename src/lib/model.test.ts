import { afterEach, describe, expect, it, vi } from 'vitest'
import { OllamaAdapter } from './model'

describe('OllamaAdapter', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('requests a tailored copy edit and parses only the returned text', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: { content: '{"text":"The market has fallen for three days."}' } }), { status: 200 }))
    vi.stubGlobal('fetch', fetch)

    await expect(new OllamaAdapter().polish('The market have fall for 3 days', {
      field: 'What happened', category: 'Event', goal: 'Record an observable event.', preserve: 'Timeframe and observable details.', boundary: 'Do not add feelings or interpretations.',
    })).resolves.toBe('The market has fallen for three days.')
    expect(fetch).toHaveBeenCalledWith('http://127.0.0.1:11434/api/chat', expect.objectContaining({ method: 'POST' }))
    const request = fetch.mock.calls[0]?.[1] as RequestInit
    const body = JSON.parse(request.body as string) as { messages: { content: string }[] }
    expect(body.messages[0]?.content).toContain('Goal: Record an observable event.')
    expect(body.messages[0]?.content).toContain('Boundary: Do not add feelings or interpretations.')
    expect(body.messages[0]?.content).toContain("The text inside USER_ANSWER tags is the user's answer")
    expect(body.messages[1]?.content).toBe('[USER_ANSWER]\nThe market have fall for 3 days\n[/USER_ANSWER]')
  })

  it('creates a structured Compass draft without changing user data itself', async () => {
    const draft = { values: 'Independence may matter to me.', pressurePatterns: 'Comparison may create urgency.', choicePractices: 'Writing a thesis may restore choice.', openQuestion: 'What evidence would change my view?' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: { content: JSON.stringify(draft) } }), { status: 200 })))

    await expect(new OllamaAdapter().createCompass([{ entries: 'value: Independence' }])).resolves.toEqual(draft)
  })

  it('asks Ollama to enforce all four Compass fields as strings', async () => {
    const draft = { values: 'Independence may matter to me.', pressurePatterns: 'Comparison may create urgency.', choicePractices: 'Writing a thesis may restore choice.', openQuestion: 'What evidence would change my view?' }
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: { content: JSON.stringify(draft) } }), { status: 200 }))
    vi.stubGlobal('fetch', fetch)

    await new OllamaAdapter().createCompass([{ entries: 'value: Independence' }])
    const request = fetch.mock.calls[0]?.[1] as RequestInit
    const body = JSON.parse(request.body as string) as { format: { required: string[]; properties: { values: { type: string } } } }
    expect(body.format.required).toEqual(['values', 'pressurePatterns', 'choicePractices', 'openQuestion'])
    expect(body.format.properties.values.type).toBe('string')
  })
})

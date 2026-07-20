import { z } from 'zod'

export const modelSuggestionSchema = z.object({
  kind: z.enum(['question', 'value', 'belief', 'mindset', 'action']),
  text: z.string().min(1).max(600),
  rationale: z.string().max(300).optional(),
  confidence: z.number().min(0).max(1),
})

export type ModelSuggestion = z.infer<typeof modelSuggestionSchema>

export interface LocalModelAdapter {
  readonly name: string
  readonly capability: 'unavailable' | 'extraction' | 'conversation'
  health(): Promise<boolean>
  suggest(context: Record<string, string>, signal?: AbortSignal): Promise<ModelSuggestion[]>
}

export class OllamaAdapter implements LocalModelAdapter {
  readonly name = 'Ollama (local)'
  readonly capability = 'conversation' as const
  constructor(private endpoint = 'http://127.0.0.1:11434', private model = 'llama3.2:3b') {}

  async health(): Promise<boolean> {
    try {
      const response = await fetch(`${this.endpoint}/api/tags`, { signal: AbortSignal.timeout(1800) })
      return response.ok
    } catch { return false }
  }

  async suggest(context: Record<string, string>, signal?: AbortSignal): Promise<ModelSuggestion[]> {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)
    signal?.addEventListener('abort', () => controller.abort(), { once: true })
    try {
      const response = await fetch(`${this.endpoint}/api/chat`, {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.model, stream: false, format: 'json',
          messages: [{ role: 'system', content: 'You are a concise reflection assistant. Never diagnose or declare hidden beliefs. Return JSON only: {"suggestions":[{"kind":"mindset","text":"...","rationale":"...","confidence":0.5}]}. Suggestions are tentative and must preserve the user\'s stated values.' }, { role: 'user', content: JSON.stringify(context) }],
        }),
      })
      if (!response.ok) throw new Error('Local model unavailable')
      const payload = await response.json() as { message?: { content?: string } }
      const parsed = JSON.parse(payload.message?.content ?? '{}') as { suggestions?: unknown[] }
      return z.array(modelSuggestionSchema).parse(parsed.suggestions ?? [])
    } finally { clearTimeout(timeout) }
  }
}

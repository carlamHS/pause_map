import { OllamaAdapter, OllamaModelUnavailableError, OllamaResponseError } from './model'

export const localAi = new OllamaAdapter()

export function localAiMessage(error: unknown): string {
  if (error instanceof OllamaModelUnavailableError) return 'Ollama is running, but Pause Map’s local model is not installed. Run: ollama pull llama3.2:3b. Your words were not changed.'
  if (error instanceof DOMException && error.name === 'AbortError') return 'Ollama took too long to respond. Your words were not changed.'
  if (error instanceof OllamaResponseError) return 'Ollama responded, but its draft was incomplete. Try again; nothing was saved or changed.'
  return 'Ollama is not available on this device. Install and start it locally, then try again. Your words were not changed.'
}

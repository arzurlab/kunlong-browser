/**
 * Optional OpenAI-compatible AI endpoint settings (BYO provider).
 * Lets users without local Ollama connect LM Studio, OpenAI, OpenRouter, Groq,
 * or Gemini's OpenAI-compatible endpoint.
 *
 * Security rules:
 * - Remote endpoints MUST use https://
 * - Only loopback (127.0.0.1 / localhost / [::1]) may use http://
 * - Private LAN IPs (10.*, 192.168.*, 172.16-31.*, 169.254.*) are rejected to prevent SSRF
 * - Opt-in only: page text is never sent anywhere unless the user explicitly asks
 */

export { validateAiBaseUrl } from '../../shared/aiEndpoint'

export interface CustomAiConfig {
  enabled: boolean
  baseUrl: string
  model: string
  apiKey: string
}

export const DEFAULT_CUSTOM_AI: CustomAiConfig = {
  enabled: false,
  baseUrl: 'http://127.0.0.1:1234/v1',
  model: '',
  apiKey: ''
}

const STORAGE_KEY = 'kunlong_custom_ai_v1'

export function loadCustomAiConfig(): CustomAiConfig {
  if (typeof localStorage === 'undefined') return DEFAULT_CUSTOM_AI
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (!raw || typeof raw !== 'object') return DEFAULT_CUSTOM_AI
    return {
      enabled: !!raw.enabled,
      baseUrl: typeof raw.baseUrl === 'string' ? raw.baseUrl : DEFAULT_CUSTOM_AI.baseUrl,
      model: typeof raw.model === 'string' ? raw.model.slice(0, 200) : '',
      apiKey: typeof raw.apiKey === 'string' ? raw.apiKey.slice(0, 500) : ''
    }
  } catch {
    return DEFAULT_CUSTOM_AI
  }
}

export function saveCustomAiConfig(cfg: CustomAiConfig): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg))
  } catch {}
}

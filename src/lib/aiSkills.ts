/**
 * Custom AI Skills (saved reusable prompts) and cross-tab context packing
 * for Kunlong's local-only "Ask this page" panel.
 */

export interface AiSkill {
  id: string
  label: string
  prompt: string
}

export interface TabContextSource {
  title: string
  url: string
  text: string
}

const STORAGE_KEY = 'kunlong_ai_skills_v1'
export const MAX_SKILLS = 24
export const MAX_SKILL_LABEL = 40
export const MAX_SKILL_PROMPT = 1000
export const MAX_CONTEXT_TABS = 4
export const MAX_TOTAL_CONTEXT_CHARS = 24_000

export function sanitizeSkillInput(label: unknown, prompt: unknown): { label: string; prompt: string } | null {
  if (typeof label !== 'string' || typeof prompt !== 'string') return null
  const cleanLabel = label.trim().slice(0, MAX_SKILL_LABEL)
  const cleanPrompt = prompt.trim().slice(0, MAX_SKILL_PROMPT)
  if (!cleanLabel || !cleanPrompt) return null
  return { label: cleanLabel, prompt: cleanPrompt }
}

export function loadAiSkills(): AiSkill[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    const out: AiSkill[] = []
    for (const item of raw) {
      if (!item || typeof item.id !== 'string') continue
      const clean = sanitizeSkillInput(item.label, item.prompt)
      if (!clean) continue
      out.push({ id: item.id, ...clean })
      if (out.length >= MAX_SKILLS) break
    }
    return out
  } catch {
    return []
  }
}

export function saveAiSkills(skills: AiSkill[]): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(skills.slice(0, MAX_SKILLS)))
  } catch {}
}

/**
 * Packs the active page and any @-mentioned tabs into one bounded text block
 * so total length never exceeds the local model budget.
 */
export function buildCrossTabContext(sources: TabContextSource[], totalBudget = MAX_TOTAL_CONTEXT_CHARS): string {
  const valid = sources.filter((s) => s.text && s.text.trim()).slice(0, 1 + MAX_CONTEXT_TABS)
  if (valid.length === 0) return ''
  if (valid.length === 1) return valid[0].text.trim().slice(0, totalBudget)

  const perSource = Math.max(1200, Math.floor((totalBudget - valid.length * 160) / valid.length))
  return valid
    .map((s, idx) => {
      const tag = idx === 0 ? 'Active tab' : `Referenced tab ${idx}`
      const safeTitle = (s.title || 'Untitled').slice(0, 120)
      const safeUrl = (s.url || '').slice(0, 240)
      return `=== ${tag}: ${safeTitle} (${safeUrl}) ===\n${s.text.trim().slice(0, perSource)}`
    })
    .join('\n\n')
    .slice(0, totalBudget)
}

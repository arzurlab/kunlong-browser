export const BROWSER_FONTS = [
  'system', 'sans', 'inter', 'roboto', 'dm-sans', 'nunito', 'noto-sans-khmer',
  'serif', 'lora', 'source-serif-4', 'mono', 'jetbrains-mono'
] as const
export type BrowserFont = (typeof BROWSER_FONTS)[number]

export const browserFonts: Record<BrowserFont, { label: string; family: string }> = {
  system: { label: 'System UI (default)', family: 'system-ui, sans-serif' },
  sans: { label: 'Sans serif', family: 'Arial, "Liberation Sans", sans-serif' },
  inter: { label: 'Inter', family: '"Inter Variable", sans-serif' },
  roboto: { label: 'Roboto', family: '"Roboto Variable", sans-serif' },
  'dm-sans': { label: 'DM Sans', family: '"DM Sans Variable", sans-serif' },
  nunito: { label: 'Nunito', family: '"Nunito Variable", sans-serif' },
  'noto-sans-khmer': { label: 'Noto Sans Khmer', family: '"Noto Sans Khmer Variable", sans-serif' },
  lora: { label: 'Lora', family: '"Lora Variable", serif' },
  'source-serif-4': { label: 'Source Serif 4', family: '"Source Serif 4 Variable", serif' },
  'jetbrains-mono': { label: 'JetBrains Mono', family: '"JetBrains Mono Variable", monospace' },
  serif: { label: 'Serif', family: 'Georgia, "Liberation Serif", serif' },
  mono: { label: 'Monospace', family: 'ui-monospace, Consolas, monospace' }
}

export function resolveBrowserFont(value: unknown): BrowserFont {
  return BROWSER_FONTS.find((id) => id === value) ?? 'system'
}

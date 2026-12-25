import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CUSTOM_SCROLLBAR_CSS, OVERSCROLL_GUARD_CSS } from '../electron/essentials/scrollbarCss'

describe('webview scrollbar CSS', () => {
  it('never uses !important on scrollbar rules so page CSS can override them', () => {
    expect(CUSTOM_SCROLLBAR_CSS).not.toContain('!important')
  })

  it('guards standard scrollbar-width/color behind @supports not selector(::-webkit-scrollbar)', () => {
    expect(CUSTOM_SCROLLBAR_CSS).toMatch(
      /@supports\s+not\s+selector\(::-webkit-scrollbar\)\s*\{[^}]*scrollbar-width:\s*thin;[^}]*scrollbar-color:/s
    )
    // Ensure scrollbar-width is not declared outside the @supports fallback
    const withoutSupports = CUSTOM_SCROLLBAR_CSS.replace(
      /@supports\s+not\s+selector\(::-webkit-scrollbar\)\s*\{[\s\S]*?\}\s*\}/,
      ''
    )
    expect(withoutSupports).not.toMatch(/scrollbar-width\s*:/)
    expect(withoutSupports).not.toMatch(/scrollbar-color\s*:/)
  })

  it('keeps horizontal-only overscroll guard', () => {
    const cssWithoutComments = OVERSCROLL_GUARD_CSS.replace(/\/\*[\s\S]*?\*\//g, '')
    expect(cssWithoutComments).toContain('overscroll-behavior-x: none !important;')
    expect(cssWithoutComments).not.toMatch(/overscroll-behavior\s*:/)
  })

  it('injects CUSTOM_SCROLLBAR_CSS with user origin in electron/main.ts', () => {
    const main = readFileSync(join(__dirname, '../electron/main.ts'), 'utf8')
    expect(main).toContain("contents.insertCSS(CUSTOM_SCROLLBAR_CSS, { cssOrigin: 'user' })")
    expect(main).toContain('contents.insertCSS(OVERSCROLL_GUARD_CSS)')
  })
})

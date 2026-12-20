#!/usr/bin/env node
/**
 * Audits missing UI translation keys across src/lib/localeData/*.ts
 * compared against BASE_TRANSLATIONS in src/lib/locales.ts.
 * Read-only, zero side effects.
 */
import fs from 'fs'
import path from 'path'

const root = process.cwd()
const localesPath = path.join(root, 'src', 'lib', 'locales.ts')
const localeDataDir = path.join(root, 'src', 'lib', 'localeData')

const localesText = fs.readFileSync(localesPath, 'utf8')
const baseMatch = localesText.match(/const BASE_TRANSLATIONS[\s\S]*?=\s*\{([\s\S]*?)\n\}/)
if (!baseMatch) {
  console.error('Could not locate BASE_TRANSLATIONS in src/lib/locales.ts')
  process.exit(1)
}

const keyRegex = /^\s*(?:'([^']+)'|"([^"]+)"|([A-Za-z][A-Za-z0-9 _-]*))\s*:/gm
const baseKeys = new Set()
let m
while ((m = keyRegex.exec(baseMatch[1])) !== null) {
  const key = m[1] || m[2] || m[3]
  if (key) baseKeys.add(key)
}

console.log(`Base translation keys (en/es/fr/de): ${baseKeys.size}`)

const files = fs.readdirSync(localeDataDir).filter((f) => f.endsWith('.ts')).sort()
for (const file of files) {
  const text = fs.readFileSync(path.join(localeDataDir, file), 'utf8')
  const langKeys = new Set()
  const r = /^\s*(?:'([^']+)'|"([^"]+)"|([A-Za-z][A-Za-z0-9 _-]*))\s*:/gm
  let km
  while ((km = r.exec(text)) !== null) {
    const k = km[1] || km[2] || km[3]
    if (k) langKeys.add(k)
  }
  const missing = [...baseKeys].filter((k) => !langKeys.has(k))
  const pct = baseKeys.size ? Math.round(((baseKeys.size - missing.length) / baseKeys.size) * 100) : 100
  console.log(`  ${file.replace('.ts', '').padEnd(4)} ${String(pct).padStart(3)}% (${baseKeys.size - missing.length}/${baseKeys.size}) — ${missing.length} missing`)
}

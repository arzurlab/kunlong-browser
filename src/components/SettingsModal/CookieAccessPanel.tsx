import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Cookie, Search, Puzzle, Globe, Plus, Trash2, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/ipc'
import { normalizeUrl } from '@/lib/searchEngines'
import { Select } from '@/components/ui/select'
import { useT } from '@/lib/i18n'
import type { CookieAccessList, CookieAccessRecord, CookieCapableExtension } from '@/types/api'

function normalizeOrigin(input: string): string | null {
  const raw = input.trim()
  if (!raw) return null
  try {
    const withProto = normalizeUrl(raw)
    const u = new URL(withProto)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.origin : null
  } catch {
    return null
  }
}

function hostOf(origin: string): string {
  try {
    return new URL(origin).host
  } catch {
    return origin
  }
}

/** Settings -> Cookie Access: view and control which extensions and web apps may read cookie names */
export const CookieAccessPanel: React.FC = () => {
  const t = useT()
  const [data, setData] = useState<CookieAccessList | null>(null)
  const [query, setQuery] = useState('')
  const [newSite, setNewSite] = useState('')
  const [newDecision, setNewDecision] = useState<'allow' | 'block'>('allow')

  const load = useCallback(async () => {
    try {
      setData(await api.cookieAccess.list())
    } catch {
      setData({ records: [], extensions: [] })
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const recordMap = useMemo(() => {
    const map = new Map<string, CookieAccessRecord>()
    for (const r of data?.records ?? []) map.set(r.key, r)
    return map
  }, [data])

  const q = query.trim().toLowerCase()

  const extensionRows = useMemo<Array<{ ext: CookieCapableExtension; decision: 'allow' | 'block' | 'ask' }>>(() => {
    const all = data?.extensions ?? []
    return all
      .filter((ext) => ext.requestsCookies || recordMap.has(`extension:${ext.id}`))
      .filter((ext) => !q || ext.name.toLowerCase().includes(q) || ext.id.toLowerCase().includes(q))
      .map((ext) => ({
        ext,
        decision: (recordMap.get(`extension:${ext.id}`)?.decision ?? 'ask') as 'allow' | 'block' | 'ask'
      }))
      .sort((a, b) => a.ext.name.localeCompare(b.ext.name))
  }, [data, recordMap, q])

  const siteRows = useMemo<CookieAccessRecord[]>(() => {
    return (data?.records ?? [])
      .filter((r) => r.kind === 'site')
      .filter((r) => !q || r.name.toLowerCase().includes(q) || r.id.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [data, q])

  const setExtensionDecision = async (ext: CookieCapableExtension, value: string) => {
    const decision = value === 'ask' ? null : (value as 'allow' | 'block')
    await api.cookieAccess.set('extension', ext.id, ext.name, decision)
    toast.success(
      decision === 'allow'
        ? `Allowed cookie-name access for ${ext.name}`
        : decision === 'block'
          ? `Blocked cookie-name access for ${ext.name}`
          : `Reset cookie-name access for ${ext.name} to Ask`
    )
    void load()
  }

  const setSiteDecision = async (record: CookieAccessRecord, value: string) => {
    if (value === 'ask') {
      await api.cookieAccess.remove(record.key)
      toast.success(`Removed rule for ${record.name}`)
    } else {
      await api.cookieAccess.set('site', record.id, record.name, value as 'allow' | 'block')
      toast.success(value === 'allow' ? `Allowed cookie access for ${record.name}` : `Blocked cookie access for ${record.name}`)
    }
    void load()
  }

  const addSiteRule = async (e: React.FormEvent) => {
    e.preventDefault()
    const origin = normalizeOrigin(newSite)
    if (!origin) {
      toast.error('Enter a valid domain or URL (e.g. example.com)')
      return
    }
    const name = hostOf(origin)
    await api.cookieAccess.set('site', origin, name, newDecision)
    setNewSite('')
    toast.success(`${newDecision === 'allow' ? 'Allowed' : 'Blocked'} cookie access for ${name}`)
    void load()
  }

  const clearAll = async () => {
    await api.cookieAccess.clear()
    toast.success('Cleared all saved cookie access rules')
    void load()
  }

  const allowedCount = (data?.records ?? []).filter((r) => r.decision === 'allow').length

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Cookie className="w-3.5 h-3.5 text-primary" /> {t('Cookie access')}
          </h4>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {t('Choose which extensions and web apps you allow to read cookie names. Cookie values are never shared with extensions. Nothing is allowed until you approve it.')}
          </p>
        </div>
        {(data?.records.length ?? 0) > 0 && (
          <button
            onClick={() => void clearAll()}
            className="shrink-0 h-7 px-2.5 rounded-lg text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted border border-border flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" /> {t('Reset all')}
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-muted/30 border border-border text-[11px] text-muted-foreground">
        <Cookie className="w-3.5 h-3.5 shrink-0 text-primary" />
        <span>
          <strong className="text-foreground font-semibold">{allowedCount}</strong>{' '}
          {allowedCount === 1 ? 'extension or site is' : 'extensions and sites are'} currently allowed to read cookie
          names.
        </span>
      </div>

      <div className="flex items-center gap-2 px-3 h-8 rounded-lg bg-muted border border-border">
        <Search className="w-3.5 h-3.5 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('Search extensions or sites...')}
          className="flex-1 bg-transparent outline-none text-xs text-foreground placeholder:text-muted-foreground"
        />
      </div>

      {/* Extensions section */}
      <section className="space-y-2">
        <h5 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
          <Puzzle className="w-3.5 h-3.5" /> {t('Extensions')}
        </h5>
        {extensionRows.length === 0 ? (
          <div className="py-6 text-center rounded-xl border border-dashed border-border">
            <p className="text-xs text-muted-foreground">
              {query ? `No extension matches "${query}".` : t('No installed extension requests cookie access.')}
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {extensionRows.map(({ ext, decision }) => (
              <li key={ext.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/20">
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                  {ext.icon ? (
                    <img src={ext.icon} alt="" className="w-6 h-6 object-contain" />
                  ) : (
                    <Puzzle className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[13px] font-semibold text-foreground truncate">{ext.name}</p>
                    {ext.version && <span className="text-[10px] text-muted-foreground">v{ext.version}</span>}
                    {ext.builtin && (
                      <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-medium">
                        {t('Built-in')}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {t(
                      decision === 'allow'
                        ? 'Allowed to read cookie names (never values)'
                        : decision === 'block'
                          ? 'Blocked from reading cookies'
                          : 'Asks you before reading cookie names'
                    )}
                  </p>
                </div>
                <Select
                  aria-label={`Cookie access for ${ext.name}`}
                  size="xs"
                  value={decision}
                  onValueChange={(v) => void setExtensionDecision(ext, v)}
                  className="bg-background min-w-[6.25rem]"
                  valueClassName={
                    decision === 'allow'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : decision === 'block'
                        ? 'text-destructive'
                        : 'text-muted-foreground'
                  }
                  contentClassName="min-w-[7.5rem]"
                  options={[
                    { value: 'allow', label: t('Allow'), dotClassName: 'bg-emerald-500' },
                    { value: 'block', label: t('Block'), dotClassName: 'bg-destructive' },
                    { value: 'ask', label: t('Ask'), dotClassName: 'bg-muted-foreground/60' }
                  ]}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Web apps / Sites section */}
      <section className="space-y-2">
        <h5 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5" /> {t('Web apps & sites')}
        </h5>

        <form onSubmit={(e) => void addSiteRule(e)} className="flex items-center gap-2">
          <input
            value={newSite}
            onChange={(e) => setNewSite(e.target.value)}
            placeholder={t('Add site (e.g. example.com)')}
            className="flex-1 h-8 px-3 rounded-lg bg-muted border border-border text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/60"
          />
          <Select
            aria-label="Decision for new site"
            size="xs"
            value={newDecision}
            onValueChange={(v) => setNewDecision(v as 'allow' | 'block')}
            className="h-8 bg-background min-w-[6rem]"
            contentClassName="min-w-[7rem]"
            options={[
              { value: 'allow', label: t('Allow'), dotClassName: 'bg-emerald-500' },
              { value: 'block', label: t('Block'), dotClassName: 'bg-destructive' }
            ]}
          />
          <button
            type="submit"
            className="h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 flex items-center gap-1 shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> {t('Add')}
          </button>
        </form>

        {siteRows.length === 0 ? (
          <div className="py-6 text-center rounded-xl border border-dashed border-border">
            <p className="text-xs text-muted-foreground">
              {query ? `No site matches "${query}".` : t('No site-specific cookie access rules yet.')}
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {siteRows.map((row) => (
              <li key={row.key} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/20">
                <img
                  src={`${row.id}/favicon.ico`}
                  alt=""
                  className="w-4 h-4 rounded-sm shrink-0"
                  onError={(e) => ((e.target as HTMLImageElement).style.visibility = 'hidden')}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-foreground truncate">{row.name}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{row.id}</p>
                </div>
                <Select
                  aria-label={`Cookie access for ${row.name}`}
                  size="xs"
                  value={row.decision}
                  onValueChange={(v) => void setSiteDecision(row, v)}
                  className="bg-background min-w-[6.25rem]"
                  valueClassName={row.decision === 'allow' ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'}
                  contentClassName="min-w-[7.5rem]"
                  options={[
                    { value: 'allow', label: t('Allow'), dotClassName: 'bg-emerald-500' },
                    { value: 'block', label: t('Block'), dotClassName: 'bg-destructive' },
                    { value: 'ask', label: t('Remove'), dotClassName: 'bg-muted-foreground/60' }
                  ]}
                />
                <button
                  onClick={() => void setSiteDecision(row, 'ask')}
                  className="h-7 w-7 rounded-lg text-muted-foreground hover:text-destructive hover:bg-muted flex items-center justify-center shrink-0"
                  title={`Remove rule for ${row.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

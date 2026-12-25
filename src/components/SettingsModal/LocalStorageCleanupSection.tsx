import React, { useCallback, useEffect, useState } from 'react'
import {
  Cookie,
  Database,
  FileBarChart2,
  HardDrive,
  RefreshCw,
  Trash2
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/ipc'
import { useT } from '@/lib/i18n'
import type { StorageClearTarget, StorageUsageInfo } from '@/types/api'

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let idx = 0
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024
    idx++
  }
  const decimals = idx === 0 ? 0 : value >= 100 ? 0 : value >= 10 ? 1 : 2
  return `${value.toFixed(decimals)} ${units[idx]}`
}

interface CategoryConfig {
  id: StorageClearTarget
  title: string
  description: string
  actionLabel: string
  successMessage: string
  icon: React.ComponentType<{ className?: string }>
  iconClass: string
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: 'cache',
    title: 'Cache',
    description: 'HTTP disk cache, cached images, scripts, shader cache, and Cache Storage',
    actionLabel: 'Clear Cache',
    successMessage: 'Cache cleared',
    icon: HardDrive,
    iconClass: 'text-sky-600 dark:text-sky-400 bg-sky-500/10'
  },
  {
    id: 'report',
    title: 'Privacy Report',
    description: 'Saved daily and per-site blocked tracker, ad, and HTTPS upgrade counters',
    actionLabel: 'Clear Report',
    successMessage: 'Privacy report cleared',
    icon: FileBarChart2,
    iconClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
  },
  {
    id: 'session',
    title: 'Sessions & Site Storage',
    description: 'Site localStorage, IndexedDB, service workers, file storage, and auth cache',
    actionLabel: 'Clear Sessions',
    successMessage: 'Sessions and site storage cleared',
    icon: Database,
    iconClass: 'text-violet-600 dark:text-violet-400 bg-violet-500/10'
  },
  {
    id: 'cookies',
    title: 'Cookies',
    description: 'Website cookies across browsing profiles (signs you out of most sites)',
    actionLabel: 'Clear Cookies',
    successMessage: 'Cookies cleared',
    icon: Cookie,
    iconClass: 'text-amber-600 dark:text-amber-400 bg-amber-500/10'
  }
]

const ALL_TARGETS: StorageClearTarget[] = ['cache', 'report', 'session', 'cookies']

export const LocalStorageCleanupSection: React.FC = () => {
  const t = useT()
  const [usage, setUsage] = useState<StorageUsageInfo | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [clearingTarget, setClearingTarget] = useState<StorageClearTarget | 'all' | null>(null)
  const [confirmClearAll, setConfirmClearAll] = useState(false)

  const loadUsage = useCallback(async () => {
    setIsLoading(true)
    try {
      if (api.privacy?.getStorageUsage) {
        const next = await api.privacy.getStorageUsage()
        setUsage(next)
      }
    } catch {
      // Keep previous reading if measurement fails
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const fetchInitial = async (): Promise<void> => {
      try {
        if (!api.privacy?.getStorageUsage) return
        const next = await api.privacy.getStorageUsage()
        if (active) setUsage(next)
      } catch {
        // Keep previous reading if measurement fails
      }
    }
    void fetchInitial()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!confirmClearAll) return
    const timer = window.setTimeout(() => setConfirmClearAll(false), 5000)
    return () => window.clearTimeout(timer)
  }, [confirmClearAll])

  const handleClear = async (
    targets: StorageClearTarget[],
    key: StorageClearTarget | 'all',
    successMsg: string
  ): Promise<void> => {
    setClearingTarget(key)
    setConfirmClearAll(false)
    try {
      if (api.privacy?.clearStorage) {
        const res = await api.privacy.clearStorage(targets)
        if (res.usage) {
          setUsage(res.usage)
        } else {
          void loadUsage()
        }
        if (res.success) {
          toast.success(t(successMsg))
        } else {
          toast.error(t('Some local storage data could not be cleared'))
        }
        return
      }
      // Fallback if older bridge is present
      if (targets.includes('report') && targets.length === 1 && api.privacy?.resetReport) {
        await api.privacy.resetReport()
        toast.success(t(successMsg))
      } else if (api.privacy?.clearBrowsingData) {
        const res = await api.privacy.clearBrowsingData()
        if (res.success) toast.success(t(successMsg))
        else toast.error(t('Failed to clear local storage data'))
      }
    } catch {
      toast.error(t('Failed to clear local storage data'))
    } finally {
      setClearingTarget(null)
    }
  }

  const renderMeta = (id: StorageClearTarget): string => {
    if (!usage) return isLoading ? t('Calculating…') : '—'
    const entry = usage[id]
    const sizeText = formatBytes(entry.bytes)
    if (id === 'cookies' && typeof entry.count === 'number') {
      return `${sizeText} · ${entry.count.toLocaleString()} ${entry.count === 1 ? t('cookie') : t('cookies')}`
    }
    if (id === 'report') {
      const parts = [sizeText]
      if (typeof entry.count === 'number' && entry.count > 0) {
        parts.push(`${entry.count.toLocaleString()} ${t('events')}`)
      }
      if (typeof entry.sites === 'number' && entry.sites > 0) {
        parts.push(`${entry.sites.toLocaleString()} ${entry.sites === 1 ? t('site') : t('sites')}`)
      }
      return parts.join(' · ')
    }
    return sizeText
  }

  const busy = clearingTarget !== null

  return (
    <div className="pt-3 border-t border-border space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-foreground">
            {t('Local Storage & Browsing Data')}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {t('Free up disk space by clearing individual data types. Your settings, spaces, bookmarks, and saved passwords are never removed.')}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-medium text-muted-foreground tabular-nums px-2 py-1 rounded-md bg-muted/60 border border-border">
            {usage ? formatBytes(usage.totalBytes) : isLoading ? '…' : '—'}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadUsage()}
            disabled={isLoading || busy}
            className="h-7 w-7 p-0 cursor-pointer"
            title={t('Refresh storage usage')}
            aria-label={t('Refresh storage usage')}
          >
            <RefreshCw className={`w-3.5 h-3.5 text-muted-foreground ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <div className="rounded-xl bg-muted/30 border border-border divide-y divide-border overflow-hidden">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon
          const isThisClearing = clearingTarget === cat.id || clearingTarget === 'all'
          return (
            <div
              key={cat.id}
              className="p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${cat.iconClass}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-semibold text-foreground">{t(cat.title)}</p>
                    <span className="text-[10px] font-medium text-muted-foreground tabular-nums">
                      {renderMeta(cat.id)}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                    {t(cat.description)}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleClear([cat.id], cat.id, cat.successMessage)}
                disabled={busy}
                className="text-xs flex items-center gap-1.5 h-8 shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                <span>{isThisClearing ? t('Clearing...') : t(cat.actionLabel)}</span>
              </Button>
            </div>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-3 px-1">
        <p className="text-[11px] text-muted-foreground">
          {confirmClearAll
            ? t('Click again to clear cache, report, sessions, and cookies.')
            : t('Need to reclaim everything at once?')}
        </p>
        <div className="flex items-center gap-2 shrink-0">
          {confirmClearAll && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmClearAll(false)}
              disabled={busy}
              className="text-xs h-7 px-2.5 cursor-pointer"
            >
              {t('Cancel')}
            </Button>
          )}
          <Button
            variant={confirmClearAll ? 'destructive' : 'outline'}
            size="sm"
            onClick={() => {
              if (!confirmClearAll) {
                setConfirmClearAll(true)
                return
              }
              void handleClear(ALL_TARGETS, 'all', 'All local browsing data cleared')
            }}
            disabled={busy}
            className="text-xs flex items-center gap-1.5 h-7 px-3 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>
              {clearingTarget === 'all'
                ? t('Clearing...')
                : confirmClearAll
                  ? t('Confirm Clear All')
                  : t('Clear All Data')}
            </span>
          </Button>
        </div>
      </div>
    </div>
  )
}

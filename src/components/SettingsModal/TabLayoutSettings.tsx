import React from 'react'
import { ArrowUp, Star, Download, PictureInPicture2 } from 'lucide-react'
import { BrowserImportPanel } from './DataSyncPanels'
import { Switch } from '@/components/ui/switch'
import { Select } from '@/components/ui/select'
import { useSettings } from '@/hooks/useSettings'
import { useMiniPlayerStore } from '@/store/useMiniPlayerStore'
import { useT } from '@/lib/i18n'
import type { TabLayout, FavoritesBarMode } from '@/types/api'

const LAYOUTS: { id: TabLayout; label: string }[] = [
  { id: 'topbar', label: 'Horizon' },
  { id: 'sidebar', label: 'Rail' }
]

/** Mini window preview: tabs as a bar across the top, or as a column on the left */
const Preview: React.FC<{ layout: TabLayout; selected: boolean }> = ({ layout, selected }) => (
  <div
    className={`relative w-[88px] h-[58px] rounded-lg border-2 bg-background/60 transition-colors ${
      selected ? 'border-primary' : 'border-border group-hover:border-muted-foreground/60'
    }`}
  >
    {layout === 'topbar' ? (
      <div className={`absolute top-2 left-2 right-2 h-2 rounded-sm ${selected ? 'bg-primary/70' : 'bg-muted-foreground/40'}`} />
    ) : (
      <div className={`absolute top-2 bottom-2 left-2 w-4 rounded-sm ${selected ? 'bg-primary/70' : 'bg-muted-foreground/40'}`} />
    )}
  </div>
)

/** Settings → Tabs & Spaces: where tabs are shown and where new tabs go */
export const TabLayoutSettings: React.FC = () => {
  const t = useT()
  const { settings, updateSettings } = useSettings()
  const layout: TabLayout = settings?.tabLayout ?? 'sidebar'
  const onTop = !!settings?.newTabsOnTop
  const autoMiniPlayer = !!settings?.autoMiniPlayer

  return (
    <div className="space-y-2.5">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t('General')}</h4>
      <div className="rounded-2xl border border-border bg-muted/20 divide-y divide-border">
        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <div className="text-xs font-medium text-foreground">{t('Tab layout')}</div>
            <div className="text-[11px] text-muted-foreground mt-0.5">{t('Horizon lines tabs up across the top. Rail stacks them down the side.')}</div>
          </div>
          <div className="flex items-start gap-3" role="radiogroup" aria-label={t('Tab layout')}>
            {LAYOUTS.map((opt) => {
              const selected = layout === opt.id
              return (
                <button
                  key={opt.id}
                  role="radio"
                  aria-checked={selected}
                  onClick={() => void updateSettings({ tabLayout: opt.id })}
                  className="group flex flex-col items-center gap-2 cursor-pointer outline-none rounded-xl p-1 focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <span className={`text-[11px] font-medium ${selected ? 'text-foreground' : 'text-muted-foreground'}`}>{opt.label}</span>
                  <Preview layout={opt.id} selected={selected} />
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      selected ? 'border-primary' : 'border-muted-foreground/60'
                    }`}
                  >
                    {selected && <span className="w-2 h-2 rounded-full bg-primary" />}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 p-4 cursor-pointer">
          <div className="flex items-center gap-3">
            <ArrowUp className="w-4 h-4 text-muted-foreground shrink-0" />
            <div>
              <div className="text-xs font-medium text-foreground">
                {t(layout === 'topbar' ? 'Add new tabs to the start' : 'Add new tabs to the top')}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                {t('New tabs open first (after pinned tabs) instead of at the end of the tab list. Links from a page still open next to it.')}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] text-muted-foreground w-6 text-right">{t(onTop ? 'On' : 'Off')}</span>
            <Switch checked={onTop} onCheckedChange={(v) => void updateSettings({ newTabsOnTop: v })} aria-label={t('Add new tabs to the top')} />
          </div>
        </label>

        <label className="flex items-center justify-between gap-4 p-4 cursor-pointer">
          <div className="flex items-center gap-3">
            <PictureInPicture2 className="w-4 h-4 text-muted-foreground shrink-0" />
            <div>
              <div className="text-xs font-medium text-foreground">
                {t('Auto floating video mini-player')}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                {t('Automatically pop playing videos into a floating mini-player when switching tabs or minimizing the browser.')}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] text-muted-foreground w-6 text-right">{t(autoMiniPlayer ? 'On' : 'Off')}</span>
            <Switch
              checked={autoMiniPlayer}
              onCheckedChange={(v) => {
                void updateSettings({ autoMiniPlayer: v })
                if (!v) useMiniPlayerStore.getState().closeMiniPlayer()
              }}
              aria-label={t('Auto floating video mini-player')}
            />
          </div>
        </label>

        <div className="flex items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3">
            <Star className="w-4 h-4 text-muted-foreground shrink-0" />
            <div>
              <div className="text-xs font-medium text-foreground">{t('Show favorites bar')}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Your favorites under the address bar. Toggle with Ctrl+Shift+B.</div>
            </div>
          </div>
          <Select
            aria-label={t('Show favorites bar')}
            value={settings?.favoritesBar ?? 'always'}
            onValueChange={(v) => void updateSettings({ favoritesBar: v as FavoritesBarMode })}
            className="w-[180px]"
            options={[
              { value: 'always', label: t('Always') },
              { value: 'never', label: t('Never') },
              { value: 'new-tab', label: t('Only on new tabs') }
            ]}
          />
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <Download className="w-4 h-4 text-muted-foreground shrink-0" />
            <div>
              <div className="text-xs font-medium text-foreground">{t('Import favorites')}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                Bring favorites from Chrome, Edge, Brave, Firefox and others. Their bookmarks bar fills your favorites bar.
              </div>
            </div>
          </div>
          <BrowserImportPanel />
        </div>
      </div>
    </div>
  )
}

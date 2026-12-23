import { Check, ChevronDown, PanelLeft, PanelTop, Plus, Settings, SlidersHorizontal, UserRound } from 'lucide-react'
import { useSettings } from '@/hooks/useSettings'
import { isMainWindow } from '@/lib/extraWindow'
import type { Space } from '@/types/api'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

const menuItem = 'text-xs rounded-lg cursor-pointer gap-2'
const emit = (name: string, detail?: unknown) => window.dispatchEvent(new CustomEvent(name, { detail }))

interface SpaceMenuProps {
  spaces: Space[]
  activeSpace: Space | null
  setActive: (id: string) => Promise<Space>
}

export function SpaceMenu({ spaces, activeSpace, setActive }: SpaceMenuProps) {
  const { settings, updateSettings } = useSettings()
  const topBar = settings?.tabLayout === 'topbar'
  const LayoutIcon = topBar ? PanelLeft : PanelTop

  if (!isMainWindow) {
    return (
      <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-muted border border-border shrink-0 max-w-[110px]">
        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: activeSpace?.color || '#6366f1' }} />
        <span className="text-xs font-normal text-foreground truncate">{activeSpace?.name || 'Personal'}</span>
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`items-center gap-1.5 shrink-0 text-foreground transition-colors cursor-pointer ${
            topBar
              ? 'flex h-6 pl-2 pr-1.5 rounded-md hover:bg-background/50 text-[11.5px]'
              : 'hidden sm:flex px-2 py-0.5 rounded-full bg-muted hover:bg-muted/70 border border-border text-xs'
          }`}
          title="Switch space"
        >
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: activeSpace?.color || '#6366f1' }} />
          <span className="font-normal truncate max-w-[120px]">{activeSpace?.name || 'Personal'}</span>
          {activeSpace?.isolated && <UserRound className="w-3 h-3 text-primary shrink-0" />}
          <ChevronDown className="w-3 h-3 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={6} className="w-56 rounded-xl p-1">
        {spaces.map((space) => (
          <DropdownMenuItem key={space.id} onClick={() => void setActive(space.id)} className={menuItem}>
            <span className="w-4 flex justify-center">
              {space.id === activeSpace?.id ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: space.color }} />
              )}
            </span>
            <span className="flex-1 truncate">{space.name}</span>
            {space.isolated && <UserRound className="w-3 h-3 text-primary" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem onClick={() => emit('tct:new-space')} className={menuItem}>
          <span className="w-4 flex justify-center">
            <Plus className="w-3.5 h-3.5" />
          </span>
          New space…
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => emit('open-settings', { tab: 'tabs' })} className={menuItem}>
          <span className="w-4 flex justify-center">
            <Settings className="w-3.5 h-3.5" />
          </span>
          Space settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => emit('open-settings')} className={menuItem}>
          <span className="w-4 flex justify-center">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </span>
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => void updateSettings({ tabLayout: topBar ? 'sidebar' : 'topbar' })} className={menuItem}>
          <span className="w-4 flex justify-center">
            <LayoutIcon className="w-3.5 h-3.5" />
          </span>
          {topBar ? 'Switch to Rail (side tabs)' : 'Switch to Horizon (top tabs)'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

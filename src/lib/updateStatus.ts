import { BRAND } from '@shared/brand'
import type { UpdatePhase, UpdateState } from '@/types/essentials'

const VISIBLE_PHASES = new Set<UpdatePhase>(['available', 'downloading', 'ready'])

export interface UpdateButtonMeta {
  visible: boolean
  phase: UpdatePhase | 'idle'
  label: string
  ariaLabel: string
  versionLabel: string | null
  percent: number | null
  canInstall: boolean
}

/** True when a newer release has been detected, is downloading, or is ready to install. */
export function isUpdateVisiblePhase(phase: UpdatePhase | null | undefined): boolean {
  return !!phase && VISIBLE_PHASES.has(phase)
}

/** Normalizes a release version to `vX.Y.Z` (returns null when blank). */
export function formatUpdateVersion(version?: string | null): string | null {
  const trimmed = version?.trim()
  if (!trimmed) return null
  return trimmed.startsWith('v') ? trimmed : `v${trimmed}`
}

/** Builds the GitHub Release page URL for a version, falling back to the latest release. */
export function getReleaseNotesUrl(version?: string | null): string {
  const tag = formatUpdateVersion(version)
  return tag ? `${BRAND.homepage}/releases/tag/${encodeURIComponent(tag)}` : `${BRAND.homepage}/releases/latest`
}

/** Human-readable status text shared by the top-bar update popover and Settings > About. */
export function updateStatusDescription(state: UpdateState | null): string {
  switch (state?.phase) {
    case 'unsupported':
      return state.reason ?? 'This version does not update itself'
    case 'checking':
      return 'Checking for updates…'
    case 'available':
      return `Version ${state.version ?? ''} found`.replace(/\s+/, ' ').trim()
    case 'downloading':
      return `Downloading ${state.version ?? 'the update'}… ${Math.max(0, Math.min(100, Math.round(state.percent ?? 0)))}%`
    case 'ready':
      return state.version ? `Version ${state.version} is ready to install` : 'Update is ready to install'
    case 'none':
      return 'You have the latest version'
    case 'error':
      return state.error ?? 'The update check failed'
    default:
      return 'Not checked yet'
  }
}

/** Derives presentation state for the top-bar Brave-style update pill button. */
export function getUpdateButtonMeta(state: UpdateState | null | undefined): UpdateButtonMeta {
  if (!state || !isUpdateVisiblePhase(state.phase)) {
    return {
      visible: false,
      phase: state?.phase ?? 'idle',
      label: 'Update',
      ariaLabel: 'Update',
      versionLabel: null,
      percent: null,
      canInstall: false
    }
  }

  const versionLabel = formatUpdateVersion(state.version)
  const percent =
    state.phase === 'downloading' && typeof state.percent === 'number' && Number.isFinite(state.percent)
      ? Math.max(0, Math.min(100, Math.round(state.percent)))
      : null

  if (state.phase === 'ready') {
    return {
      visible: true,
      phase: 'ready',
      label: 'Update',
      ariaLabel: versionLabel ? `Update ready: ${versionLabel}. Click to restart and update` : 'Update ready. Click to restart and update',
      versionLabel,
      percent: 100,
      canInstall: true
    }
  }

  if (state.phase === 'downloading') {
    return {
      visible: true,
      phase: 'downloading',
      label: percent !== null ? `Updating ${percent}%` : 'Updating…',
      ariaLabel: versionLabel
        ? `Downloading update ${versionLabel}${percent !== null ? ` (${percent}%)` : ''}`
        : `Downloading update${percent !== null ? ` (${percent}%)` : ''}`,
      versionLabel,
      percent,
      canInstall: false
    }
  }

  return {
    visible: true,
    phase: 'available',
    label: 'Update',
    ariaLabel: versionLabel ? `New version available: ${versionLabel}` : 'New version available',
    versionLabel,
    percent: null,
    canInstall: false
  }
}

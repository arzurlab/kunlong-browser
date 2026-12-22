import { SETTINGS_WINDOW_QUERY, isSettingsTabId, type SettingsTabId } from '@shared/settingsWindow'

const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()

/** True when this renderer is running inside the standalone Settings window */
export const isSettingsWindow = params.get('window') === SETTINGS_WINDOW_QUERY

const rawTab = params.get('tab')
export const initialSettingsTab: SettingsTabId = isSettingsTabId(rawTab) ? rawTab : 'appearance'

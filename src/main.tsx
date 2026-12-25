import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { browserFonts, resolveBrowserFont } from '@shared/browserFonts'
import { APP_ICON_SRC, preloadAppIcons, useAppIconId } from './lib/appIcons'
import { useBrowserStore } from './store/useBrowserStore'
import { SettingsStandaloneApp } from './components/SettingsModal/SettingsStandaloneApp'
import { isSettingsWindow } from './lib/settingsWindow'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/jetbrains-mono/index.css'
import '@fontsource-variable/lora/index.css'
import '@fontsource-variable/noto-sans-khmer/index.css'
import '@fontsource-variable/nunito/index.css'
import '@fontsource-variable/roboto/index.css'
import '@fontsource-variable/source-serif-4/index.css'
import './styles/globals.css'

/**
 * Without a boundary, any render error unmounts the whole UI and leaves a black window.
 * Show the error (so it can be reported) and let the user reload the UI.
 */
class RootErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[UI crash]', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div style={{ padding: 32, fontFamily: 'system-ui, sans-serif', color: '#e4e4e7', background: '#09090b', height: '100%' }}>
        <h2 style={{ fontSize: 16, marginBottom: 8 }}>Something went wrong in the browser UI</h2>
        <pre style={{ fontSize: 12, whiteSpace: 'pre-wrap', color: '#f87171', marginBottom: 16 }}>
          {String(this.state.error?.stack || this.state.error)}
        </pre>
        <button
          onClick={() => location.reload()}
          style={{ padding: '6px 14px', borderRadius: 8, background: '#6366f1', color: 'white', border: 'none', cursor: 'pointer' }}
        >
          Reload UI
        </button>
      </div>
    )
  }
}

function BrowserTypography() {
  const font = useBrowserStore((state) => resolveBrowserFont(state.settings?.browserFont))
  React.useLayoutEffect(() => {
    document.documentElement.style.setProperty('--browser-font', browserFonts[font].family)
  }, [font])
  return null
}

function AppIconSync() {
  const iconId = useAppIconId()
  React.useEffect(() => {
    preloadAppIcons()
    const href = APP_ICON_SRC[iconId]
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      link.type = 'image/png'
      document.head.appendChild(link)
    }
    if (link.href !== href) link.href = href
  }, [iconId])
  return null
}

const rootElement = document.getElementById('root')

if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <RootErrorBoundary>
        <BrowserTypography />
        <AppIconSync />
        {isSettingsWindow ? <SettingsStandaloneApp /> : <App />}
      </RootErrorBoundary>
    </React.StrictMode>
  )
}

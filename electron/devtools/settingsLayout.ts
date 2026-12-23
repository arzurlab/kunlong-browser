/** Runs only in Electron's DevTools frontend. Settings and its tab strip use separate shadow roots. */
export function installSettingsLayout(): void {
  const apply = (): void => {
    for (const layer of document.body.children) {
      const root = layer.shadowRoot?.querySelector('.widget > .vbox')?.shadowRoot
      const tabs = root?.querySelector('.settings-window-main .tabbed-pane')?.shadowRoot
      if (!root || !tabs || tabs.querySelector('[data-kunlong-layout]')) continue
      const style = document.createElement('style')
      style.dataset.kunlongLayout = ''
      style.textContent = `
        @media (max-width: 640px) {
          .vertical-tab-layout .tabbed-pane-header { width: 148px !important; }
          .vertical-tab-layout .tabbed-pane-header-tabs, .vertical-tab-layout .tabbed-pane-header-tab { max-width: 100% !important; }
          .tabbed-pane-header-tab { padding-inline: 8px !important; }
        }
        @media (max-width: 520px) {
          .widget.tabbed-pane-shadow.vertical-tab-layout {
            display: grid !important;
            grid-template-rows: auto minmax(0, 1fr);
            grid-template-columns: minmax(0, 1fr);
          }
          .vertical-tab-layout .tabbed-pane-header {
            width: 100% !important;
            height: auto !important;
            max-height: 38vh;
            overflow-y: auto !important;
          }
          .settings-window-label-element { display: none !important; }
          .vertical-tab-layout .tabbed-pane-content { padding-top: 0 !important; }
          .tabbed-pane-header-contents {
            flex: none !important;
            overflow-x: auto !important;
            max-width: calc(100% - 36px) !important;
            scrollbar-width: thin;
          }
          .tabbed-pane-header-tabs {
            flex-direction: row !important;
            width: 100% !important; flex-wrap: wrap !important;
            padding: 2px 4px !important; margin: 0 !important;
          }
          .tabbed-pane-header-tab { width: auto !important; flex: none !important; border-radius: 14px !important; }
          .tabbed-pane-header-tab-icon { display: none !important; }
        }
      `
      tabs.append(style)
      const content = document.createElement('style')
      content.textContent = `
        @media (max-width: 640px) {
          .settings-card-container-wrapper { padding: 4px !important; }
          .settings-multicolumn-card-container { display: flex !important; flex-direction: column !important; gap: 8px; }
          /* Chromium uses this token for the 320px minimum inside each card. */
          .settings-multicolumn-card-container devtools-card { --sys-size-31: 0px; }
          .settings-multicolumn-card-container devtools-card > div {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            box-sizing: border-box;
          }
          .settings-select { grid-template-columns: minmax(0, 1fr) !important; }
          .settings-select select { width: 100% !important; max-width: 100% !important; margin-inline: 0 !important; }
        }
      `
      root.append(content)
    }
  }
  // Chromium adds a new top-level layer when Settings opens.
  new MutationObserver(() => requestAnimationFrame(apply)).observe(document.body, { childList: true })
  apply()
}

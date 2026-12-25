/**
 * Minimalist default scrollbar CSS injected into browsing `<webview>` tabs.
 *
 * Important Chromium 121+ behavior:
 * Setting `scrollbar-width` or `scrollbar-color` to a non-`auto` value disables
 * `::-webkit-scrollbar*` pseudo-elements on that element. Putting those standard
 * properties on `*` (especially with `!important`) breaks websites that hide
 * scrollbars via `.no-scrollbar::-webkit-scrollbar { display: none; }`.
 *
 * Injecting the scrollbar rules in `cssOrigin: 'user'` without `!important`
 * ensures Kunlong's sleek scrollbar is only a default: any page rule (including
 * `.no-scrollbar::-webkit-scrollbar { display: none }` or `scrollbar-width: none`)
 * overrides it cleanly.
 */
export const OVERSCROLL_GUARD_CSS = `
  /* Horizontal only (blocks swipe-back). Vertical 'overscroll-behavior: none' on the root
     breaks mouse-wheel scrolling on many sites (verified on duckduckgo.com). Pull-to-refresh
     is already disabled via Chromium switches. */
  html, body {
    overscroll-behavior-x: none !important;
  }
`

export const CUSTOM_SCROLLBAR_CSS = `
  @supports not selector(::-webkit-scrollbar) {
    :root, html, body, * {
      scrollbar-width: thin;
      scrollbar-color: rgba(130, 130, 150, 0.4) transparent;
    }
  }
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  ::-webkit-scrollbar-track {
    background: transparent;
  }
  ::-webkit-scrollbar-thumb {
    background: rgba(130, 130, 150, 0.4);
    border-radius: 9999px;
    border: 1px solid transparent;
    background-clip: padding-box;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: rgba(150, 150, 180, 0.7);
  }
  ::-webkit-scrollbar-corner {
    background: transparent;
  }
  ::-webkit-scrollbar-button {
    display: none;
    width: 0;
    height: 0;
  }
`

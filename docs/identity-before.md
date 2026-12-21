# Browser Identity Diagnostic — Before Fixes

Captured on: `2026-12-21T01:47:08.949Z` (Windows 11 x64, Windows NT `10.0` / UA-CH `platformVersion: "19.0.0"`)

## 1. Electron & Chromium Version Audit (`package.json`)

- **Configured in `package.json`**: `"electron": "^45.3.4"`
- **Installed in `node_modules/electron`**: `45.3.4`
- **Bundled Chromium version (`process.versions.chrome`)**: `156.0.8078.100`
- **Bundled Node.js / V8**: Node `24.22.3`, V8 `15.6.75.57-electron.0`
- **Latest stable Electron (`npm view electron version`)**: `45.8.2`
- **Version gap**: **0 major versions behind** (5 minor/patch versions behind within the current Electron 45 stable release line).

## 2. Window, Tab & Popup Creation Sites (`webPreferences` & `partition`)

| Location | Construct | Purpose | Partition / Session | `webPreferences` |
|---|---|---|---|---|
| `electron/windows/mainWindow.ts:44` | `new BrowserWindow` | Browser UI shell (main, private, extra windows) | `session.defaultSession` | `preload`, `contextIsolation: true`, `nodeIntegration: false`, `nodeIntegrationInWorker: false`, `sandbox: true`, `webviewTag: true`, `webSecurity: true`, `allowRunningInsecureContent: false`, `spellcheck: false`, `backgroundThrottling: true` |
| `src/components/WebView/WebViewContainer.tsx:1098` + `electron/main.ts:732` | `<webview>` + `will-attach-webview` | Web browsing tabs | `'persist:browser-tabs'` (normal), `'private-tabs'` (private), or `'persist:space-<id>'` (isolated space) — **not `'persist:main'`** | `contextIsolation: true`, `nodeIntegration: false`, `nodeIntegrationInWorker: false`, `nodeIntegrationInSubFrames: false`, `sandbox: true`, `webSecurity: true`, `allowRunningInsecureContent: false`, `webviewTag: false`, `experimentalFeatures: false` (preload stripped; session frame preload `out/preload/page.js` registered via `ses.registerPreloadScript`) |
| `src/components/Essentials/PeekOverlay.tsx:77` | `<webview>` | Floating Peek link preview | `'persist:browser-tabs'` or `'private-tabs'` | Sanitized by `will-attach-webview` in `electron/main.ts:732`; `allowpopups=false` |
| `electron/main.ts:905` | `contents.setWindowOpenHandler` | OAuth / `window.open` popups from `<webview>` tabs | `partition: contentsPartition` (inherits opener tab partition) | `nodeIntegration: false`, `nodeIntegrationInWorker: false`, `contextIsolation: true`, `sandbox: true`, `webSecurity: true`, `allowRunningInsecureContent: false` |
| `electron/security.ts:827` | `contents.setWindowOpenHandler` | Nested popups opened from OAuth/popup windows | `session: contents.session` | `nodeIntegration: false`, `nodeIntegrationInWorker: false`, `contextIsolation: true`, `sandbox: true`, `webSecurity: true`, `allowRunningInsecureContent: false` |
| `electron/security.ts:759` | `wc.setWindowOpenHandler` | UI shell `window.open` guard | N/A (`action: 'deny'`, delegates `http(s)` to `shell.openExternal`) | N/A |
| `electron/main.ts:772` | `contents.setWindowOpenHandler` | Baseline window popup blocker | N/A (`action: 'deny'`) | N/A |
| `electron/security.ts:904` | `new WebContentsView` | `createSecureWebContentsView` helper | `'persist:browser-tabs'` | `nodeIntegration: false`, `nodeIntegrationInWorker: false`, `contextIsolation: true`, `sandbox: true`, `webSecurity: true`, `allowRunningInsecureContent: false` |
| `electron/devtools/devtoolsManager.ts:78` | `new WebContentsView` | Docked DevTools pane | `session.defaultSession` | `contextIsolation: true`, `nodeIntegration: false`, `nodeIntegrationInWorker: false`, `sandbox: true`, `webSecurity: true`, `allowRunningInsecureContent: false` |
| `electron/devtools/devtoolsManager.ts:249` | `new BrowserWindow` | Detached DevTools window | `session.defaultSession` | `nodeIntegration: false`, `contextIsolation: true` (missing explicit `sandbox: true`) |
| `electron/extensions.ts:271` | `new BrowserWindow` | Hidden 1×1 MV3 extension action helper | `session: ses` (tab's session) | `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false` |
| `electron/smart/smartService.ts:309` | `new BrowserWindow` | Hidden Smart Tools page watcher | `session.fromPartition(partition)` | `nodeIntegration: false`, `nodeIntegrationInWorker: false`, `contextIsolation: true`, `sandbox: true`, `webSecurity: true`, `allowRunningInsecureContent: false` |

## 3. Codebase Keyword Audit

- **`setUserAgent`**: `electron/main.ts` lines `595`, `596`, `689`, `697`, `728`.
- **`userAgentFallback`**: `electron/userAgent.ts` lines `97`, `104`.
- **`commandLine.appendSwitch`**: `electron/main.ts` lines `83`, `87-90`, `93-96`, `99-105`, `109`, `121-122`, `138-140`, `151-152`, `161-163`, `173`. Note: `disable-blink-features=AutomationControlled` is **missing**, while Puppeteer-style background flags (`disable-breakpad`, `disable-component-update`, `disable-domain-reliability`, `disable-sync`, `disable-background-networking`, `disable-client-side-phishing-detection`, `disable-default-apps`) are appended unconditionally.
- **`enable-automation`**: None in application source.
- **`remote-debugging-port`**: Only in Linux CI smoke script `build/verify-linux.sh:27` (not guarded/blocked in production main process).
- **`webdriver` / `puppeteer` / `playwright` / `selenium`**: None.
- **`nodeIntegration`**: `false` across all `BrowserWindow`, `WebContentsView`, and `will-attach-webview` configurations.
- **`webviewTag`**: `true` on the UI `BrowserWindow` (`electron/windows/mainWindow.ts:63`), `false` inside guest webviews (`electron/main.ts:752`).

## 4. Raw "Before" Output from Live App Run

### A. Outgoing HTTP Headers (`https://httpbin.org/headers`)

```json
{
  "headers": {
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/jxl,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    "Accept-Encoding": "gzip, deflate, br, zstd",
    "Accept-Language": "en-US",
    "Dnt": "1",
    "Host": "httpbin.org",
    "Priority": "u=0, i",
    "Sec-Ch-Ua": "\"Chromium\";v=\"156\", \"Google Chrome\";v=\"156\", \"Not_A Brand\";v=\"24\"",
    "Sec-Ch-Ua-Mobile": "?0",
    "Sec-Ch-Ua-Platform": "\"Windows\"",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "Sec-Gpc": "1",
    "Upgrade-Insecure-Requests": "1",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36"
  }
}
```

### B. Outgoing HTTP Headers on `POST https://accounts.google.com/v3/signin/_/AccountsSignInUi/browserinfo` (after Google sent `Accept-CH`)

Google responded to `GET /v3/signin/identifier` with:
```http
Accept-CH: Sec-CH-UA-Arch, Sec-CH-UA-Bitness, Sec-CH-UA-Full-Version, Sec-CH-UA-Full-Version-List, Sec-CH-UA-Model, Sec-CH-UA-WoW64, Sec-CH-UA-Form-Factors, Sec-CH-UA-Platform, Sec-CH-UA-Platform-Version
```

Kunlong subsequently sent to `/v3/signin/_/AccountsSignInUi/browserinfo` and `/batchexecute`:
```json
{
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36",
  "Accept-Language": "en-US",
  "sec-ch-ua": "\"Chromium\";v=\"156\", \"Google Chrome\";v=\"156\", \"Not_A Brand\";v=\"24\"",
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": "\"Windows\""
}
```
*(All 7 high-entropy `Sec-CH-UA-*` headers requested via `Accept-CH` were missing because `setUserAgent()` suppresses Chromium's native UA-CH `Accept-CH` pipeline, and `electron/userAgent.ts` only set `sec-ch-ua-full-version-list` if Chromium had already populated it.)*

Submitting an identifier on `https://accounts.google.com/v3/signin/identifier` immediately redirected to:
`https://accounts.google.com/v3/signin/rejected?...&rhlk=le&rrk=46` (`"Couldn't sign you in — This browser or app may not be secure."`).

### C. JavaScript Runtime Signals (`https://example.com/`)

```json
{
  "navigator.userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36",
  "navigator.userAgentData.brands": [
    { "brand": "Chromium", "version": "156" },
    { "brand": "Google Chrome", "version": "156" },
    { "brand": "Not:A-Brand", "version": "8" }
  ],
  "navigator.userAgentData.getHighEntropyValues(['fullVersionList','platform','platformVersion'])": {
    "brands": [
      { "brand": "Chromium", "version": "156" },
      { "brand": "Google Chrome", "version": "156" },
      { "brand": "Not:A-Brand", "version": "8" }
    ],
    "fullVersionList": [
      { "brand": "Chromium", "version": "156.0.8078.100" },
      { "brand": "Google Chrome", "version": "156.0.8078.100" },
      { "brand": "Not:A-Brand", "version": "8.0.0.0" }
    ],
    "mobile": false,
    "platform": "Windows",
    "platformVersion": "19.0.0"
  },
  "navigator.webdriver": false,
  "typeof window.chrome": "object",
  "Object.keys(window.chrome)": [],
  "navigator.languages": ["en-US", "km"],
  "navigator.plugins.length": 5,
  "NavigatorUAData.prototype.brands.get.toString()": "function () { [native code] }",
  "NavigatorUAData.prototype.getHighEntropyValues.toString()": "function () { [native code] }"
}
```

## 5. Signal Comparison Table (Before Fixes)

| Signal | My Value (Before) | Real Chrome 156 Value (Windows 11 x64) | Mismatch? |
|---|---|---|---|
| HTTP `User-Agent` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36` | No |
| JS `navigator.userAgent` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36` | No |
| HTTP `sec-ch-ua` | `"Chromium";v="156", "Google Chrome";v="156", "Not_A Brand";v="24"` | `"Not:A-Brand";v="8", "Chromium";v="156", "Google Chrome";v="156"` | **YES** (hardcoded `"Not_A Brand";v="24"` disagrees with Chromium 156 GREASE `"Not:A-Brand";v="8"` AND disagrees with JS `navigator.userAgentData.brands`) |
| JS `navigator.userAgentData.brands` | `[{"brand":"Chromium","version":"156"}, {"brand":"Google Chrome","version":"156"}, {"brand":"Not:A-Brand","version":"8"}]` | `[{"brand":"Not:A-Brand","version":"8"}, {"brand":"Chromium","version":"156"}, {"brand":"Google Chrome","version":"156"}]` | **YES** (disagrees with HTTP `sec-ch-ua` header `"Not_A Brand";v="24"` and wrong Chromium 156 GREASE permutation order) |
| HTTP `sec-ch-ua-full-version-list` & high-entropy `Sec-CH-UA-*` after `Accept-CH` | *(Omitted completely on `/browserinfo` & `/batchexecute`)* | `"Not:A-Brand";v="8.0.0.0", "Chromium";v="156.0.8078.100", "Google Chrome";v="156.0.8078.100"` + `arch`, `bitness`, `full-version`, `model`, `platform-version`, `wow64`, `form-factors` | **YES** (`setUserAgent()` suppressed Chromium's `Accept-CH` headers) |
| JS `getHighEntropyValues(['fullVersionList','platform','platformVersion'])` | `fullVersionList`: `156.0.8078.100` + `Not:A-Brand 8.0.0.0`, `platform`: `"Windows"`, `platformVersion`: `"19.0.0"` | `fullVersionList`: `Not:A-Brand 8.0.0.0`, `Chromium 156.0.8078.100`, `Google Chrome 156.0.8078.100`, `platform`: `"Windows"`, `platformVersion`: `"19.0.0"` | **YES** (brand order & disagreement with missing/mismatched HTTP headers) |
| `NavigatorUAData` getter/method `.toString()` | `"function () { [native code] }"` (nameless V8 `Proxy` signature) | `"function get brands() { [native code] }"` / `"function getHighEntropyValues() { [native code] }"` | **YES** (V8 `Proxy` wrapper exposed nameless `toString()` tamper signature) |
| `navigator.webdriver` | `false` (but `AutomationControlled` Blink feature not explicitly disabled) | `false` | Minor (`disable-blink-features=AutomationControlled` missing) |
| `typeof window.chrome` | `"object"` (`{}`) | `"object"` (`{ app, csi, loadTimes, runtime }`) | Partial (object present, Chrome-proprietary keys absent in Electron) |
| `navigator.languages` vs HTTP `Accept-Language` | JS: `["en-US", "km"]` vs HTTP: `"en-US"` | JS: `["en-US", "km"]` vs HTTP: `"en-US,en;q=0.9,km;q=0.8"` | **YES** (header omits secondary locales / `q` weights) |
| `navigator.plugins.length` | `5` (standard Chromium PDF viewer plugins) | `5` | No |
| Default browsing partition | `'persist:browser-tabs'` | Persistent profile (`'persist:main'` requested) | **YES** (uses `'persist:browser-tabs'` instead of `'persist:main'`) |
| Main-world / extension script injection on `accounts.google.com` | `WebViewContainer` injects `window.__tct_link_handler_installed`, `PROGRESS_SCRIPT`, `PAGE_TEXT_SCRIPT`; `tct-responsive` extension injects content script; `pagePreload` wraps `PublicKeyCredential` & `window.alert/confirm/prompt` in `Proxy` | None | **YES** (modifies globals & WebAuthn prototypes on sign-in pages) |

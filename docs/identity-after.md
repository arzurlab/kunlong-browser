# Browser Identity Verification — After Fixes

Captured on: `2026-12-21T02:14:00.673Z` (Windows 11 x64, Electron `45.3.4`, Chromium `156.0.8078.100`)

## 1. Raw "After" Output from Live App Run

### A. Outgoing HTTP Headers (`https://httpbin.org/headers`)

```json
{
  "headers": {
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/jxl,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    "Accept-Encoding": "gzip, deflate, br, zstd",
    "Accept-Language": "en-US,en;q=0.9,km;q=0.8",
    "Dnt": "1",
    "Host": "httpbin.org",
    "Priority": "u=0, i",
    "Sec-Ch-Ua": "\"Not:A-Brand\";v=\"8\", \"Chromium\";v=\"156\", \"Google Chrome\";v=\"156\"",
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

### B. Outgoing HTTP Headers on `POST https://accounts.google.com/v3/signin/_/AccountsSignInUi/browserinfo` (after `Accept-CH` Negotiation)

After `accounts.google.com` responded with `Accept-CH: Sec-CH-UA-Arch, Sec-CH-UA-Bitness, Sec-CH-UA-Full-Version, Sec-CH-UA-Full-Version-List, Sec-CH-UA-Model, Sec-CH-UA-WoW64, Sec-CH-UA-Form-Factors, Sec-CH-UA-Platform, Sec-CH-UA-Platform-Version`, Kunlong sent on `/_/bscframe`, `/batchexecute`, and `/v3/signin/_/AccountsSignInUi/browserinfo`:

```json
{
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36",
  "Accept-Language": "en-US,en;q=0.9,km;q=0.8",
  "sec-ch-ua": "\"Not:A-Brand\";v=\"8\", \"Chromium\";v=\"156\", \"Google Chrome\";v=\"156\"",
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": "\"Windows\"",
  "sec-ch-ua-full-version-list": "\"Not:A-Brand\";v=\"8.0.0.0\", \"Chromium\";v=\"156.0.8078.100\", \"Google Chrome\";v=\"156.0.8078.100\"",
  "sec-ch-ua-full-version": "\"156.0.8078.100\"",
  "sec-ch-ua-platform-version": "\"19.0.0\"",
  "sec-ch-ua-arch": "\"x86\"",
  "sec-ch-ua-bitness": "\"64\"",
  "sec-ch-ua-model": "\"\"",
  "sec-ch-ua-wow64": "?0",
  "sec-ch-ua-form-factors": "\"Desktop\""
}
```

### C. JavaScript Runtime Signals (`https://example.com/`)

```json
{
  "navigator.userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36",
  "navigator.userAgentData.brands": [
    { "brand": "Not:A-Brand", "version": "8" },
    { "brand": "Chromium", "version": "156" },
    { "brand": "Google Chrome", "version": "156" }
  ],
  "navigator.userAgentData.getHighEntropyValues(['fullVersionList','platform','platformVersion',...])": {
    "architecture": "x86",
    "bitness": "64",
    "brands": [
      { "brand": "Not:A-Brand", "version": "8" },
      { "brand": "Chromium", "version": "156" },
      { "brand": "Google Chrome", "version": "156" }
    ],
    "formFactors": ["Desktop"],
    "fullVersionList": [
      { "brand": "Not:A-Brand", "version": "8.0.0.0" },
      { "brand": "Chromium", "version": "156.0.8078.100" },
      { "brand": "Google Chrome", "version": "156.0.8078.100" }
    ],
    "mobile": false,
    "model": "",
    "platform": "Windows",
    "platformVersion": "19.0.0",
    "uaFullVersion": "156.0.8078.100",
    "wow64": false
  },
  "navigator.webdriver": false,
  "typeof window.chrome": "object",
  "navigator.languages": ["en-US", "km"],
  "navigator.plugins.length": 5,
  "brandsGetterName": "get brands",
  "hevMethodName": "getHighEntropyValues",
  "hasNodeProcess": false,
  "hasRequire": false,
  "hasWindowApi": false
}
```

### D. Session Persistence (`persist:main`) & Clean Profile Verification

1. **Persistent Session Storage Path**:
   - `session.isPersistent()` = `true`
   - Disk path: `<userData>/Partitions/main` (partition `'persist:main'`)
2. **Cookie & Storage Survival Across Full App Restart**:
   - **Run 1**: Set JS cookie `kunlong_js_persist=survives_restart` (`SameSite=Lax; Secure; max-age=86400`), `HttpOnly` session cookie `kunlong_session_persist=verified_1`, and `localStorage['kunlong_persist_test'] = 'persisted_across_restart'` on `https://example.com/`, then quit the app.
   - **Run 2 (after restart)**:
     - `session.cookies.get({ url: 'https://example.com/' })` returned both `kunlong_js_persist` (`"survives_restart"`) and `kunlong_session_persist` (`"verified_1"`).
     - `document.cookie` = `"kunlong_js_persist=survives_restart"`.
     - `localStorage.getItem('kunlong_persist_test')` = `"persisted_across_restart"`.
     - `typeof indexedDB !== 'undefined'` = `true`.
3. **Clean Profile Test (`Partitions/main` Deleted — New User Simulation)**:
   - Deleted `<userData>/Partitions/main` completely while app was closed, then relaunched.
   - `<userData>/Partitions/main` was recreated cleanly with all identity headers and JS signals intact.
   - Opening `https://accounts.google.com/` loaded `https://accounts.google.com/v3/signin/identifier` (`title: "Sign in - Google Accounts"`, `hasEmailInput: true`, `isRejectedUrl: false`, `isRejectedText: false`, `hasInjectedLinkHandler: false`).

## 2. Before vs. After Comparison Table

| Signal | Before Fix | After Fix | Real Chrome 156 (Win 11 x64) | Pass? |
|---|---|---|---|---|
| HTTP `User-Agent` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36` | Same | **PASS** |
| JS `navigator.userAgent` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36` | `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36` | Same | **PASS** |
| HTTP `sec-ch-ua` | `"Chromium";v="156", "Google Chrome";v="156", "Not_A Brand";v="24"` *(mismatched GREASE & order)* | `"Not:A-Brand";v="8", "Chromium";v="156", "Google Chrome";v="156"` | `"Not:A-Brand";v="8", "Chromium";v="156", "Google Chrome";v="156"` | **PASS** |
| JS `navigator.userAgentData.brands` | `[{"brand":"Chromium","version":"156"}, {"brand":"Google Chrome","version":"156"}, {"brand":"Not:A-Brand","version":"8"}]` *(disagreed with HTTP header)* | `[{"brand":"Not:A-Brand","version":"8"}, {"brand":"Chromium","version":"156"}, {"brand":"Google Chrome","version":"156"}]` | `[{"brand":"Not:A-Brand","version":"8"}, {"brand":"Chromium","version":"156"}, {"brand":"Google Chrome","version":"156"}]` | **PASS** |
| HTTP `sec-ch-ua-full-version-list` & high-entropy `Sec-CH-UA-*` after `Accept-CH` | *(Missing completely on `/browserinfo` & `/batchexecute`)* | `"Not:A-Brand";v="8.0.0.0", "Chromium";v="156.0.8078.100", "Google Chrome";v="156.0.8078.100"`, `arch="x86"`, `bitness="64"`, `full-version="156.0.8078.100"`, `platform-version="19.0.0"`, `model=""`, `wow64=?0`, `form-factors="Desktop"` | Exact match | **PASS** |
| JS `getHighEntropyValues` (`fullVersionList`, `platform`, `platformVersion`) | `156.0.8078.100` (wrong brand order vs headers), `"Windows"`, `"19.0.0"` | `[{"brand":"Not:A-Brand","version":"8.0.0.0"}, {"brand":"Chromium","version":"156.0.8078.100"}, {"brand":"Google Chrome","version":"156.0.8078.100"}]`, `"Windows"`, `"19.0.0"` | Exact match | **PASS** |
| `"Electron"` or `"Kunlong"` in any UA / header / brand list | None | None | None | **PASS** |
| `navigator.webdriver` & `AutomationControlled` | `false` (`AutomationControlled` switch missing) | `false` (`disable-blink-features=AutomationControlled` enabled; `--enable-automation` & `--remote-debugging-port` stripped in prod) | `false` | **PASS** |
| `typeof window.chrome` | `"object"` | `"object"` | `"object"` | **PASS** |
| `navigator.languages` vs HTTP `Accept-Language` | JS `["en-US","km"]` vs HTTP `"en-US"` | JS `["en-US","km"]` vs HTTP `"en-US,en;q=0.9,km;q=0.8"` | Exact match | **PASS** |
| `navigator.plugins.length` | `5` | `5` | `5` | **PASS** |
| Shared persistent web session | `'persist:browser-tabs'` | `'persist:main'` (cookies & `localStorage` verified across restart) | Persistent profile | **PASS** |
| Sign-in page script/extension isolation | Injected `window.__tct_link_handler_installed`, `PROGRESS_SCRIPT`, `tct-responsive`, and WebAuthn/dialog `Proxy` wrappers on `accounts.google.com` | Skipped on sign-in hosts (`hasInjectedLinkHandler: false`, native WebAuthn/dialogs untouched) | Untouched | **PASS** |

import { contextBridge, ipcRenderer } from 'electron'

/**
 * Runs in every web page before the page's own scripts (registered per session in
 * essentials/pagePreloads.ts). The functions below are copied into the page, so each must be
 * self-contained. The page gets no API: only window.prompt() leads back to the browser.
 */

/**
 * Sites like Google start a *silent* passkey request on their sign-in page. Chrome offers those
 * passkeys inside autofill; Electron has no such UI and opens the operating system's passkey
 * dialog over the page instead, without the user asking. So silent requests are reported as
 * unsupported. Passkey buttons the user clicks (normal requests) are untouched.
 */
function quietSilentPasskeys(): void {
  const pkc = (window as any).PublicKeyCredential
  const container = (window as any).CredentialsContainer?.prototype
  if (!pkc || !container) return

  const isSilent = (o: any): boolean =>
    !!o && !!o.publicKey && (o.mediation === 'conditional' || o.mediation === 'immediate' || o.uiMode === 'immediate')
  const notAllowed = () => new DOMException('The operation is not allowed at this time.', 'NotAllowedError')
  // A proxy keeps the function's name, length and native toString()
  const wrap = (target: any, name: string, apply: (original: any, self: any, args: any[]) => any): void => {
    const original = target[name]
    if (typeof original !== 'function') return
    target[name] = new Proxy(original, { apply: (fn, self, args) => apply(fn, self, args) })
  }

  wrap(pkc, 'isConditionalMediationAvailable', () => Promise.resolve(false))
  wrap(pkc, 'getClientCapabilities', async (fn, self, args) => ({
    ...(await Reflect.apply(fn, self, args)),
    conditionalGet: false,
    conditionalCreate: false,
    immediateGet: false
  }))
  wrap(container, 'get', (fn, self, args) => {
    const options = args[0]
    if (!isSilent(options)) return Reflect.apply(fn, self, args)
    if (options.mediation !== 'conditional') return Promise.reject(notAllowed())
    // What a browser does when the user never picks a passkey: wait until the page gives up
    return new Promise((_resolve, reject) => {
      const signal = options.signal
      if (!signal) return
      if (signal.aborted) return reject(signal.reason)
      signal.addEventListener('abort', () => reject(signal.reason), { once: true })
    })
  })
  wrap(container, 'create', (fn, self, args) => (isSilent(args[0]) ? Promise.reject(notAllowed()) : Reflect.apply(fn, self, args)))
}

/**
 * Align navigator.userAgentData with the desktop Chrome User-Agent and Sec-CH-UA headers.
 * Electron omits the "Google Chrome" brand from navigator.userAgentData, which Google Sign-In
 * cross-checks against User-Agent / Sec-CH-UA.
 */
function alignUserAgentData(major: string, full: string): void {
  const uad = (navigator as any).userAgentData
  if (!uad || !Array.isArray(uad.brands)) return
  if (uad.brands.some((b: any) => b && b.brand === 'Google Chrome')) return

  const proto = Object.getPrototypeOf(uad)
  if (!proto) return

  const existingGrease = uad.brands.find((b: any) => b && typeof b.brand === 'string' && !/^(Chromium|Google Chrome|Microsoft Edge)$/i.test(b.brand))
  const greaseBrand = existingGrease?.brand || 'Not_A Brand'
  const greaseMajor = typeof existingGrease?.version === 'string' && existingGrease.version ? existingGrease.version : '24'
  const greaseFull = `${greaseMajor}.0.0.0`

  const brands = Object.freeze([
    Object.freeze({ brand: 'Chromium', version: major }),
    Object.freeze({ brand: 'Google Chrome', version: major }),
    Object.freeze({ brand: greaseBrand, version: greaseMajor })
  ])
  const fullVersionList = [
    { brand: 'Chromium', version: full },
    { brand: 'Google Chrome', version: full },
    { brand: greaseBrand, version: greaseFull }
  ]
  const clone = (list: ReadonlyArray<{ brand: string; version: string }>) => list.map((b) => ({ brand: b.brand, version: b.version }))

  const brandsDesc = Object.getOwnPropertyDescriptor(proto, 'brands')
  if (brandsDesc && brandsDesc.configurable && typeof brandsDesc.get === 'function') {
    const proxiedGet = new Proxy(brandsDesc.get, {
      apply: (fn, self, args) => {
        Reflect.apply(fn, self, args)
        return brands
      }
    })
    Object.defineProperty(proto, 'brands', {
      get: proxiedGet,
      enumerable: brandsDesc.enumerable,
      configurable: true
    })
  }

  if (typeof proto.getHighEntropyValues === 'function') {
    proto.getHighEntropyValues = new Proxy(proto.getHighEntropyValues, {
      apply: (fn, self, args) =>
        Promise.resolve(Reflect.apply(fn, self, args)).then((res: any) => {
          if (!res || typeof res !== 'object') return res
          const out = { ...res }
          if ('brands' in out) out.brands = clone(brands)
          if ('fullVersionList' in out) out.fullVersionList = clone(fullVersionList)
          if ('uaFullVersion' in out) out.uaFullVersion = full
          return out
        })
    })
  }

  if (typeof proto.toJSON === 'function') {
    proto.toJSON = new Proxy(proto.toJSON, {
      apply: (fn, self, args) => {
        const res = Reflect.apply(fn, self, args)
        return res && typeof res === 'object' ? { ...res, brands: clone(brands) } : res
      }
    })
  }
}

/** Electron has no window.prompt(): ask in Kunlong's own dialog (the page waits, as in any browser) */
function addPrompt(ask: (message: string, value: string) => string | null): void {
  const original = window.prompt
  const handler = (message?: unknown, value?: unknown): string | null =>
    ask(message === undefined ? '' : String(message), value === undefined ? '' : String(value))
  const wrapped =
    typeof original === 'function'
      ? new Proxy(original, {
          apply: (_fn, self, args) => {
            if (self !== undefined && self !== null && self !== window) {
              throw new TypeError('Illegal invocation')
            }
            return handler(args[0], args[1])
          }
        })
      : function prompt(message?: unknown, value?: unknown): string | null {
          return handler(message, value)
        }
  Object.defineProperty(window, 'prompt', { value: wrapped, writable: true, enumerable: true, configurable: true })
}

/**
 * YouTube puts its ads in the same answers as the video, so they can't be blocked by address.
 * Take the ad lists out of the player data before the player reads it.
 */
function removeYouTubeAds(): void {
  const AD_KEYS = ['adPlacements', 'adSlots', 'playerAds', 'adBreakHeartbeatParams']
  const MARK = /"(?:adPlacements|adSlots|playerAds|adBreakHeartbeatParams)"/

  const strip = (o: any): void => {
    if (!o || typeof o !== 'object') return
    for (const k of AD_KEYS) if (k in o) delete o[k]
  }
  const clean = (data: any): any => {
    try {
      for (const o of Array.isArray(data) ? data.slice(0, 20) : [data]) {
        if (!o || typeof o !== 'object') continue
        strip(o)
        strip(o.playerResponse)
        strip(o.response?.playerResponse)
        // Shorts: whole ad videos in the list
        if (Array.isArray(o.entries)) {
          o.entries = o.entries.filter((e: any) => !e?.command?.reelWatchEndpoint?.adClientParams?.isAd)
        }
      }
    } catch {}
    return data
  }
  const wrap = (target: any, name: string, apply: (original: any, self: any, args: any[]) => any): void => {
    target[name] = new Proxy(target[name], { apply: (fn, self, args) => apply(fn, self, args) })
  }

  wrap(JSON, 'parse', (fn, self, args) => {
    const out = Reflect.apply(fn, self, args)
    return typeof args[0] === 'string' && out && typeof out === 'object' && MARK.test(args[0]) ? clean(out) : out
  })
  wrap(Response.prototype, 'json', (fn, self, args) => (Reflect.apply(fn, self, args) as Promise<any>).then(clean))

  // The first video's data is written into the page itself
  let initial: any
  Object.defineProperty(window, 'ytInitialPlayerResponse', {
    configurable: true,
    enumerable: true,
    get: () => initial,
    set: (v) => {
      initial = clean(v)
    }
  })
}

/**
 * Keyboard shortcuts go to the page first (like Chrome). After the page handled a key press with a
 * modifier, tell the browser whether the page used it (preventDefault), so the browser does not
 * also act on it. The browser ignores this unless it saw the same key press itself.
 */
function reportKeys(): void {
  window.addEventListener(
    'keydown',
    (e) => {
      if (!e.isTrusted || !(e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key) || e.key === 'Escape')) return
      const signature = `${e.code}|${+e.ctrlKey}${+e.altKey}${+e.shiftKey}${+e.metaKey}`
      // Runs after every listener of the page had its turn
      setTimeout(() => ipcRenderer.send('page:key', signature, e.defaultPrevented), 0)
    },
    true
  )
}

/** alert() and confirm() name the site that asks, like Chrome ("example.com says"). Top frame only: page scripts don't run in embedded frames. */
function addDialogs(ask: (kind: string, message: string) => boolean): void {
  const text = (message: unknown): string => (message === undefined ? '' : String(message))
  const wrapNative = (name: 'alert' | 'confirm', impl: (message?: unknown) => any): void => {
    const original = (window as any)[name]
    const wrapped =
      typeof original === 'function'
        ? new Proxy(original, {
            apply: (_fn, self, args) => {
              if (self !== undefined && self !== null && self !== window) {
                throw new TypeError('Illegal invocation')
              }
              return impl(args[0])
            }
          })
        : impl
    Object.defineProperty(window, name, { value: wrapped, writable: true, enumerable: true, configurable: true })
  }
  wrapNative('alert', (message?: unknown): void => {
    ask('alert', text(message))
  })
  wrapNative('confirm', (message?: unknown): boolean => ask('confirm', text(message)))
}

try {
  reportKeys()
  if (/^https?:$/.test(location.protocol)) {
    const chromeFull = (process?.versions?.chrome || '130.0.0.0').trim()
    const chromeMajor = chromeFull.split('.')[0] || '130'
    contextBridge.executeInMainWorld({ func: alignUserAgentData, args: [chromeMajor, chromeFull] })
    contextBridge.executeInMainWorld({
      func: addDialogs,
      args: [(kind: string, message: string): boolean => ipcRenderer.sendSync('page:dialog', String(kind), String(message).slice(0, 5000)) === true]
    })
    contextBridge.executeInMainWorld({ func: quietSilentPasskeys })
    contextBridge.executeInMainWorld({
      func: addPrompt,
      args: [
        (message: string, value: string): string | null => {
          const answer: unknown = ipcRenderer.sendSync('page:prompt', String(message).slice(0, 2000), String(value).slice(0, 2000))
          return typeof answer === 'string' ? answer : null
        }
      ]
    })
    if (/(^|\.)youtube\.com$/.test(location.hostname) && ipcRenderer.sendSync('page:ad-block') === true) {
      contextBridge.executeInMainWorld({ func: removeYouTubeAds })
    }
  }
} catch {
  // Never break a page over this
}

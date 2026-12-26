/**
 * Kunlong Privacy Shield — Injected Preload Hardening & Cosmetic Blocker
 * Implements Mullvad-standard browser fingerprinting resistance and cosmetic ad suppression.
 */

export function getShieldInjectionScript(
  enabled: boolean,
  fingerprintingResistance: boolean,
  isWhitelisted: boolean,
  spoofLanguage = false,
  globalPrivacyControl = true,
  platform: NodeJS.Platform = process.platform
): string {
  // Each protection is independent: turning the ad blocker off must not disable fingerprint protection
  if (isWhitelisted || (!enabled && !fingerprintingResistance && !spoofLanguage && !globalPrivacyControl)) {
    return '/* Kunlong Shield: Inactive for this site */'
  }

  const webglRenderer =
    platform === 'darwin'
      ? 'ANGLE (Apple, Apple M1, OpenGL 4.1)'
      : platform === 'linux'
        ? 'ANGLE (Mesa, llvmpipe, OpenGL 4.5)'
        : 'ANGLE (Generic Direct3D11 vs_5_0 ps_5_0)'
  const webglVendor = platform === 'darwin' ? 'Google Inc. (Apple)' : platform === 'linux' ? 'Google Inc. (Mesa)' : 'Google Inc. (Intel)'

  return `
    (function() {
      'use strict';
      const SHIELD_KEY = Symbol.for('kunlong.shield');
      if (window[SHIELD_KEY]) return;
      Object.defineProperty(window, SHIELD_KEY, { value: true, configurable: false, enumerable: false });

      // Wrap native methods with Proxy so Function.prototype.toString() stays "[native code]"
      const wrapMethod = (target, name, handler) => {
        if (!target || typeof target[name] !== 'function') return;
        target[name] = new Proxy(target[name], { apply: handler });
      };

      // Define getters on prototypes (never as own properties on navigator)
      const defineProtoGetter = (proto, prop, getter) => {
        if (!proto) return;
        const desc = Object.getOwnPropertyDescriptor(proto, prop);
        if (desc && !desc.configurable) return;
        const wrapped = desc && typeof desc.get === 'function' ? new Proxy(desc.get, { apply: getter }) : getter;
        Object.defineProperty(proto, prop, { get: wrapped, enumerable: true, configurable: true });
      };

      try {
        ${spoofLanguage ? `
        // --- 0. GENERIC LOCALE (matches the spoofed Accept-Language header) ---
        try {
          defineProtoGetter(Navigator.prototype, 'language', () => 'en-US');
          defineProtoGetter(Navigator.prototype, 'languages', () => Object.freeze(['en-US', 'en']));
        } catch(e) {}
        ` : ''}

        ${globalPrivacyControl ? `
        // --- 1. GLOBAL PRIVACY CONTROL & DNT ---
        try {
          defineProtoGetter(Navigator.prototype, 'globalPrivacyControl', () => true);
          defineProtoGetter(Navigator.prototype, 'doNotTrack', () => '1');
        } catch(e) {}
        ` : ''}

        ${fingerprintingResistance ? `
        // --- 2. FINGERPRINTING RESISTANCE (Mullvad Standard) ---

        // A. Normalize Hardware Concurrency & Memory to standard safe defaults
        try {
          defineProtoGetter(Navigator.prototype, 'hardwareConcurrency', () => 4);
          defineProtoGetter(Navigator.prototype, 'deviceMemory', () => 8);
        } catch(e) {}

        // B. Restrict Leaky Sensor & Hardware Probing APIs
        try {
          wrapMethod(Navigator.prototype, 'getBattery', () => Promise.reject(new Error('Battery API disabled for privacy')));
          wrapMethod(Navigator.prototype, 'getGamepads', () => []);
        } catch(e) {}

        // C. Canvas Fingerprinting Noise Injection
        // Generates deterministic, imperceptible 1-bit pseudo-noise per origin session
        try {
          const canvasSeed = Math.floor(Math.random() * 0xffffffff) >>> 0;
          const shiftNoise = (val, idx) => {
            const bit = (((canvasSeed ^ Math.imul(idx + 1, 2654435761)) >>> 0) & 1);
            const delta = bit === 0 ? -1 : 1;
            return Math.max(0, Math.min(255, val + delta));
          };

          const origGetImageData = CanvasRenderingContext2D.prototype.getImageData;
          wrapMethod(CanvasRenderingContext2D.prototype, 'getImageData', (fn, self, args) => {
            const imgData = Reflect.apply(fn, self, args);
            try {
              const d = imgData.data;
              // Alter only a tiny fraction of pixels (capped at 16 sample points)
              // to defeat canvas fingerprint hashes without lagging large canvas rendering or 60fps web apps
              const sampleLimit = Math.min(d.length, 64);
              for (let i = 0; i < sampleLimit; i += 4) {
                d[i] = shiftNoise(d[i], i);
              }
            } catch(e) {}
            return imgData;
          });

          // Export a noised COPY so the page's own canvas is never modified (repeated calls used to
          // accumulate drift in drawing apps). Only small canvases (typical fingerprint probes) are noised.
          // Remember which canvases are 2D (WebGL buffers may already be cleared, so never copy those)
          const twoDCanvases = new WeakSet();
          const origGetContext = HTMLCanvasElement.prototype.getContext;
          wrapMethod(HTMLCanvasElement.prototype, 'getContext', (fn, self, args) => {
            const ctx = Reflect.apply(fn, self, args);
            if (ctx && args[0] === '2d') twoDCanvases.add(self);
            return ctx;
          });

          wrapMethod(HTMLCanvasElement.prototype, 'toDataURL', (fn, self, args) => {
            try {
              const w = self.width, h = self.height;
              if (twoDCanvases.has(self) && w > 0 && h > 0 && w * h <= 1024 * 256) {
                const copy = document.createElement('canvas');
                copy.width = w;
                copy.height = h;
                const cctx = origGetContext.call(copy, '2d');
                if (cctx) {
                  cctx.drawImage(self, 0, 0);
                  const img = origGetImageData.call(cctx, 0, 0, Math.min(w, 16), 1);
                  img.data[0] = shiftNoise(img.data[0], 0);
                  cctx.putImageData(img, 0, 0);
                  return Reflect.apply(fn, copy, args);
                }
              }
            } catch(e) {}
            return Reflect.apply(fn, self, args);
          });
        } catch(e) {}

        // D. WebGL Vendor & Renderer Masking (OS-consistent)
        try {
          const webglParamHandler = (fn, self, args) => {
            const param = args[0];
            // UNMASKED_VENDOR_WEBGL
            if (param === 0x9245) return ${JSON.stringify(webglVendor)};
            // UNMASKED_RENDERER_WEBGL
            if (param === 0x9246) return ${JSON.stringify(webglRenderer)};
            return Reflect.apply(fn, self, args);
          };
          wrapMethod(WebGLRenderingContext.prototype, 'getParameter', webglParamHandler);

          if (typeof WebGL2RenderingContext !== 'undefined') {
            wrapMethod(WebGL2RenderingContext.prototype, 'getParameter', webglParamHandler);
          }
        } catch(e) {}

        // E. AudioContext Fingerprint Protection
        try {
          if (typeof AudioBuffer !== 'undefined') {
            wrapMethod(AudioBuffer.prototype, 'getChannelData', (fn, self, args) => {
              const data = Reflect.apply(fn, self, args);
              for (let i = 0; i < data.length; i += 128) {
                data[i] += (Math.random() - 0.5) * 1e-7;
              }
              return data;
            });
          }
          if (typeof AnalyserNode !== 'undefined') {
            wrapMethod(AnalyserNode.prototype, 'getFloatFrequencyData', (fn, self, args) => {
              Reflect.apply(fn, self, args);
              const arr = args[0];
              if (arr) {
                for (let i = 0; i < arr.length; i += 32) {
                  arr[i] += (Math.random() - 0.5) * 0.05;
                }
              }
            });
          }
        } catch(e) {}
        ` : ''}

        // Safe style appender helper that guarantees styles attach even if document.head is null at early parse
        const safeAppendStyle = (styleEl) => {
          if (document.head) {
            document.head.appendChild(styleEl);
          } else if (document.documentElement) {
            document.documentElement.appendChild(styleEl);
          } else {
            document.addEventListener('DOMContentLoaded', () => {
              (document.head || document.documentElement || document.body)?.appendChild(styleEl);
            }, { once: true });
          }
        };

        // --- 3. YOUTUBE AD SUPPRESSION & AUTO-SKIPPER ---
        const ADBLOCK_ENABLED = ${enabled ? 'true' : 'false'};
        const isYouTube = /(^|\\.)youtube\\.com$/.test(window.location.hostname);
        if (ADBLOCK_ENABLED && isYouTube) {
          // Permanently suppress overlay ads, sponsored cards, bottom banners, and companion ads
          const ytStyle = document.createElement('style');
          ytStyle.id = 'tct-yt-adblock';
          ytStyle.textContent = \`
            .ytp-ad-overlay-slot,
            .ytp-ad-overlay-container,
            .ytp-ad-module,
            .ytp-ad-player-overlay,
            .ytp-ad-player-overlay-layout,
            .ytp-ad-player-overlay-flyout-cta,
            .ytp-ad-action-interstitial,
            .ytp-ad-hover-text-container,
            .ytp-ad-text,
            .ytp-suggested-action,
            .ytp-paid-content-overlay,
            ytd-ad-slot-renderer,
            ytd-banner-promo-renderer,
            ytd-statement-banner-renderer,
            ytd-in-feed-ad-layout-renderer,
            #masthead-ad,
            #player-ads,
            ytd-rich-item-renderer:has(ytd-ad-slot-renderer),
            ytd-merch-shelf-renderer,
            ytd-action-companion-ad-renderer,
            ytd-promoted-sparkles-web-renderer,
            ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads"],
            .ytp-ad-message-container {
              display: none !important;
              visibility: hidden !important;
              height: 0 !important;
              width: 0 !important;
              opacity: 0 !important;
              pointer-events: none !important;
            }
          \`;
          safeAppendStyle(ytStyle);

          // Auto-skip video ads with minimal CPU overhead
          let cachedPlayer = null;
          let wasAdShowing = false;
          const handleYouTubeAds = () => {
            try {
              if (window.location.pathname.startsWith('/shorts')) return;

              if (!cachedPlayer || !cachedPlayer.isConnected) {
                cachedPlayer = document.getElementById('movie_player') || document.querySelector('.html5-video-player');
              }
              if (!cachedPlayer) return;

              const isAdShowing = cachedPlayer.classList.contains('ad-showing') || cachedPlayer.classList.contains('ad-interrupting');

              if (isAdShowing) {
                wasAdShowing = true;
                const skipButtons = cachedPlayer.querySelectorAll(
                  '.ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-skip-ad-button, .ytp-ad-skip-button-slot button, button.ytp-ad-skip-button-modern'
                );
                skipButtons.forEach((btn) => {
                  if (typeof btn.click === 'function') btn.click();
                });

                const adVideo = cachedPlayer.querySelector('video');
                if (adVideo && !isNaN(adVideo.duration) && adVideo.duration > 0) {
                  adVideo.playbackRate = 16.0;
                  adVideo.muted = true;
                  adVideo.currentTime = adVideo.duration - 0.05;
                }

                // Do NOT remove 'ad-showing' / 'ad-interrupting' manually: the player owns those classes
                // and stripping them desyncs its state (black screen / "something went wrong" errors).

                const closeButtons = cachedPlayer.querySelectorAll('.ytp-ad-overlay-close-button');
                closeButtons.forEach((btn) => {
                  if (typeof btn.click === 'function') btn.click();
                });
              } else if (wasAdShowing) {
                wasAdShowing = false;
                const mainVideo = cachedPlayer.querySelector('video');
                if (mainVideo && mainVideo.playbackRate === 16.0) {
                  mainVideo.playbackRate = 1.0;
                }
              }
            } catch(e) {}
          };

          // Lightweight 500ms interval replaces aggressive 200ms unthrottled DOM queries
          setInterval(handleYouTubeAds, 500);
        }

        // --- 4. GENERAL COSMETIC AD CONTAINER REMOVAL ---
        if (ADBLOCK_ENABLED) {
        const generalAdStyle = document.createElement('style');
        generalAdStyle.id = 'tct-general-adblock';
        generalAdStyle.textContent = \`
          div[id^="google_ads_"],
          ins.adsbygoogle,
          iframe[id^="google_ads_frame"],
          iframe[src*="doubleclick.net"],
          div[class*="taboola"],
          div[class*="outbrain"],
          .ad-banner,
          .ad-container,
          .advertisement {
            display: none !important;
          }
        \`;
        safeAppendStyle(generalAdStyle);
        }

        // (Scrollbar / overscroll CSS is injected once by the main process on dom-ready.)

      } catch(err) {
        console.warn('[Kunlong Shield] Preload initialization warning:', err);
      }
    })();
  `
}

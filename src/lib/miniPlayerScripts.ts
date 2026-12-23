/**
 * Injected guest-page scripts for the floating Mini-Player.
 * Works across YouTube, YouTube Live, Twitch, Kick, Bilibili, Vimeo, TikTok,
 * Facebook Watch/Live, X/Twitter, Reddit, Instagram Reels, and any HTML5 video site.
 */

import { stepVideoFeed } from '@shared/pictureInPicture'

export const HAS_PIP_SCRIPT = '!!document.pictureInPictureElement || window.kunlongFeedPlayer?.closed === false'
export const MINI_PLAYER_STYLE_ID = 'kunlong-mini-pip-style'
export const MINI_PLAYER_VIDEO_ATTR = 'data-kunlong-pip-video'
export const MINI_PLAYER_ANCESTOR_ATTR = 'data-kunlong-pip-ancestor'
export const MINI_PLAYER_HIDDEN_ATTR = 'data-kunlong-pip-hidden'

/**
 * Finds the largest actively playing <video> on the page with real video dimensions.
 * Ignores audio-only streams and tiny hover-preview / hidden ad videos.
 */
export const DETECT_PLAYING_VIDEO_SCRIPT = `
(() => {
  try {
    if (${HAS_PIP_SCRIPT}) return { hasPlayingVideo: false };
    const collectVideos = (root) => {
      const list = [];
      if (!root || !root.querySelectorAll) return list;
      const direct = root.querySelectorAll('video');
      for (let i = 0; i < direct.length; i++) list.push(direct[i]);
      // Also peek inside open shadow roots for custom web-component players
      const all = root.querySelectorAll('*');
      for (let i = 0; i < all.length; i++) {
        const sr = all[i].shadowRoot;
        if (sr) {
          const nested = sr.querySelectorAll('video');
          for (let j = 0; j < nested.length; j++) list.push(nested[j]);
        }
      }
      return list;
    };

    const videos = collectVideos(document);
    if (videos.length === 0) return { hasPlayingVideo: false };

    const candidates = videos.filter((v) => {
      if (v.paused || v.ended || v.readyState < 2) return false;
      const vw = v.videoWidth || 0;
      const vh = v.videoHeight || 0;
      if (vw < 120 || vh < 90) return false;
      const rect = v.getBoundingClientRect();
      if (rect.width < 100 || rect.height < 60) return false;
      return true;
    });

    if (candidates.length === 0) return { hasPlayingVideo: false };

    candidates.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      return rb.width * rb.height - ra.width * ra.height;
    });

    const v = candidates[0];
    return {
      hasPlayingVideo: true,
      paused: Boolean(v.paused),
      muted: Boolean(v.muted),
      videoWidth: v.videoWidth || 16,
      videoHeight: v.videoHeight || 9
    };
  } catch (err) {
    return { hasPlayingVideo: false };
  }
})();
`

/**
 * Isolates the main playing <video> so it fills 100vw x 100vh inside the minimized webview
 * without breaking the page's player, SPA router, or buffering state.
 * Neutralizes transformed/clipped ancestors so position: fixed isn't trapped.
 */
export const ENTER_MINI_PLAYER_SCRIPT = `
(() => {
  try {
    const STYLE_ID = '${MINI_PLAYER_STYLE_ID}';
    const VIDEO_ATTR = '${MINI_PLAYER_VIDEO_ATTR}';
    const ANCESTOR_ATTR = '${MINI_PLAYER_ANCESTOR_ATTR}';
    const HIDDEN_ATTR = '${MINI_PLAYER_HIDDEN_ATTR}';

    const collectVideos = (root) => {
      const list = [];
      if (!root || !root.querySelectorAll) return list;
      const direct = root.querySelectorAll('video');
      for (let i = 0; i < direct.length; i++) list.push(direct[i]);
      const all = root.querySelectorAll('*');
      for (let i = 0; i < all.length; i++) {
        const sr = all[i].shadowRoot;
        if (sr) {
          const nested = sr.querySelectorAll('video');
          for (let j = 0; j < nested.length; j++) list.push(nested[j]);
        }
      }
      return list;
    };

    const existing = document.querySelector('[' + VIDEO_ATTR + '="true"]');
    const videos = collectVideos(document);

    // Prefer the previously marked video if it is still valid and playing
    let target = existing && !existing.ended ? existing : null;
    if (!target || target.paused) {
      const playing = videos.filter((v) => !v.paused && !v.ended && v.readyState >= 2 && (v.videoWidth || 0) >= 120);
      const pool = playing.length > 0 ? playing : videos.filter((v) => !v.ended && (v.videoWidth || 0) >= 120);
      const visibleArea = (v) => {
        const r = v.getBoundingClientRect();
        return Math.max(0, Math.min(innerWidth, r.right) - Math.max(0, r.left)) *
          Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top));
      };
      pool.sort((a, b) => visibleArea(b) - visibleArea(a));
      target = pool[0] || target;
    }

    if (!target) return { active: false };

    // Clean any stale markers from other videos
    const oldVideos = document.querySelectorAll('[' + VIDEO_ATTR + ']');
    for (let i = 0; i < oldVideos.length; i++) {
      if (oldVideos[i] !== target) oldVideos[i].removeAttribute(VIDEO_ATTR);
    }
    const oldAncestors = document.querySelectorAll('[' + ANCESTOR_ATTR + ']');
    for (let i = 0; i < oldAncestors.length; i++) {
      oldAncestors[i].removeAttribute(ANCESTOR_ATTR);
    }
    const oldHidden = document.querySelectorAll('[' + HIDDEN_ATTR + ']');
    for (let i = 0; i < oldHidden.length; i++) {
      oldHidden[i].removeAttribute(HIDDEN_ATTR);
    }

    target.setAttribute(VIDEO_ATTR, 'true');

    // Mark every ancestor up to body/html so we can neutralize containing blocks & clipping
    let node = target.parentElement;
    while (node && node !== document.documentElement) {
      node.setAttribute(ANCESTOR_ATTR, 'true');
      node = node.parentElement;
    }

    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(style);
    }

    style.textContent = [
      'html, body {',
      '  overflow: hidden !important;',
      '  background: #000 !important;',
      '}',
      'ytd-live-chat-frame,',
      '#chat,',
      '#chat-container,',
      '#secondary,',
      '#secondary-inner,',
      '#masthead-container,',
      '#below,',
      '#comments,',
      'ytd-watch-metadata,',
      'ytd-engagement-panel-section-list-renderer,',
      '.ytp-chrome-bottom,',
      '.ytp-chrome-top,',
      '.ytp-gradient-bottom,',
      '.ytp-gradient-top,',
      '.ytp-overlays-container,',
      '.ytp-watermark,',
      '.annotation,',
      '.chat-shell,',
      '.stream-chat,',
      '[data-a-target="right-column-chat-bar"] {',
      '  display: none !important;',
      '  visibility: hidden !important;',
      '  opacity: 0 !important;',
      '  pointer-events: none !important;',
      '}',
      '[' + ANCESTOR_ATTR + '="true"] {',
      '  transform: none !important;',
      '  filter: none !important;',
      '  perspective: none !important;',
      '  contain: none !important;',
      '  clip: auto !important;',
      '  clip-path: none !important;',
      '  overflow: visible !important;',
      '  visibility: visible !important;',
      '  opacity: 1 !important;',
      '  background: transparent !important;',
      '}',
      '[' + VIDEO_ATTR + '="true"] {',
      '  position: fixed !important;',
      '  top: 0 !important;',
      '  left: 0 !important;',
      '  right: 0 !important;',
      '  bottom: 0 !important;',
      '  width: 100vw !important;',
      '  height: 100vh !important;',
      '  min-width: 100vw !important;',
      '  min-height: 100vh !important;',
      '  max-width: 100vw !important;',
      '  max-height: 100vh !important;',
      '  margin: 0 !important;',
      '  padding: 0 !important;',
      '  transform: none !important;',
      '  object-fit: contain !important;',
      '  background: #000 !important;',
      '  z-index: 2147483647 !important;',
      '  visibility: visible !important;',
      '  opacity: 1 !important;',
      '  display: block !important;',
      '  pointer-events: none !important;',
      '}',
      'body::-webkit-scrollbar, html::-webkit-scrollbar {',
      '  display: none !important;',
      '}'
    ].join('\\n');

    return {
      active: true,
      paused: Boolean(target.paused),
      muted: Boolean(target.muted),
      ended: Boolean(target.ended),
      videoWidth: target.videoWidth || 16,
      videoHeight: target.videoHeight || 9
    };
  } catch (err) {
    return { active: false };
  }
})();
`

// Let the site's scroll container lay out normally while changing clips.
// A return to the tab removes the style, cancelling the pending re-entry.
export function stepMiniPlayerScript(direction: number) {
  return `(async () => {
    const style = document.getElementById('${MINI_PLAYER_STYLE_ID}');
    const source = document.querySelector('[${MINI_PLAYER_VIDEO_ATTR}="true"]');
    if (!style || !source || style.disabled) return;
    style.disabled = true;
    try {
      (${stepVideoFeed.toString()})(source, ${Math.sign(direction)});
      await new Promise(resolve => setTimeout(resolve, 400));
      if (!style.isConnected) return;
      source.removeAttribute('${MINI_PLAYER_VIDEO_ATTR}');
      ${ENTER_MINI_PLAYER_SCRIPT}
    } finally {
      style.disabled = false;
    }
  })()`
}

/** Cleanly restores the page back to its normal full-tab layout. */
export const EXIT_MINI_PLAYER_SCRIPT = `
(() => {
  try {
    const markedVideos = Array.from(document.querySelectorAll('[${MINI_PLAYER_VIDEO_ATTR}]'));
    const playingVideos = markedVideos.filter((v) => !v.paused && !v.ended);

    const style = document.getElementById('${MINI_PLAYER_STYLE_ID}');
    if (style && style.parentNode) style.parentNode.removeChild(style);

    for (let i = 0; i < markedVideos.length; i++) {
      markedVideos[i].removeAttribute('${MINI_PLAYER_VIDEO_ATTR}');
    }

    const markedAncestors = document.querySelectorAll('[${MINI_PLAYER_ANCESTOR_ATTR}]');
    for (let i = 0; i < markedAncestors.length; i++) {
      markedAncestors[i].removeAttribute('${MINI_PLAYER_ANCESTOR_ATTR}');
    }

    const markedHidden = document.querySelectorAll('[${MINI_PLAYER_HIDDEN_ATTR}]');
    for (let i = 0; i < markedHidden.length; i++) {
      markedHidden[i].removeAttribute('${MINI_PLAYER_HIDDEN_ATTR}');
    }

    // Prompt YouTube/Twitch/etc. players to recalculate their normal dimensions
    window.dispatchEvent(new Event('resize'));

    // Keep playback running if the site paused the video during layout/visibility transition
    if (playingVideos.length > 0) {
      setTimeout(() => {
        for (let i = 0; i < playingVideos.length; i++) {
          const v = playingVideos[i];
          if (v && v.paused && !v.ended && typeof v.play === 'function') {
            const p = v.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        }
      }, 150);
    }
    return { restored: true };
  } catch (err) {
    return { restored: false };
  }
})();
`

export const TOGGLE_MINI_VIDEO_PLAY_SCRIPT = `
(() => {
  try {
    const v = document.querySelector('[${MINI_PLAYER_VIDEO_ATTR}="true"]') || document.querySelector('video');
    if (!v) return null;
    if (v.paused) {
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      v.pause();
    }
    return { paused: Boolean(v.paused), muted: Boolean(v.muted) };
  } catch {
    return null;
  }
})();
`

export const PAUSE_MINI_VIDEO_SCRIPT = `
(() => {
  try {
    const v = document.querySelector('[${MINI_PLAYER_VIDEO_ATTR}="true"]') || document.querySelector('video');
    if (!v) return false;
    v.pause();
    return true;
  } catch {
    return false;
  }
})();
`

export const TOGGLE_MINI_VIDEO_MUTE_SCRIPT = `
(() => {
  try {
    const v = document.querySelector('[${MINI_PLAYER_VIDEO_ATTR}="true"]') || document.querySelector('video');
    if (!v) return null;
    v.muted = !v.muted;
    return { paused: Boolean(v.paused), muted: Boolean(v.muted) };
  } catch {
    return null;
  }
})();
`

export const GET_MINI_VIDEO_STATE_SCRIPT = `
(() => {
  try {
    const v = document.querySelector('[${MINI_PLAYER_VIDEO_ATTR}="true"]');
    if (!v) return null;
    return {
      paused: Boolean(v.paused),
      muted: Boolean(v.muted),
      ended: Boolean(v.ended)
    };
  } catch {
    return null;
  }
})();
`

/**
 * Hand off the playing video to OS-level always-on-top Picture-in-Picture
 * when the main browser window is minimized.
 */
export const ENTER_NATIVE_PIP_SCRIPT = `
(async () => {
  try {
    if (${HAS_PIP_SCRIPT}) return { active: true };
    let v = document.querySelector('[${MINI_PLAYER_VIDEO_ATTR}="true"]');
    if (!v || v.ended) {
      const videos = Array.from(document.querySelectorAll('video')).filter(
        (el) => !el.paused && !el.ended && el.readyState >= 2 && (el.videoWidth || 0) >= 120
      );
      videos.sort((a, b) => {
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        return rb.width * rb.height - ra.width * ra.height;
      });
      v = videos[0] || null;
    }
    if (!v || typeof v.requestPictureInPicture !== 'function') return { active: false };
    if (v.hasAttribute && v.hasAttribute('disablePictureInPicture')) {
      v.removeAttribute('disablePictureInPicture');
    }
    if (v.disablePictureInPicture) {
      v.disablePictureInPicture = false;
    }

    // Track whether the video was actively playing right before the PiP window closed,
    // because Chromium's native PiP X button automatically fires pause() on close.
    let lastPlayingAt = !v.paused && !v.ended ? Date.now() : 0;
    const onTimeUpdate = () => {
      if (!v.paused && !v.ended) lastPlayingAt = Date.now();
    };
    const onPlay = () => {
      lastPlayingAt = Date.now();
    };
    const onLeave = () => {
      v.removeEventListener('timeupdate', onTimeUpdate);
      v.removeEventListener('play', onPlay);
      v.removeEventListener('leavepictureinpicture', onLeave);
      const wasRecentlyPlaying = !v.ended && (Date.now() - lastPlayingAt < 800);
      if (wasRecentlyPlaying) {
        setTimeout(() => {
          if (v && v.paused && !v.ended && typeof v.play === 'function') {
            const p = v.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        }, 60);
      }
    };
    v.addEventListener('timeupdate', onTimeUpdate);
    v.addEventListener('play', onPlay);
    v.addEventListener('leavepictureinpicture', onLeave);

    await v.requestPictureInPicture();
    return { active: true };
  } catch {
    return { active: false };
  }
})();
`

/**
 * Exit OS-level Picture-in-Picture when the main browser window is restored,
 * seamlessly returning to the in-app rounded mini-player.
 */
export const EXIT_NATIVE_PIP_SCRIPT = `
(async () => {
  try {
    if (document.pictureInPictureElement && typeof document.exitPictureInPicture === 'function') {
      await document.exitPictureInPicture();
      return { exited: true };
    }
    return { exited: false };
  } catch {
    return { exited: false };
  }
})();
`

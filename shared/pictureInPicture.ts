/** Short-form feeds preload several clips, often before the current one in DOM order. */
export function isVideoFeed(url: string): boolean {
  try {
    const { protocol, hostname, pathname } = new URL(url)
    return protocol === 'https:' && (
      /(^|\.)tiktok\.com$/.test(hostname) ||
      (/(^|\.)youtube\.com$/.test(hostname) && /^\/shorts(?:\/|$)/.test(pathname))
    )
  } catch {
    return false
  }
}

// These functions are serialized and run in the guest, so they cannot close over imports.
export function stepVideoFeed(source: HTMLVideoElement, direction: number) {
  const selector = direction > 0
    ? '#navigation-button-down button, button[data-e2e="arrow-right"], button[data-e2e="arrow-down"]'
    : '#navigation-button-up button, button[data-e2e="arrow-left"], button[data-e2e="arrow-up"]'
  const button = Array.from(document.querySelectorAll<HTMLElement>(selector)).find(el => el.checkVisibility() && !el.matches(':disabled'))
  if (button) return button.click()
  for (let el = source.parentElement; el; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) {
      el.scrollBy({ top: direction * el.clientHeight, behavior: 'instant' })
      return
    }
  }
  window.scrollBy({ top: direction * innerHeight, behavior: 'instant' })
}

export async function togglePageVideo(navigate: typeof stepVideoFeed, feed: boolean, frame: string, x?: number, y?: number) {
  if (document.pictureInPictureElement) {
    await document.exitPictureInPicture()
    return { success: true, active: false }
  }

  function ready(v: HTMLVideoElement) {
    return v.readyState >= 1 && v.videoWidth > 0 && v.videoHeight > 0 && !v.error
  }

  function current() {
    let best: HTMLVideoElement | undefined
    let score = -1
    for (const v of document.querySelectorAll('video')) {
      if (!ready(v)) continue
      const r = v.getBoundingClientRect()
      const width = Math.min(innerWidth, r.right) - Math.max(0, r.left)
      const height = Math.min(innerHeight, r.bottom) - Math.max(0, r.top)
      const visible = width > 0 && height > 0 && v.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      if (!visible && feed) continue
      const playing = !v.paused && !v.ended
      const rank = (visible ? width * height : 0) + (playing ? innerWidth * innerHeight * 2 : 0)
      if (rank > score) {
        score = rank
        best = v
      }
    }
    return best
  }

  const clicked = x != null && y != null
    ? document.elementsFromPoint(x, y).find((el): el is HTMLVideoElement => el instanceof HTMLVideoElement && ready(el))
    : undefined
  const initial = clicked ?? current()
  if (!initial) {
    return { success: false, reason: document.querySelector('video')
      ? 'Wait for the video to start, then try Picture-in-Picture again.'
      : 'No video found on this page.' }
  }
  let source = initial

  // Native PiP does not deliver mouse wheel events. Mirror only the video track
  // for feeds, leaving playback, audio and site controls on the original page.
  function capture(video: HTMLVideoElement) {
    try {
      // captureStream can hand back the original tracks of a MediaStream source.
      // Only stop tracks owned by this player when stepping back and forth.
      if (video.srcObject instanceof MediaStream) return video.srcObject.getVideoTracks()[0]?.clone()
      const stream = (video as HTMLVideoElement & { captureStream(): MediaStream }).captureStream()
      for (const audio of stream.getAudioTracks()) audio.stop()
      return stream.getVideoTracks()[0]
    } catch {
      return undefined
    }
  }

  if (frame) {
    const firstTrack = capture(source)
    if (!firstTrack) return { fallback: true }
    let track = firstTrack
    const player = window.open('about:blank', frame, 'popup,width=324,height=576')
    if (!player) {
      track.stop()
      return { fallback: true }
    }
    const doc = player.document
    const host = window as Window & { kunlongFeedPlayer?: Window }
    host.kunlongFeedPlayer = player
    doc.title = 'Picture-in-Picture'
    doc.body.style.cssText = 'margin:0;background:black;overflow:hidden'
    const mirror = doc.createElement('video')
    mirror.muted = mirror.autoplay = true
    mirror.style.cssText = 'width:100vw;height:100vh;object-fit:contain;cursor:pointer'
    mirror.title = 'Click to play or pause. Scroll for the next or previous video.'
    doc.body.append(mirror)
    mirror.srcObject = new MediaStream([track])
    mirror.onclick = () => {
      if (source.paused) void source.play().catch(() => {})
      else source.pause()
    }

    let lastStep = -Infinity
    function step(direction: number) {
      if (performance.now() - lastStep < 500) return
      lastStep = performance.now()
      navigate(source, direction)
    }
    player.addEventListener('wheel', e => {
      if (e.ctrlKey || !e.deltaY) return
      e.preventDefault()
      step(Math.sign(e.deltaY))
    }, { passive: false })
    player.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') step(e.key === 'ArrowDown' ? 1 : -1)
    })

    // Sites may replace the element or reuse it with a different media source.
    let url = source.currentSrc
    const timer = player.setInterval(() => {
      const next = current()
      if (!next || (next === source && url === next.currentSrc && track.readyState === 'live')) return
      const replacement = capture(next)
      if (!replacement) return
      track.stop()
      track = replacement
      source = next
      url = next.currentSrc
      mirror.srcObject = new MediaStream([track])
    }, 250)
    player.addEventListener('pagehide', () => {
      player.clearInterval(timer)
      track.stop()
      delete host.kunlongFeedPlayer
    }, { once: true })
    return { success: true, active: true }
  }

  async function enter(video: HTMLVideoElement) {
    const disabled = video.disablePictureInPicture
    video.disablePictureInPicture = false
    try {
      await video.requestPictureInPicture()
    } catch (err) {
      video.disablePictureInPicture = disabled
      throw err
    }
    if (disabled) video.addEventListener('leavepictureinpicture', () => {
      video.disablePictureInPicture = true
    }, { once: true })
  }
  await enter(source)
  if (feed) {
    // Chromium allows replacing a live native PiP video without a second gesture.
    let switching = false
    const timer = setInterval(async () => {
      if (switching) return
      if (document.pictureInPictureElement !== source) return clearInterval(timer)
      const next = current()
      if (!next || next === source || next.paused) return
      switching = true
      try {
        await enter(next)
        source = next
      } catch {
        // Keep the existing player while the feed finishes loading.
      } finally {
        switching = false
      }
    }, 350)
  }
  return { success: true, active: true }
}

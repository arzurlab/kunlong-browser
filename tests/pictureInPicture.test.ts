import { afterEach, describe, expect, it, vi } from 'vitest'
import { isVideoFeed, stepVideoFeed, togglePageVideo } from '../shared/pictureInPicture'

function video(top: number, readyState = 4, paused = false) {
  return {
    readyState, paused, videoWidth: 320, videoHeight: 600,
    getBoundingClientRect: () => ({ top, left: 0, bottom: top + 600, right: 320 }),
    checkVisibility: () => true,
    requestPictureInPicture: vi.fn().mockResolvedValue({})
  }
}

function page(videos: ReturnType<typeof video>[]) {
  vi.stubGlobal('innerHeight', 600)
  vi.stubGlobal('innerWidth', 800)
  vi.stubGlobal('document', {
    querySelectorAll: () => videos,
    querySelector: () => videos[0],
    exitPictureInPicture: vi.fn()
  })
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Picture-in-Picture', () => {
  it('limits the feed player to Shorts and TikTok origins', () => {
    expect(isVideoFeed('https://www.youtube.com/shorts/abc')).toBe(true)
    expect(isVideoFeed('https://www.tiktok.com/@user/video/123')).toBe(true)
    expect(isVideoFeed('https://youtube.com/watch?v=abc')).toBe(false)
    expect(isVideoFeed('https://tiktok.com.example.org/')).toBe(false)
    expect(isVideoFeed('https://notyoutube.com/shorts/abc')).toBe(false)
  })

  it('skips unloaded placeholders and selects the visible playing clip', async () => {
    const videos = [video(0, 0), video(-600), video(0, 4, true), video(0)]
    page(videos)
    await togglePageVideo(stepVideoFeed, false, '')
    expect(videos.map(v => v.requestPictureInPicture.mock.calls.length)).toEqual([0, 0, 0, 1])
  })

  it('never requests PiP before metadata loads', async () => {
    const loading = video(0, 0)
    page([loading])
    expect(await togglePageVideo(stepVideoFeed, true, 'feed')).toMatchObject({ success: false })
    expect(loading.requestPictureInPicture).not.toHaveBeenCalled()
  })

  it('closes an existing player even after the feed removes the video', async () => {
    page([])
    Object.assign(document, { pictureInPictureElement: video(0) })
    await togglePageVideo(stepVideoFeed, true, 'feed')
    expect(document.exitPictureInPicture).toHaveBeenCalledOnce()
  })

  it('follows page scrolling in native fallback and stops tracking after close', async () => {
    vi.useFakeTimers()
    const first = video(0)
    const next = video(600)
    page([first, next])
    Object.assign(document, { pictureInPictureElement: null })
    await togglePageVideo(stepVideoFeed, true, '')
    Object.assign(document, { pictureInPictureElement: first })
    first.getBoundingClientRect = video(-600).getBoundingClientRect
    next.getBoundingClientRect = video(0).getBoundingClientRect
    await vi.advanceTimersByTimeAsync(400)
    expect(next.requestPictureInPicture).toHaveBeenCalledOnce()
    Object.assign(document, { pictureInPictureElement: null })
    await vi.advanceTimersByTimeAsync(400)
    expect(vi.getTimerCount()).toBe(0)
  })
})

import { beforeEach, describe, expect, it } from 'vitest'
import {
  useMiniPlayerStore,
  clampMiniPlayerRect,
  MINI_PLAYER_MIN_WIDTH,
  MINI_PLAYER_MIN_HEIGHT
} from '../src/store/useMiniPlayerStore'
import {
  DETECT_PLAYING_VIDEO_SCRIPT,
  ENTER_MINI_PLAYER_SCRIPT,
  EXIT_MINI_PLAYER_SCRIPT,
  TOGGLE_MINI_VIDEO_PLAY_SCRIPT,
  TOGGLE_MINI_VIDEO_MUTE_SCRIPT,
  PAUSE_MINI_VIDEO_SCRIPT,
  GET_MINI_VIDEO_STATE_SCRIPT,
  MINI_PLAYER_STYLE_ID,
  MINI_PLAYER_VIDEO_ATTR,
  MINI_PLAYER_ANCESTOR_ATTR,
  MINI_PLAYER_HIDDEN_ATTR
} from '../src/lib/miniPlayerScripts'

describe('useMiniPlayerStore', () => {
  beforeEach(() => {
    useMiniPlayerStore.setState({
      tabId: null,
      rect: { x: 800, y: 400, width: 384, height: 216 },
      isPaused: false,
      isMuted: false,
      isInteracting: false,
      dismissedTabIds: {}
    })
  })

  it('opens and closes mini-player cleanly', () => {
    useMiniPlayerStore.getState().openMiniPlayer('tab-yt', { paused: false, muted: true })
    expect(useMiniPlayerStore.getState().tabId).toBe('tab-yt')
    expect(useMiniPlayerStore.getState().isPaused).toBe(false)
    expect(useMiniPlayerStore.getState().isMuted).toBe(true)

    useMiniPlayerStore.getState().closeMiniPlayer('other-tab')
    expect(useMiniPlayerStore.getState().tabId).toBe('tab-yt')

    useMiniPlayerStore.getState().closeMiniPlayer('tab-yt')
    expect(useMiniPlayerStore.getState().tabId).toBeNull()
  })

  it('tracks dismissed tabs until cleared on return', () => {
    useMiniPlayerStore.getState().openMiniPlayer('tab-stream')
    useMiniPlayerStore.getState().dismissMiniPlayer('tab-stream')

    expect(useMiniPlayerStore.getState().tabId).toBeNull()
    expect(useMiniPlayerStore.getState().dismissedTabIds['tab-stream']).toBe(true)

    useMiniPlayerStore.getState().clearDismissed('tab-stream')
    expect(useMiniPlayerStore.getState().dismissedTabIds['tab-stream']).toBeUndefined()
  })

  it('clamps rect to minimum size and viewport boundaries', () => {
    const tooSmall = clampMiniPlayerRect({ x: -50, y: -20, width: 50, height: 40 }, 1280, 720)
    expect(tooSmall.width).toBe(MINI_PLAYER_MIN_WIDTH)
    expect(tooSmall.height).toBe(MINI_PLAYER_MIN_HEIGHT)
    expect(tooSmall.x).toBe(0)
    expect(tooSmall.y).toBe(0)

    const tooBig = clampMiniPlayerRect({ x: 1000, y: 600, width: 2000, height: 1500 }, 1280, 720)
    expect(tooBig.width).toBe(1280 - 16)
    expect(tooBig.height).toBe(720 - 16)
    expect(tooBig.x).toBe(16)
    expect(tooBig.y).toBe(16)
  })

  it('updates media state partially without clobbering unrelated fields', () => {
    useMiniPlayerStore.getState().setMediaState({ isPaused: true })
    expect(useMiniPlayerStore.getState().isPaused).toBe(true)
    expect(useMiniPlayerStore.getState().isMuted).toBe(false)

    useMiniPlayerStore.getState().setMediaState({ isMuted: true })
    expect(useMiniPlayerStore.getState().isPaused).toBe(true)
    expect(useMiniPlayerStore.getState().isMuted).toBe(true)
  })
})

describe('miniPlayerScripts', () => {
  it('contains valid self-contained JS scripts with consistent markers', () => {
    expect(DETECT_PLAYING_VIDEO_SCRIPT).toContain('querySelectorAll(\'video\')')
    expect(DETECT_PLAYING_VIDEO_SCRIPT).toContain('hasPlayingVideo')

    expect(ENTER_MINI_PLAYER_SCRIPT).toContain(MINI_PLAYER_STYLE_ID)
    expect(ENTER_MINI_PLAYER_SCRIPT).toContain(MINI_PLAYER_VIDEO_ATTR)
    expect(ENTER_MINI_PLAYER_SCRIPT).toContain(MINI_PLAYER_ANCESTOR_ATTR)
    expect(ENTER_MINI_PLAYER_SCRIPT).toContain(MINI_PLAYER_HIDDEN_ATTR)
    expect(ENTER_MINI_PLAYER_SCRIPT).toContain('object-fit: contain !important')

    expect(EXIT_MINI_PLAYER_SCRIPT).toContain(MINI_PLAYER_STYLE_ID)
    expect(EXIT_MINI_PLAYER_SCRIPT).toContain(MINI_PLAYER_VIDEO_ATTR)
    expect(EXIT_MINI_PLAYER_SCRIPT).toContain(MINI_PLAYER_ANCESTOR_ATTR)
    expect(EXIT_MINI_PLAYER_SCRIPT).toContain(MINI_PLAYER_HIDDEN_ATTR)
    expect(EXIT_MINI_PLAYER_SCRIPT).toContain("new Event('resize')")

    expect(TOGGLE_MINI_VIDEO_PLAY_SCRIPT).toContain(MINI_PLAYER_VIDEO_ATTR)
    expect(TOGGLE_MINI_VIDEO_MUTE_SCRIPT).toContain(MINI_PLAYER_VIDEO_ATTR)
    expect(PAUSE_MINI_VIDEO_SCRIPT).toContain(MINI_PLAYER_VIDEO_ATTR)
    expect(GET_MINI_VIDEO_STATE_SCRIPT).toContain(MINI_PLAYER_VIDEO_ATTR)
  })
})

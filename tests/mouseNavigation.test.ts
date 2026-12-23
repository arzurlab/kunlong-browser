import { EventEmitter } from 'node:events'
import type { WebContents } from 'electron'
import { describe, expect, it, vi } from 'vitest'
import { attachMouseNavigation } from '../electron/mouseNavigation'

function setup() {
  const contents = new EventEmitter()
  const navigate = vi.fn()
  const preventDefault = vi.fn()
  attachMouseNavigation(contents as WebContents, navigate)
  const send = (type: string, button: string) =>
    contents.emit('before-mouse-event', { preventDefault }, { type, button })
  return { send, navigate, preventDefault }
}

describe('mouse history navigation', () => {
  it.each(['back', 'forward'])('navigates once on release of %s', (button) => {
    const { send, navigate, preventDefault } = setup()
    send('mouseDown', button)
    expect(navigate).not.toHaveBeenCalled()
    send('mouseUp', button)
    expect(navigate).toHaveBeenCalledExactlyOnceWith(button)
    expect(preventDefault).toHaveBeenCalledTimes(2)
  })

  it('leaves ordinary clicks and mouse movement alone', () => {
    const { send, navigate, preventDefault } = setup()
    for (const button of ['left', 'middle', 'right']) {
      send('mouseDown', button)
      send('mouseUp', button)
    }
    send('mouseMove', 'back')
    expect(navigate).not.toHaveBeenCalled()
    expect(preventDefault).not.toHaveBeenCalled()
  })
})

import type { WebContents } from 'electron'

export function attachMouseNavigation(contents: WebContents, navigate: (action: 'back' | 'forward') => void): void {
  contents.on('before-mouse-event', (event, mouse) => {
    if (mouse.type !== 'mouseDown' && mouse.type !== 'mouseUp') return
    // Electron 45 reports side buttons at runtime but omits them from MouseInputEvent.
    const button: string | undefined = mouse.button
    if (button !== 'back' && button !== 'forward') return

    // Consume both halves of the click so the page can't also navigate.
    event.preventDefault()
    if (mouse.type === 'mouseUp') navigate(button)
  })
}

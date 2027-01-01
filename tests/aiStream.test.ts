import { afterEach, describe, expect, it, vi } from 'vitest'
import type { WebContents } from 'electron'
import { askPage, cancelAsk } from '../electron/essentials/localAi'
import type { AiChunk } from '../src/types/essentials'

const question = {
  id: 'test', model: 'test', question: 'How many?', pageTitle: 'Example',
  pageUrl: 'https://example.org', pageText: 'Two', history: []
}
const provider = { baseUrl: 'https://example.org/v1', apiKey: 'test' }

function client(response: Response) {
  const chunks: AiChunk[] = []
  const fetch = vi.fn().mockResolvedValue(response)
  const sender = {
    session: { fetch }, once: vi.fn(), off: vi.fn(), isDestroyed: () => false,
    send: (_channel: string, chunk: AiChunk) => chunks.push(chunk)
  } as unknown as WebContents
  return { sender, chunks, fetch }
}

afterEach(() => vi.unstubAllGlobals())

describe('Ask this page', () => {
  it('preserves split UTF-8 and the last SSE record without a newline', async () => {
    const bytes = new TextEncoder().encode(': comment\r\ndata: {"choices":[{"delta":{"content":"សួស្តី"}}]}\r\n\r\ndata: {"choices":[{"delta":{"content":"!"}}]}')
    const stream = new ReadableStream({
      start(controller) {
        for (const b of bytes) controller.enqueue(Uint8Array.of(b))
        controller.close()
      }
    })
    const { sender, chunks, fetch } = client(new Response(stream))
    await askPage(sender, { ...question, provider })
    expect(chunks.map(c => c.text)).toEqual(['សួស្តី', '!', ''])
    expect(chunks.at(-1)?.done).toBe(true)
    expect(fetch).toHaveBeenCalledWith('https://example.org/v1/chat/completions', expect.objectContaining({
      credentials: 'omit', redirect: 'error', headers: expect.objectContaining({ Authorization: 'Bearer test' })
    }))
  })

  it('keeps the last local Ollama record on loopback', async () => {
    const { sender, chunks, fetch } = client(new Response('{"message":{"content":"two"},"done":true}'))
    vi.stubGlobal('fetch', fetch)
    await askPage(sender, question)
    expect(fetch.mock.calls[0][0]).toBe('http://127.0.0.1:11434/api/chat')
    expect(chunks.map(c => c.text)).toEqual(['two', ''])
  })

  it('handles JSON when the endpoint ignores the streaming option', async () => {
    const { sender, chunks } = client(Response.json({ choices: [{ message: { content: 'two' } }] }))
    await askPage(sender, { ...question, provider })
    expect(chunks[0].text).toBe('two')
  })

  it.each([
    ['data: {"error":{"message":"busy"}}', 'busy'],
    ['data: [DONE]', 'no text']
  ])('reports an unsuccessful stream ending in %s', async (body, error) => {
    const { sender, chunks } = client(new Response(body))
    await askPage(sender, { ...question, provider })
    expect(chunks.at(-1)?.error).toContain(error)
    expect(chunks.at(-1)?.done).toBe(true)
  })

  it('reports a broken connection after delivering partial content', async () => {
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('data: {"choices":[{"delta":{"content":"first"}}]}\n'))
      },
      pull(controller) { controller.error(new Error('interrupted')) }
    })
    const { sender, chunks } = client(new Response(stream))
    await askPage(sender, { ...question, provider })
    expect(chunks[0].text).toBe('first')
    expect(chunks[1].error).toBe('interrupted')
  })

  it('ends an outstanding request on cancel', async () => {
    const { sender, chunks, fetch } = client(new Response())
    fetch.mockImplementationOnce((_url, init) => new Promise((_, reject) => {
      init.signal.addEventListener('abort', () => reject(new Error('aborted')))
    }))
    const request = askPage(sender, { ...question, provider })
    expect(cancelAsk(question.id)).toBe(true)
    await request
    expect(chunks).toEqual([{ id: 'test', done: true, text: '', error: undefined }])
    expect(cancelAsk(question.id)).toBe(false)
  })

  it('validates the destination before sending any page text', async () => {
    const { sender, chunks, fetch } = client(new Response())
    await askPage(sender, { ...question, provider: { ...provider, baseUrl: 'http://example.org' } })
    expect(fetch).not.toHaveBeenCalled()
    expect(chunks[0].error).toContain('https')
  })
})

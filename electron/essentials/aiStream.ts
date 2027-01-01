/** Decode UTF-8 across transport chunks, including the last record at EOF. */
export async function* readAiLines(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let ended = false
  try {
    while (true) {
      const { value, done } = await reader.read()
      ended = done
      buffer += decoder.decode(value, { stream: !done })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        if (line.trim()) yield line.trim()
      }
      if (done) {
        if (buffer.trim()) yield buffer.trim()
        return
      }
    }
  } finally {
    // A provider may send [DONE] before closing the connection.
    if (!ended) void reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}

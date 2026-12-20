import { beforeEach, describe, expect, it, vi } from 'vitest'

const { historyServiceMock, pageIndexMock } = vi.hoisted(() => ({
  historyServiceMock: {
    recordVisit: vi.fn(() => ({
      id: 'h1',
      url: 'https://example.com',
      title: 'Example',
      visitedAt: '2026-01-01T00:00:00.000Z',
      visitCount: 1
    })),
    getHistory: vi.fn(() => ({
      entries: [{ id: 'h1', url: 'https://example.com', title: 'Example', visitedAt: '2026-01-01T00:00:00.000Z', visitCount: 1 }],
      total: 1
    })),
    searchHistory: vi.fn(() => [
      { id: 'h1', url: 'https://example.com', title: 'Example', visitedAt: '2026-01-01T00:00:00.000Z', visitCount: 1 }
    ]),
    getAllEntries: vi.fn(() => [
      { id: 'h1', url: 'https://example.com', title: 'Example', visitedAt: '2026-01-01T00:00:00.000Z', visitCount: 1 }
    ]),
    deleteItem: vi.fn(() => true),
    deleteByUrl: vi.fn(() => true),
    clearHistory: vi.fn(() => true)
  },
  pageIndexMock: {
    removeUrl: vi.fn(),
    removeSince: vi.fn(),
    clear: vi.fn()
  }
}))

vi.mock('../electron/storage/historyService', () => ({ historyService: historyServiceMock }))
vi.mock('../electron/smart/pageIndex', () => ({ pageIndex: pageIndexMock }))
vi.mock('../electron/security', () => ({
  Schemas: {
    historyRecord: null,
    historyGet: null,
    historySearch: null,
    historyDelete: null,
    historyDeleteByUrl: null,
    historyClear: null
  },
  secureHandle: (ipcMain: any, channel: string, _schema: unknown, handler: (...args: any[]) => any) => {
    ipcMain.handle(channel, handler)
  }
}))

import { register as registerHistory } from '../electron/ipc/history'

describe('private window history IPC isolation', () => {
  const handlers = new Map<string, (...args: any[]) => Promise<any>>()
  const fakeIpcMain = {
    handle: (channel: string, fn: (...args: any[]) => Promise<any>) => {
      handlers.set(channel, fn)
    }
  } as any

  const privateSender = { id: 1 } as any
  const normalSender = { id: 2 } as any

  beforeEach(() => {
    handlers.clear()
    vi.clearAllMocks()
    registerHistory(fakeIpcMain, (sender) => sender === privateSender)
  })

  it('blocks private windows from reading, searching, recording, or mutating normal history', async () => {
    const privateEvent = { sender: privateSender }

    expect(await handlers.get('history:record')!(privateEvent, { url: 'https://secret.test', title: 'Secret' })).toBeNull()
    expect(await handlers.get('history:get')!(privateEvent, { limit: 50 })).toEqual({ entries: [], total: 0 })
    expect(await handlers.get('history:search')!(privateEvent, { query: 'example', limit: 8 })).toEqual([])
    expect(await handlers.get('history:delete')!(privateEvent, 'h1')).toBe(false)
    expect(await handlers.get('history:deleteByUrl')!(privateEvent, 'https://example.com')).toBe(false)
    expect(await handlers.get('history:clear')!(privateEvent, 'all')).toBe(false)

    expect(historyServiceMock.recordVisit).not.toHaveBeenCalled()
    expect(historyServiceMock.getHistory).not.toHaveBeenCalled()
    expect(historyServiceMock.searchHistory).not.toHaveBeenCalled()
    expect(historyServiceMock.deleteItem).not.toHaveBeenCalled()
    expect(historyServiceMock.deleteByUrl).not.toHaveBeenCalled()
    expect(historyServiceMock.clearHistory).not.toHaveBeenCalled()
    expect(pageIndexMock.removeUrl).not.toHaveBeenCalled()
    expect(pageIndexMock.clear).not.toHaveBeenCalled()
  })

  it('allows normal windows to access and manage history as usual', async () => {
    const normalEvent = { sender: normalSender }

    expect(await handlers.get('history:record')!(normalEvent, { url: 'https://example.com', title: 'Example' })).toMatchObject({
      id: 'h1'
    })
    expect((await handlers.get('history:get')!(normalEvent, {})).total).toBe(1)
    expect((await handlers.get('history:search')!(normalEvent, { query: 'example' })).length).toBe(1)
    expect(await handlers.get('history:delete')!(normalEvent, 'h1')).toBe(true)
    expect(await handlers.get('history:deleteByUrl')!(normalEvent, 'https://example.com')).toBe(true)
    expect(await handlers.get('history:clear')!(normalEvent, 'all')).toBe(true)

    expect(historyServiceMock.recordVisit).toHaveBeenCalledTimes(1)
    expect(historyServiceMock.getHistory).toHaveBeenCalledTimes(1)
    expect(historyServiceMock.searchHistory).toHaveBeenCalledTimes(1)
    expect(historyServiceMock.deleteItem).toHaveBeenCalledWith('h1')
    expect(historyServiceMock.deleteByUrl).toHaveBeenCalledWith('https://example.com')
    expect(historyServiceMock.clearHistory).toHaveBeenCalledWith('all')
    expect(pageIndexMock.clear).toHaveBeenCalledTimes(1)
  })
})

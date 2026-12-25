import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { isLocalOrPrivateAddress, isUrl, normalizeUrl } from '@/lib/searchEngines'
import { describeLoadError } from '@/lib/netErrors'

describe('local network IP and port access', () => {
  it('declares NSLocalNetworkUsageDescription in macOS electron-builder config', () => {
    const configPath = path.resolve(__dirname, '../electron-builder.yml')
    const yml = fs.readFileSync(configPath, 'utf8')
    expect(yml).toMatch(/^\s+NSLocalNetworkUsageDescription:\s+.+/m)
  })

  it('recognizes and normalizes LAN IP addresses with ports as http URLs', () => {
    const cases = [
      ['192.168.100.52:8080', 'http://192.168.100.52:8080'],
      ['http://192.168.100.52:8080/', 'http://192.168.100.52:8080/'],
      ['10.0.0.5:3000/api', 'http://10.0.0.5:3000/api'],
      ['172.16.0.1:8443', 'http://172.16.0.1:8443'],
      ['127.0.0.1:5173', 'http://127.0.0.1:5173'],
      ['[::1]:3000', 'http://[::1]:3000']
    ] as const

    for (const [input, expected] of cases) {
      expect(isUrl(input), input).toBe(true)
      expect(normalizeUrl(input), input).toBe(expected)
      expect(isLocalOrPrivateAddress(input.replace(/^https?:\/\//i, '')), input).toBe(true)
    }

    expect(isLocalOrPrivateAddress('example.com')).toBe(false)
    expect(isLocalOrPrivateAddress('8.8.8.8:80')).toBe(false)
  })

  it('explains Local Network permission when ERR_ADDRESS_UNREACHABLE happens on a LAN IP', () => {
    const localErr = describeLoadError(-109, 'ERR_ADDRESS_UNREACHABLE', 'http://192.168.100.52:8080/')
    expect(localErr.title).toBe('Local address can’t be reached')
    expect(localErr.text).toContain('192.168.100.52:8080')
    expect(localErr.text).toContain('Local Network')

    const publicErr = describeLoadError(-109, 'ERR_ADDRESS_UNREACHABLE', 'https://example.com/')
    expect(publicErr.title).toBe('The site can’t be reached')
  })
})

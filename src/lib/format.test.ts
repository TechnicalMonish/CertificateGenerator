import { describe, expect, it } from 'vitest'
import { fileSafeName, formatBytes, todayStamp } from './format'

describe('format helpers', () => {
  it('creates safe, readable certificate file names', () => {
    expect(fileSafeName('  José / Rivera: Award?  ')).toBe('Jose Rivera Award')
    expect(fileSafeName('***')).toBe('certificate')
  })

  it('formats bytes for batch summaries', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(1536)).toBe('1.5 KB')
    expect(formatBytes(12 * 1024 * 1024)).toBe('12 MB')
  })

  it('uses a stable local date stamp', () => {
    expect(todayStamp(new Date(2026, 2, 9))).toBe('2026-03-09')
  })
})

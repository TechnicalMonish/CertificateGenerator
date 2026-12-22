import { describe, expect, it } from 'vitest'
import type { Row } from 'read-excel-file/browser'
import { extractNames, extractParticipants, prepareSheet } from './excel'

describe('Excel roster preparation', () => {
  it('finds the first populated header row and labels duplicate columns', () => {
    const rows: Row[] = [
      [null, null],
      ['Name', 'Name', 'Team'],
      ['Aarav Mehta', 'A. Mehta', 'Events'],
      ['Isha Reddy', null, 'Design'],
    ]

    const sheet = prepareSheet('Attendees', rows)

    expect(sheet.headerRowIndex).toBe(1)
    expect(sheet.headers.map((header) => header.label)).toEqual(['Name', 'Name (2)', 'Team'])
    expect(sheet.headers[0]?.populatedRows).toBe(2)
  })

  it('extracts one chosen name column and skips empty rows', () => {
    const sheet = prepareSheet('Attendees', [
      ['Full Name'],
      ['  Maya   Singh  '],
      [null],
      [42],
    ])

    expect(extractNames(sheet, 0)).toEqual({
      names: ['Maya Singh', '42'],
      skippedRows: 1,
    })
  })

  it('keeps each participant name paired with the email from its row', () => {
    const sheet = prepareSheet('Attendees', [
      ['Name', 'Email'],
      ['Aarav Mehta', 'AARAV@example.org'],
      ['Isha Reddy', 'not-an-email'],
      [null, 'unused@example.org'],
    ])

    expect(extractParticipants(sheet, 0, 1)).toEqual({
      names: ['Aarav Mehta', 'Isha Reddy'],
      participants: [
        { rowNumber: 2, name: 'Aarav Mehta', email: 'aarav@example.org', emailValid: true },
        { rowNumber: 3, name: 'Isha Reddy', email: 'not-an-email', emailValid: false },
      ],
      skippedRows: 1,
      invalidEmailRows: 1,
    })
  })
})

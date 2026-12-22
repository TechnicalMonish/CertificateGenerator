import type { CellValue, Row, Sheet } from 'read-excel-file/browser'
import type { ColumnOption, Participant, RosterSheet, RosterWorkbook } from '../types'

export const MAX_ATTENDEES = 1000
const MAX_WORKBOOK_BYTES = 15 * 1024 * 1024
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function cellText(value: CellValue | null | undefined) {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) return value.toLocaleDateString()
  const printable = Array.from(String(value), (character) => {
    const code = character.charCodeAt(0)
    return code < 32 || code === 127 ? ' ' : character
  }).join('')
  return printable.replace(/\s+/g, ' ').trim()
}

function columnLetter(index: number) {
  let value = index + 1
  let result = ''
  while (value > 0) {
    const remainder = (value - 1) % 26
    result = String.fromCharCode(65 + remainder) + result
    value = Math.floor((value - 1) / 26)
  }
  return result
}

function makeUniqueLabels(labels: string[]) {
  const seen = new Map<string, number>()
  return labels.map((label) => {
    const key = label.toLocaleLowerCase()
    const count = (seen.get(key) ?? 0) + 1
    seen.set(key, count)
    return count === 1 ? label : `${label} (${count})`
  })
}

export function prepareSheet(name: string, data: readonly Row[]): RosterSheet {
  const headerRowIndex = data.findIndex((row) => row.some((cell) => cellText(cell) !== ''))
  if (headerRowIndex < 0) {
    return { name, headers: [], rows: [], headerRowIndex: 0 }
  }

  const dataRows = data.slice(headerRowIndex + 1)
  const width = Math.max(data[headerRowIndex]?.length ?? 0, ...dataRows.map((row) => row.length))
  const headerCells = Array.from({ length: width }, (_, index) => {
    const label = cellText(data[headerRowIndex]?.[index])
    return label || `Column ${columnLetter(index)}`
  })
  const uniqueLabels = makeUniqueLabels(headerCells)
  const headers: ColumnOption[] = uniqueLabels.map((label, index) => ({
    index,
    label,
    populatedRows: dataRows.reduce((count, row) => count + (cellText(row[index]) ? 1 : 0), 0),
  }))

  return { name, headers, rows: dataRows, headerRowIndex }
}

export function extractParticipants(sheet: RosterSheet, nameColumnIndex: number, emailColumnIndex: number | null) {
  const participants: Participant[] = []
  let skippedRows = 0

  sheet.rows.forEach((row, index) => {
    const name = cellText(row[nameColumnIndex] as CellValue | null | undefined)
    if (!name) {
      skippedRows += 1
      return
    }
    const email = emailColumnIndex === null
      ? ''
      : cellText(row[emailColumnIndex] as CellValue | null | undefined).toLocaleLowerCase()
    participants.push({
      rowNumber: sheet.headerRowIndex + index + 2,
      name,
      email,
      emailValid: EMAIL_PATTERN.test(email),
    })
  })

  if (participants.length > MAX_ATTENDEES) {
    throw new Error(`This workbook has ${participants.length.toLocaleString()} names. CertForge supports up to ${MAX_ATTENDEES.toLocaleString()} per batch.`)
  }

  return {
    participants,
    names: participants.map((participant) => participant.name),
    skippedRows,
    invalidEmailRows: participants.filter((participant) => !participant.emailValid).length,
  }
}

export function extractNames(sheet: RosterSheet, columnIndex: number) {
  const extracted = extractParticipants(sheet, columnIndex, null)
  return { names: extracted.names, skippedRows: extracted.skippedRows }
}

function suggestedNameColumn(sheet: RosterSheet) {
  const named = sheet.headers.find((header) => /(^|\s)(full\s*)?name(s)?($|\s)|attendee|participant/i.test(header.label))
  return named?.index ?? sheet.headers.find((header) => header.populatedRows > 0)?.index ?? null
}

function suggestedEmailColumn(sheet: RosterSheet) {
  return sheet.headers.find((header) => /e-?mail|email address|recipient/i.test(header.label))?.index ?? null
}

function extractForColumns(sheet: RosterSheet, nameColumnIndex: number | null, emailColumnIndex: number | null) {
  return nameColumnIndex === null
    ? { names: [], participants: [], skippedRows: 0, invalidEmailRows: 0 }
    : extractParticipants(sheet, nameColumnIndex, emailColumnIndex)
}

export async function parseWorkbook(file: File): Promise<RosterWorkbook> {
  if (!file.name.toLocaleLowerCase().endsWith('.xlsx')) {
    throw new Error('Choose an Excel .xlsx workbook.')
  }
  if (file.size > MAX_WORKBOOK_BYTES) {
    throw new Error('The workbook is larger than 15 MB. Split the attendee list and try again.')
  }

  let parsedSheets: Sheet[]
  try {
    const { default: readXlsxFile } = await import('read-excel-file/browser')
    parsedSheets = await readXlsxFile(file, { trim: true })
  } catch {
    throw new Error('The workbook could not be read. Open it in Excel, save it as .xlsx, and try again.')
  }

  const sheets = parsedSheets.map((sheet) => prepareSheet(sheet.sheet, sheet.data))
  const firstUsableSheet = sheets.findIndex((sheet) => sheet.headers.some((header) => header.populatedRows > 0))
  if (firstUsableSheet < 0) {
    throw new Error('No attendee data was found in this workbook.')
  }

  const activeSheetIndex = firstUsableSheet
  const sheet = sheets[activeSheetIndex]!
  const activeColumnIndex = suggestedNameColumn(sheet)
  const activeEmailColumnIndex = suggestedEmailColumn(sheet)
  const extracted = extractForColumns(sheet, activeColumnIndex, activeEmailColumnIndex)

  return {
    file,
    fileName: file.name,
    sheets,
    activeSheetIndex,
    activeColumnIndex,
    activeEmailColumnIndex,
    ...extracted,
  }
}

export function selectWorkbookSheet(workbook: RosterWorkbook, sheetIndex: number): RosterWorkbook {
  const sheet = workbook.sheets[sheetIndex]
  if (!sheet) return workbook
  const activeColumnIndex = suggestedNameColumn(sheet)
  const activeEmailColumnIndex = suggestedEmailColumn(sheet)
  return {
    ...workbook,
    activeSheetIndex: sheetIndex,
    activeColumnIndex,
    activeEmailColumnIndex,
    ...extractForColumns(sheet, activeColumnIndex, activeEmailColumnIndex),
  }
}

export function selectNameColumn(workbook: RosterWorkbook, columnIndex: number): RosterWorkbook {
  const sheet = workbook.sheets[workbook.activeSheetIndex]
  if (!sheet) return workbook
  return {
    ...workbook,
    activeColumnIndex: columnIndex,
    ...extractForColumns(sheet, columnIndex, workbook.activeEmailColumnIndex),
  }
}

export function selectEmailColumn(workbook: RosterWorkbook, columnIndex: number | null): RosterWorkbook {
  const sheet = workbook.sheets[workbook.activeSheetIndex]
  if (!sheet) return workbook
  return {
    ...workbook,
    activeEmailColumnIndex: columnIndex,
    ...extractForColumns(sheet, workbook.activeColumnIndex, columnIndex),
  }
}

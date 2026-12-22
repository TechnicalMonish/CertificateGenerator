export type WorkflowStep = 'template' | 'roster' | 'design' | 'export'

export type BuiltInTemplateId = 'midnight-keynote' | 'orange-orbit' | 'cloud-grid' | 'summit-map' | 'pixel-stage'

export interface TemplateEditorConfig {
  templateId: BuiltInTemplateId
  certificateTitle: string
  presentationLine: string
  eventName: string
  eventEdition: string
  dateLine: string
  locationLine: string
  leftSignerName: string
  leftSignerRole: string
  rightSignerName: string
  rightSignerRole: string
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  logoDataUrl: string | null
  leftSignatureDataUrl: string | null
  rightSignatureDataUrl: string | null
}

export interface TemplateAsset {
  file: File
  url: string
  name: string
  mimeType: 'image/png' | 'image/jpeg'
  width: number
  height: number
  size: number
  source?: 'upload' | 'builtin'
  builtInConfig?: TemplateEditorConfig
}

export interface ColumnOption {
  index: number
  label: string
  populatedRows: number
}

export interface RosterSheet {
  name: string
  headers: ColumnOption[]
  rows: readonly (readonly unknown[])[]
  headerRowIndex: number
}

export interface Participant {
  rowNumber: number
  name: string
  email: string
  emailValid: boolean
}

export interface RosterWorkbook {
  file: File
  fileName: string
  sheets: RosterSheet[]
  activeSheetIndex: number
  activeColumnIndex: number | null
  activeEmailColumnIndex: number | null
  names: string[]
  participants: Participant[]
  skippedRows: number
  invalidEmailRows: number
}

export type CertificateFont =
  | 'Cinzel'
  | 'Libre Baskerville'
  | 'Great Vibes'
  | 'Montserrat Variable'

export type TextAlignment = 'left' | 'center' | 'right'

export interface NameStyle {
  x: number
  y: number
  fontFamily: CertificateFont
  fontSize: number
  color: string
  fontWeight: 400 | 600 | 700
  maxWidth: number
  alignment: TextAlignment
}

export type ExportFormat = 'pdf-zip' | 'png-zip' | 'combined-pdf'

export interface GeneratedBatch {
  blob: Blob
  fileName: string
  format: ExportFormat
  count: number
}

export interface GenerationProgress {
  completed: number
  total: number
  attendee: string
}

export interface EmailTemplate {
  fromName: string
  replyTo: string
  subject: string
  heading: string
  message: string
}

export interface EmailServiceConfig {
  enabled: boolean
  previewMode: boolean
  region: string
  fromEmail: string
  maxPdfBytes: number
  maxPreviewBytes: number
}

export type EmailDeliveryStatus = 'pending' | 'sending' | 'sent' | 'failed' | 'skipped'

export interface EmailDelivery {
  participant: Participant
  status: EmailDeliveryStatus
  error?: string
  messageId?: string
}

export interface Notice {
  id: number
  tone: 'success' | 'error' | 'info'
  message: string
}

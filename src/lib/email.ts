import type { EmailServiceConfig, EmailTemplate, EmailThemeId, Participant, TemplateAsset, TextLayer } from '../types'
import { canvasBlob, ensureCertificateFonts, loadImage, renderCertificateCanvas } from './certificate'
import { fileSafeName } from './format'

export const EMAIL_THEME_OPTIONS: readonly {
  id: EmailThemeId
  label: string
  description: string
  colors: readonly [string, string, string]
}[] = [
  { id: 'gallery', label: 'Gallery Frame', description: 'Bone paper, forest ink, and a quiet coral rule.', colors: ['#f6f0e2', '#182a24', '#e5573f'] },
  { id: 'midnight', label: 'Midnight Laurels', description: 'Deep forest stage with warm gold ceremony.', colors: ['#162620', '#f1c75b', '#f6f0e2'] },
  { id: 'celebration', label: 'Paper Celebration', description: 'Bright coral, sage, and cut-paper confetti.', colors: ['#e5573f', '#81a88c', '#fffaf0'] },
]

export const DEFAULT_EMAIL_TEMPLATE: EmailTemplate = {
  themeId: 'gallery',
  fromName: 'eCertify',
  replyTo: '',
  subject: 'Your {{event}} certificate, {{name}}',
  heading: 'Your certificate is ready',
  message: 'Thank you for being part of {{event}}. We are pleased to share your personalized certificate below.\n\nYou can also download the print-quality PDF attached to this email.',
}

export function personalize(value: string, participant: Participant, eventName: string, dateLine: string) {
  return value
    .replaceAll('{{name}}', participant.name)
    .replaceAll('{{email}}', participant.email)
    .replaceAll('{{event}}', eventName)
    .replaceAll('{{date}}', dateLine)
}

export async function getEmailServiceConfig(): Promise<EmailServiceConfig> {
  const response = await fetch('/api/email/config', { credentials: 'same-origin' })
  if (response.status === 401) throw new Error('Your administrator session expired. Sign in again.')
  if (!response.ok) throw new Error('The email service is unavailable.')
  return response.json() as Promise<EmailServiceConfig>
}

export async function createEmailAssetGenerator(template: TemplateAsset, layers: readonly TextLayer[]) {
  const [{ jsPDF }, image] = await Promise.all([
    import('jspdf'),
    loadImage(template.url),
    ensureCertificateFonts(layers),
  ])

  return async (name: string) => {
    const canvas = renderCertificateCanvas(image, name, layers)
    const orientation = canvas.width >= canvas.height ? 'landscape' : 'portrait'
    const pdf = new jsPDF({ orientation, unit: 'px', format: [canvas.width, canvas.height], compress: true, hotfixes: ['px_scaling'] })
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, canvas.width, canvas.height, undefined, 'FAST')
    const certificatePdf = pdf.output('blob')

    const scale = Math.min(1, 1200 / canvas.width)
    const previewCanvas = document.createElement('canvas')
    previewCanvas.width = Math.round(canvas.width * scale)
    previewCanvas.height = Math.round(canvas.height * scale)
    const previewContext = previewCanvas.getContext('2d', { alpha: false })
    if (!previewContext) throw new Error('The email preview image could not be created.')
    previewContext.drawImage(canvas, 0, 0, previewCanvas.width, previewCanvas.height)
    const certificatePreview = await canvasBlob(previewCanvas, 'image/jpeg', 0.82)

    return { certificatePdf, certificatePreview }
  }
}

interface SendCertificateEmailInput {
  participant: Participant
  template: EmailTemplate
  eventName: string
  dateLine: string
  certificatePdf: Blob
  certificatePreview: Blob
}

export async function sendCertificateEmail({ participant, template, eventName, dateLine, certificatePdf, certificatePreview }: SendCertificateEmailInput) {
  const data = new FormData()
  data.set('recipientName', participant.name)
  data.set('recipientEmail', participant.email)
  data.set('fromName', template.fromName)
  data.set('replyTo', template.replyTo)
  data.set('themeId', template.themeId)
  data.set('subject', personalize(template.subject, participant, eventName, dateLine))
  data.set('heading', personalize(template.heading, participant, eventName, dateLine))
  data.set('message', personalize(template.message, participant, eventName, dateLine))
  const fileBase = fileSafeName(participant.name)
  data.set('certificatePdf', new File([certificatePdf], `${fileBase}.pdf`, { type: 'application/pdf' }))
  data.set('certificatePreview', new File([certificatePreview], `${fileBase}.jpg`, { type: 'image/jpeg' }))

  const response = await fetch('/api/email/send', {
    method: 'POST',
    body: data,
    credentials: 'same-origin',
    headers: { 'X-eCertify-Request': 'email-delivery' },
  })
  const result = await response.json() as { messageId?: string; error?: string }
  if (!response.ok) throw new Error(result.error || 'The certificate email could not be sent.')
  return result.messageId || 'accepted'
}

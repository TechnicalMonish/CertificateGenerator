import type {
  ExportFormat,
  GeneratedBatch,
  GenerationProgress,
  NameStyle,
  TemplateAsset,
} from '../types'
import { canvasBlob, ensureCertificateFont, loadImage, renderCertificateCanvas } from './certificate'
import { fileSafeName, todayStamp } from './format'

interface GenerateBatchOptions {
  template: TemplateAsset
  names: readonly string[]
  style: NameStyle
  format: ExportFormat
  signal?: AbortSignal
  onProgress?: (progress: GenerationProgress) => void
}

function assertNotAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException('Certificate generation was cancelled.', 'AbortError')
}

function nextFileName(name: string, seen: Map<string, number>) {
  const base = fileSafeName(name)
  const key = base.toLocaleLowerCase()
  const occurrence = (seen.get(key) ?? 0) + 1
  seen.set(key, occurrence)
  return occurrence === 1 ? base : `${base}-${occurrence}`
}

function yieldToBrowser() {
  return new Promise<void>((resolve) => window.setTimeout(resolve, 0))
}

export async function generateBatch({
  template,
  names,
  style,
  format,
  signal,
  onProgress,
}: GenerateBatchOptions): Promise<GeneratedBatch> {
  if (names.length === 0) throw new Error('Add at least one attendee before generating certificates.')
  assertNotAborted(signal)

  const [{ jsPDF }, { default: JSZip }] = await Promise.all([
    import('jspdf'),
    import('jszip'),
  ])
  const pdfForCanvas = (canvas: HTMLCanvasElement) => {
    const orientation = canvas.width >= canvas.height ? 'landscape' : 'portrait'
    return new jsPDF({
      orientation,
      unit: 'px',
      format: [canvas.width, canvas.height],
      compress: true,
      hotfixes: ['px_scaling'],
    })
  }
  const addCanvasToPdf = (pdf: InstanceType<typeof jsPDF>, canvas: HTMLCanvasElement) => {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.94)
    pdf.addImage(dataUrl, 'JPEG', 0, 0, canvas.width, canvas.height, undefined, 'FAST')
  }

  await ensureCertificateFont(style)
  const image = await loadImage(template.url)
  const seenNames = new Map<string, number>()
  const stamp = todayStamp()
  const zip = format === 'combined-pdf' ? null : new JSZip()
  let combinedPdf: InstanceType<typeof jsPDF> | null = null

  for (let index = 0; index < names.length; index += 1) {
    assertNotAborted(signal)
    const attendee = names[index]!
    const canvas = renderCertificateCanvas(image, attendee, style)
    const safeName = nextFileName(attendee, seenNames)

    if (format === 'png-zip') {
      const png = await canvasBlob(canvas, 'image/png')
      zip!.file(`${safeName}.png`, png)
    } else if (format === 'pdf-zip') {
      const pdf = pdfForCanvas(canvas)
      addCanvasToPdf(pdf, canvas)
      zip!.file(`${safeName}.pdf`, pdf.output('arraybuffer'))
    } else {
      if (!combinedPdf) {
        combinedPdf = pdfForCanvas(canvas)
      } else {
        const orientation = canvas.width >= canvas.height ? 'landscape' : 'portrait'
        combinedPdf.addPage([canvas.width, canvas.height], orientation)
      }
      addCanvasToPdf(combinedPdf, canvas)
    }

    onProgress?.({ completed: index + 1, total: names.length, attendee })
    if ((index + 1) % 4 === 0) await yieldToBrowser()
  }

  assertNotAborted(signal)
  if (combinedPdf) {
    return {
      blob: combinedPdf.output('blob'),
      fileName: `certforge-certificates-${stamp}.pdf`,
      format,
      count: names.length,
    }
  }

  const blob = await zip!.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 4 },
  })
  return {
    blob,
    fileName: `certforge-certificates-${stamp}.zip`,
    format,
    count: names.length,
  }
}

export function estimatedBatchSize(templateBytes: number, count: number, format: ExportFormat) {
  const minimumPerCertificate = format === 'png-zip' ? 120_000 : 90_000
  const sourceRatio = format === 'png-zip' ? 1.05 : 0.9
  const perCertificate = Math.max(minimumPerCertificate, Math.round(templateBytes * sourceRatio))
  return perCertificate * count
}

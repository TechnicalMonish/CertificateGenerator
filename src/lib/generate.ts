import type {
  ExportFormat,
  GeneratedBatch,
  GenerationProgress,
  TemplateAsset,
  TextLayer,
} from '../types'
import { canvasBlob, ensureCertificateFonts, loadImage, renderCertificateCanvas } from './certificate'
import { fileSafeName, todayStamp } from './format'

interface GenerateBatchOptions {
  template: TemplateAsset
  names: readonly string[]
  layers: readonly TextLayer[]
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
  layers,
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
    return new jsPDF({ orientation, unit: 'px', format: [canvas.width, canvas.height], compress: true, hotfixes: ['px_scaling'] })
  }
  const addCanvasToPdf = (pdf: InstanceType<typeof jsPDF>, canvas: HTMLCanvasElement) => {
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, canvas.width, canvas.height, undefined, 'FAST')
  }

  await ensureCertificateFonts(layers)
  const image = await loadImage(template.url)
  const seenNames = new Map<string, number>()
  const stamp = todayStamp()
  const zip = format === 'combined-pdf' ? null : new JSZip()
  let combinedPdf: InstanceType<typeof jsPDF> | null = null

  for (let index = 0; index < names.length; index += 1) {
    assertNotAborted(signal)
    const attendee = names[index]!
    const canvas = renderCertificateCanvas(image, attendee, layers)
    const safeName = nextFileName(attendee, seenNames)

    if (format === 'png-zip') {
      zip!.file(`${safeName}.png`, await canvasBlob(canvas, 'image/png'))
    } else if (format === 'pdf-zip') {
      const pdf = pdfForCanvas(canvas)
      addCanvasToPdf(pdf, canvas)
      zip!.file(`${safeName}.pdf`, pdf.output('arraybuffer'))
    } else {
      if (!combinedPdf) combinedPdf = pdfForCanvas(canvas)
      else combinedPdf.addPage([canvas.width, canvas.height], canvas.width >= canvas.height ? 'landscape' : 'portrait')
      addCanvasToPdf(combinedPdf, canvas)
    }

    onProgress?.({ completed: index + 1, total: names.length, attendee })
    if ((index + 1) % 4 === 0) await yieldToBrowser()
  }

  assertNotAborted(signal)
  if (combinedPdf) {
    return { blob: combinedPdf.output('blob'), fileName: `ecertify-certificates-${stamp}.pdf`, format, count: names.length }
  }

  const blob = await zip!.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 4 } })
  return { blob, fileName: `ecertify-certificates-${stamp}.zip`, format, count: names.length }
}

export function estimatedBatchSize(templateBytes: number, count: number, format: ExportFormat) {
  const minimumPerCertificate = format === 'png-zip' ? 120_000 : 90_000
  const sourceRatio = format === 'png-zip' ? 1.05 : 0.9
  return Math.max(minimumPerCertificate, Math.round(templateBytes * sourceRatio)) * count
}

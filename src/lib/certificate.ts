import type { CertificateFont, NameStyle, TextLayer } from '../types'
import { clamp } from './format'

export const FONT_OPTIONS: readonly { value: CertificateFont; label: string; character: string; singleWeight?: boolean }[] = [
  { value: 'Cinzel', label: 'Cinzel', character: 'Ceremonial capitals' },
  { value: 'Libre Baskerville', label: 'Libre Baskerville', character: 'Classic editorial' },
  { value: 'Great Vibes', label: 'Great Vibes', character: 'Formal signature', singleWeight: true },
  { value: 'Montserrat Variable', label: 'Montserrat', character: 'Clean modern' },
  { value: 'Alex Brush', label: 'Alex Brush', character: 'Elegant calligraphy', singleWeight: true },
  { value: 'Bebas Neue', label: 'Bebas Neue', character: 'Tall display', singleWeight: true },
  { value: 'Marcellus', label: 'Marcellus', character: 'Inscription serif', singleWeight: true },
  { value: 'Sacramento', label: 'Sacramento', character: 'Relaxed script', singleWeight: true },
  { value: 'Caveat Variable', label: 'Caveat', character: 'Handwritten note' },
  { value: 'Unbounded Variable', label: 'Unbounded', character: 'Contemporary display' },
]

let measurementCanvas: HTMLCanvasElement | null = null

function fontDeclaration(style: NameStyle, size: number) {
  return `${style.fontWeight} ${size}px "${style.fontFamily}", serif`
}

function getMeasurementContext() {
  if (!measurementCanvas) measurementCanvas = document.createElement('canvas')
  return measurementCanvas.getContext('2d')
}

export function resolveLayerText(layer: TextLayer, participantName: string) {
  return layer.content.replaceAll('{{name}}', participantName)
}

export function fittedFontSize(text: string, style: NameStyle, canvasWidth: number) {
  const maxWidth = canvasWidth * style.maxWidth
  const minimum = Math.max(12, style.fontSize * 0.48)
  const context = getMeasurementContext()
  if (!context || !text) return style.fontSize
  const lines = text.split('\n')

  let size = style.fontSize
  context.font = fontDeclaration(style, size)
  if (Math.max(...lines.map((line) => context.measureText(line).width)) <= maxWidth) return size

  while (size > minimum) {
    size = Math.max(minimum, size - Math.max(1, style.fontSize * 0.025))
    context.font = fontDeclaration(style, size)
    if (Math.max(...lines.map((line) => context.measureText(line).width)) <= maxWidth) return size
  }
  return minimum
}

export async function ensureCertificateFonts(layers: readonly TextLayer[]) {
  if (!document.fonts) return
  const fonts = new Map<string, TextLayer>()
  for (const layer of layers) {
    if (layer.visible) fonts.set(`${layer.fontFamily}-${layer.fontWeight}`, layer)
  }
  await Promise.all([...fonts.values()].map((layer) => document.fonts.load(fontDeclaration(layer, layer.fontSize), 'Certificate text')))
}

export async function ensureCertificateFont(style: NameStyle) {
  if (!document.fonts) return
  await document.fonts.load(fontDeclaration(style, style.fontSize), 'Certificate text')
}

export function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('The certificate template could not be loaded for export.'))
    image.src = url
  })
}

export function drawTextLayer(
  context: CanvasRenderingContext2D,
  text: string,
  style: NameStyle,
  width: number,
  height: number,
) {
  const fontSize = fittedFontSize(text, style, width)
  const maxWidth = width * style.maxWidth
  const left = width * style.x - maxWidth / 2
  const anchorX = style.alignment === 'left'
    ? left
    : style.alignment === 'right'
      ? left + maxWidth
      : width * style.x
  const lines = text.split('\n')
  const lineHeight = fontSize * 1.18
  const startY = height * style.y - ((lines.length - 1) * lineHeight) / 2

  context.save()
  context.font = fontDeclaration(style, fontSize)
  context.textAlign = style.alignment
  context.textBaseline = 'middle'
  context.fillStyle = style.color
  lines.forEach((line, index) => context.fillText(line, anchorX, startY + index * lineHeight))
  context.restore()
}

export function renderCertificateCanvas(image: HTMLImageElement, participantName: string, layers: readonly TextLayer[]) {
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const context = canvas.getContext('2d', { alpha: false })
  if (!context) throw new Error('This browser could not create the certificate canvas.')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  for (const layer of layers) {
    if (!layer.visible) continue
    const text = resolveLayerText(layer, participantName)
    if (text.trim()) drawTextLayer(context, text, layer, canvas.width, canvas.height)
  }
  return canvas
}

export function canvasBlob(canvas: HTMLCanvasElement, type: 'image/png' | 'image/jpeg', quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('The certificate image could not be encoded.'))
    }, type, quality)
  })
}

export function defaultNameStyle(templateWidth: number): NameStyle {
  return {
    x: 0.5,
    y: 0.58,
    fontFamily: 'Cinzel',
    fontSize: Math.round(clamp(templateWidth * 0.045, 28, 240)),
    color: '#182a24',
    fontWeight: 600,
    maxWidth: 0.72,
    alignment: 'center',
  }
}

export function defaultTextLayers(templateWidth: number): TextLayer[] {
  return [{
    id: 'participant-name',
    label: 'Participant name',
    content: '{{name}}',
    kind: 'participant',
    visible: true,
    ...defaultNameStyle(templateWidth),
  }]
}

export function createStaticTextLayer(templateWidth: number, index: number): TextLayer {
  return {
    id: crypto.randomUUID(),
    label: `Text layer ${index}`,
    content: 'Your text here',
    kind: 'static',
    visible: true,
    x: 0.5,
    y: clamp(0.34 + (index - 1) * 0.08, 0.12, 0.84),
    fontFamily: 'Montserrat Variable',
    fontSize: Math.round(clamp(templateWidth * 0.024, 18, 140)),
    color: '#182a24',
    fontWeight: 600,
    maxWidth: 0.68,
    alignment: 'center',
  }
}

export function fontUsesSingleWeight(font: CertificateFont) {
  return Boolean(FONT_OPTIONS.find((option) => option.value === font)?.singleWeight)
}

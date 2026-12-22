import type { CertificateFont, NameStyle } from '../types'
import { clamp } from './format'

export const FONT_OPTIONS: readonly { value: CertificateFont; label: string; character: string }[] = [
  { value: 'Cinzel', label: 'Cinzel', character: 'Formal capitals' },
  { value: 'Libre Baskerville', label: 'Libre Baskerville', character: 'Classic serif' },
  { value: 'Great Vibes', label: 'Great Vibes', character: 'Signature script' },
  { value: 'Montserrat Variable', label: 'Montserrat', character: 'Modern sans' },
]

let measurementCanvas: HTMLCanvasElement | null = null

function fontDeclaration(style: NameStyle, size: number) {
  return `${style.fontWeight} ${size}px "${style.fontFamily}", serif`
}

function getMeasurementContext() {
  if (!measurementCanvas) measurementCanvas = document.createElement('canvas')
  return measurementCanvas.getContext('2d')
}

export function fittedFontSize(name: string, style: NameStyle, canvasWidth: number) {
  const maxWidth = canvasWidth * style.maxWidth
  const minimum = Math.max(12, style.fontSize * 0.48)
  const context = getMeasurementContext()
  if (!context || !name) return style.fontSize

  let size = style.fontSize
  context.font = fontDeclaration(style, size)
  if (context.measureText(name).width <= maxWidth) return size

  while (size > minimum) {
    size = Math.max(minimum, size - Math.max(1, style.fontSize * 0.025))
    context.font = fontDeclaration(style, size)
    if (context.measureText(name).width <= maxWidth) return size
  }
  return minimum
}

export async function ensureCertificateFont(style: NameStyle) {
  if (!document.fonts) return
  await document.fonts.load(fontDeclaration(style, style.fontSize), 'Certificate Recipient Name')
}

export function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('The certificate template could not be loaded for export.'))
    image.src = url
  })
}

export function drawName(
  context: CanvasRenderingContext2D,
  name: string,
  style: NameStyle,
  width: number,
  height: number,
) {
  const fontSize = fittedFontSize(name, style, width)
  const maxWidth = width * style.maxWidth
  const left = width * style.x - maxWidth / 2
  const anchorX = style.alignment === 'left'
    ? left
    : style.alignment === 'right'
      ? left + maxWidth
      : width * style.x

  context.save()
  context.font = fontDeclaration(style, fontSize)
  context.textAlign = style.alignment
  context.textBaseline = 'middle'
  context.fillStyle = style.color
  context.fillText(name, anchorX, height * style.y)
  context.restore()
}

export function renderCertificateCanvas(image: HTMLImageElement, name: string, style: NameStyle) {
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const context = canvas.getContext('2d', { alpha: false })
  if (!context) throw new Error('This browser could not create the certificate canvas.')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  drawName(context, name, style, canvas.width, canvas.height)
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
    color: '#21352a',
    fontWeight: 600,
    maxWidth: 0.72,
    alignment: 'center',
  }
}

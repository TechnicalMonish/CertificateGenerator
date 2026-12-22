import type { BuiltInTemplateId, TemplateEditorConfig } from '../types'

export const BUILT_IN_TEMPLATES: readonly {
  id: BuiltInTemplateId
  name: string
  description: string
  swatches: readonly [string, string, string]
}[] = [
  { id: 'midnight-keynote', name: 'Midnight Stage', description: 'Dark stage with disciplined gold signals.', swatches: ['#1b232b', '#e0a526', '#f7f3e8'] },
  { id: 'orange-orbit', name: 'Terracotta Orbit', description: 'Bright orbital geometry with generous presentation space.', swatches: ['#ffffff', '#d95e33', '#26323a'] },
  { id: 'cloud-grid', name: 'Blueprint Grid', description: 'Architectural grid for technical achievements.', swatches: ['#eef1ee', '#c8553d', '#26403a'] },
  { id: 'summit-map', name: 'Contour Map', description: 'Contour-line world for community and field awards.', swatches: ['#1f3a30', '#e0a526', '#f8f0da'] },
  { id: 'pixel-stage', name: 'Pixel Frame', description: 'A bold tiled frame with a playful, game-like finish.', swatches: ['#fff8df', '#d95e33', '#21352a'] },
]

const paletteByTemplate: Record<BuiltInTemplateId, Pick<TemplateEditorConfig, 'primaryColor' | 'secondaryColor' | 'backgroundColor'>> = {
  'midnight-keynote': { primaryColor: '#1b232b', secondaryColor: '#e0a526', backgroundColor: '#f7f3e8' },
  'orange-orbit': { primaryColor: '#26323a', secondaryColor: '#d95e33', backgroundColor: '#ffffff' },
  'cloud-grid': { primaryColor: '#26403a', secondaryColor: '#c8553d', backgroundColor: '#eef1ee' },
  'summit-map': { primaryColor: '#1f3a30', secondaryColor: '#e0a526', backgroundColor: '#f8f0da' },
  'pixel-stage': { primaryColor: '#21352a', secondaryColor: '#d95e33', backgroundColor: '#fff8df' },
}

export function defaultBuiltInConfig(templateId: BuiltInTemplateId = 'midnight-keynote'): TemplateEditorConfig {
  return {
    templateId,
    certificateTitle: 'Certificate of Achievement',
    presentationLine: 'Presented in recognition of outstanding contribution to',
    eventName: 'Your Event Name',
    eventEdition: 'Annual Program',
    dateLine: 'Month 1, 2027',
    locationLine: 'City, Country',
    leftSignerName: 'Program Lead',
    leftSignerRole: 'Organization',
    rightSignerName: 'Event Chair',
    rightSignerRole: 'Organization',
    ...paletteByTemplate[templateId],
    logoDataUrl: null,
    leftSignatureDataUrl: null,
    rightSignatureDataUrl: null,
  }
}

function canvasImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('A custom logo or signature image could not be read.'))
    image.src = source
  })
}

function centered(context: CanvasRenderingContext2D, text: string, y: number, font: string, color: string) {
  context.save()
  context.font = font
  context.fillStyle = color
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, 800, y)
  context.restore()
}

function line(context: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, width = 2) {
  context.save()
  context.strokeStyle = color
  context.lineWidth = width
  context.beginPath()
  context.moveTo(x1, y1)
  context.lineTo(x2, y2)
  context.stroke()
  context.restore()
}

function drawBrand(context: CanvasRenderingContext2D, config: TemplateEditorConfig, light = false) {
  const color = light ? config.backgroundColor : config.primaryColor
  context.save()
  context.fillStyle = color
  context.font = '700 26px "Manrope Variable", sans-serif'
  context.textAlign = 'left'
  context.fillText(config.eventName.toUpperCase(), 128, 112)
  context.restore()
}

function drawSignatures(context: CanvasRenderingContext2D, config: TemplateEditorConfig, color: string) {
  const sides = [
    { x: 430, name: config.leftSignerName, role: config.leftSignerRole, image: config.leftSignatureDataUrl },
    { x: 1170, name: config.rightSignerName, role: config.rightSignerRole, image: config.rightSignatureDataUrl },
  ]
  return Promise.all(sides.map(async (side) => {
    if (side.image) {
      const image = await canvasImage(side.image)
      const scale = Math.min(180 / image.naturalWidth, 72 / image.naturalHeight)
      context.drawImage(image, side.x - image.naturalWidth * scale / 2, 775 - image.naturalHeight * scale, image.naturalWidth * scale, image.naturalHeight * scale)
    }
    line(context, side.x - 170, 790, side.x + 170, 790, color, 2)
    context.save()
    context.fillStyle = color
    context.textAlign = 'center'
    context.font = '700 22px "Manrope Variable", sans-serif'
    context.fillText(side.name, side.x, 826)
    context.globalAlpha = 0.72
    context.font = '500 17px "Manrope Variable", sans-serif'
    context.fillText(side.role, side.x, 855)
    context.restore()
  }))
}

function drawCoreCopy(context: CanvasRenderingContext2D, config: TemplateEditorConfig, color: string, accent: string) {
  centered(context, config.certificateTitle.toUpperCase(), 286, '650 53px "Pixelify Sans Variable", sans-serif', color)
  centered(context, config.presentationLine, 392, '500 25px "Manrope Variable", sans-serif', color)
  line(context, 450, 590, 1150, 590, accent, 3)
  centered(context, config.eventEdition, 665, '700 28px "Manrope Variable", sans-serif', color)
  centered(context, `${config.dateLine} · ${config.locationLine}`, 708, '500 19px "Manrope Variable", sans-serif', color)
}

async function drawLogo(context: CanvasRenderingContext2D, config: TemplateEditorConfig) {
  if (!config.logoDataUrl) return
  const image = await canvasImage(config.logoDataUrl)
  const scale = Math.min(180 / image.naturalWidth, 86 / image.naturalHeight)
  context.drawImage(image, 1340 - image.naturalWidth * scale, 72, image.naturalWidth * scale, image.naturalHeight * scale)
}

function drawMidnight(context: CanvasRenderingContext2D, config: TemplateEditorConfig) {
  context.fillStyle = config.primaryColor
  context.fillRect(0, 0, 1600, 1000)
  context.fillStyle = config.secondaryColor
  context.fillRect(0, 0, 1600, 22)
  context.fillRect(90, 70, 12, 860)
  context.globalAlpha = 0.16
  for (let index = 0; index < 8; index += 1) {
    context.fillRect(1180 + index * 46, 160 + (index % 2) * 46, 34, 34)
  }
  context.globalAlpha = 1
  context.strokeStyle = config.secondaryColor
  context.lineWidth = 2
  context.strokeRect(78, 58, 1444, 884)
  drawBrand(context, config, true)
  drawCoreCopy(context, config, config.backgroundColor, config.secondaryColor)
  return drawSignatures(context, config, config.backgroundColor)
}

function drawOrbit(context: CanvasRenderingContext2D, config: TemplateEditorConfig) {
  context.fillStyle = config.backgroundColor
  context.fillRect(0, 0, 1600, 1000)
  context.save()
  context.strokeStyle = config.secondaryColor
  context.lineWidth = 26
  context.globalAlpha = 0.84
  context.beginPath()
  context.arc(1510, 70, 260, 0.35 * Math.PI, 1.6 * Math.PI)
  context.stroke()
  context.lineWidth = 5
  context.globalAlpha = 0.28
  for (const radius of [190, 320, 450]) {
    context.beginPath()
    context.arc(120, 920, radius, 1.05 * Math.PI, 1.85 * Math.PI)
    context.stroke()
  }
  context.restore()
  line(context, 70, 56, 1530, 56, config.primaryColor, 2)
  drawBrand(context, config)
  drawCoreCopy(context, config, config.primaryColor, config.secondaryColor)
  return drawSignatures(context, config, config.primaryColor)
}

function drawCloudGrid(context: CanvasRenderingContext2D, config: TemplateEditorConfig) {
  context.fillStyle = config.backgroundColor
  context.fillRect(0, 0, 1600, 1000)
  context.save()
  context.strokeStyle = config.primaryColor
  context.globalAlpha = 0.09
  context.lineWidth = 1
  for (let x = 0; x <= 1600; x += 80) line(context, x, 0, x, 1000, config.primaryColor, 1)
  for (let y = 0; y <= 1000; y += 80) line(context, 0, y, 1600, y, config.primaryColor, 1)
  context.restore()
  context.fillStyle = config.secondaryColor
  context.fillRect(0, 0, 1600, 18)
  context.fillRect(80, 80, 82, 82)
  context.fillRect(1418, 838, 102, 82)
  drawBrand(context, config)
  drawCoreCopy(context, config, config.primaryColor, config.secondaryColor)
  return drawSignatures(context, config, config.primaryColor)
}

function drawSummit(context: CanvasRenderingContext2D, config: TemplateEditorConfig) {
  context.fillStyle = config.primaryColor
  context.fillRect(0, 0, 1600, 1000)
  context.save()
  context.strokeStyle = config.secondaryColor
  context.globalAlpha = 0.2
  context.lineWidth = 2
  for (let index = 0; index < 9; index += 1) {
    context.beginPath()
    context.moveTo(-100, 150 + index * 75)
    context.bezierCurveTo(320, 20 + index * 90, 590, 300 + index * 40, 900, 130 + index * 75)
    context.bezierCurveTo(1170, 10 + index * 100, 1390, 280 + index * 65, 1720, 130 + index * 72)
    context.stroke()
  }
  context.restore()
  context.fillStyle = config.secondaryColor
  context.fillRect(80, 70, 410, 64)
  drawBrand(context, config, true)
  drawCoreCopy(context, config, config.backgroundColor, config.secondaryColor)
  return drawSignatures(context, config, config.backgroundColor)
}

function drawPixelStage(context: CanvasRenderingContext2D, config: TemplateEditorConfig) {
  context.fillStyle = config.backgroundColor
  context.fillRect(0, 0, 1600, 1000)
  const cell = 34
  const blocks: Array<readonly [number, number]> = [[0, 0], [1, 0], [3, 0], [0, 1], [2, 1], [4, 1], [1, 2], [2, 2], [4, 2]]
  for (const [column, row] of blocks) {
    context.fillStyle = (column + row) % 2 ? config.primaryColor : config.secondaryColor
    context.fillRect(84 + column * (cell + 6), 74 + row * (cell + 6), cell, cell)
    context.fillRect(1345 + column * (cell + 6), 795 + row * (cell + 6), cell, cell)
  }
  context.strokeStyle = config.primaryColor
  context.lineWidth = 8
  context.strokeRect(52, 48, 1496, 904)
  context.lineWidth = 2
  context.strokeRect(74, 70, 1452, 860)
  drawBrand(context, config)
  drawCoreCopy(context, config, config.primaryColor, config.secondaryColor)
  return drawSignatures(context, config, config.primaryColor)
}

export async function renderBuiltInTemplate(config: TemplateEditorConfig) {
  await Promise.all([
    document.fonts?.load('650 53px "Pixelify Sans Variable"', config.certificateTitle),
    document.fonts?.load('700 28px "Manrope Variable"', config.eventEdition),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 1000
  const context = canvas.getContext('2d', { alpha: false })
  if (!context) throw new Error('This browser could not create the built-in template.')

  if (config.templateId === 'midnight-keynote') await drawMidnight(context, config)
  else if (config.templateId === 'orange-orbit') await drawOrbit(context, config)
  else if (config.templateId === 'cloud-grid') await drawCloudGrid(context, config)
  else if (config.templateId === 'summit-map') await drawSummit(context, config)
  else await drawPixelStage(context, config)
  await drawLogo(context, config)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((value) => value ? resolve(value) : reject(new Error('The built-in template could not be encoded.')), 'image/png')
  })
  const templateName = BUILT_IN_TEMPLATES.find((template) => template.id === config.templateId)?.name || 'Certificate Template'
  return new File([blob], `${templateName.toLocaleLowerCase().replace(/\s+/g, '-')}.png`, { type: 'image/png' })
}

export function fileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('This image could not be read.'))
    reader.readAsDataURL(file)
  })
}

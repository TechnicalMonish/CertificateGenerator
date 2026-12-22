import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { Move } from 'lucide-react'
import type { TemplateAsset, TextLayer } from '../types'
import { fittedFontSize, resolveLayerText } from '../lib/certificate'
import { clamp } from '../lib/format'

interface CertificateCanvasProps {
  template: TemplateAsset
  name: string
  layers: readonly TextLayer[]
  selectedLayerId?: string
  editable?: boolean
  onSelectLayer?: (id: string) => void
  onPositionChange?: (id: string, position: Pick<TextLayer, 'x' | 'y'>) => void
}

interface StageSize {
  width: number
  height: number
}

export function CertificateCanvas({
  template,
  name,
  layers,
  selectedLayerId,
  editable = false,
  onSelectLayer,
  onPositionChange,
}: CertificateCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const dragOffset = useRef({ x: 0, y: 0 })
  const [stageSize, setStageSize] = useState<StageSize>({ width: 0, height: 0 })
  const [draggingId, setDraggingId] = useState<string | null>(null)

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      setStageSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  const availableWidth = Math.max(0, stageSize.width - 48)
  const availableHeight = Math.max(0, stageSize.height - 48)
  const scale = Math.min(1, availableWidth / template.width || 0, availableHeight / template.height || 0)
  const displayWidth = Math.round(template.width * scale)
  const displayHeight = Math.round(template.height * scale)
  const draggingLayer = layers.find((layer) => layer.id === draggingId)
  const atCenter = Boolean(draggingLayer && Math.abs(draggingLayer.x - 0.5) < 0.0001)

  const updateFromPointer = (id: string, event: PointerEvent<HTMLButtonElement>) => {
    const layer = layers.find((candidate) => candidate.id === id)
    const bounds = canvasRef.current?.getBoundingClientRect()
    if (!layer || !bounds || !onPositionChange) return
    let x = (event.clientX - bounds.left - dragOffset.current.x) / bounds.width
    const y = (event.clientY - bounds.top - dragOffset.current.y) / bounds.height
    if (Math.abs(x - 0.5) < 0.014) x = 0.5
    const halfBox = layer.maxWidth / 2
    const yMargin = Math.min(0.2, Math.max(0.02, layer.fontSize / template.height))
    onPositionChange(id, { x: clamp(x, halfBox, 1 - halfBox), y: clamp(y, yMargin, 1 - yMargin) })
  }

  const pointerDown = (id: string, event: PointerEvent<HTMLButtonElement>) => {
    if (!editable) return
    const layer = layers.find((candidate) => candidate.id === id)
    const bounds = canvasRef.current?.getBoundingClientRect()
    if (!layer || !bounds) return
    onSelectLayer?.(id)
    event.currentTarget.setPointerCapture(event.pointerId)
    dragOffset.current = {
      x: event.clientX - (bounds.left + layer.x * bounds.width),
      y: event.clientY - (bounds.top + layer.y * bounds.height),
    }
    setDraggingId(id)
  }

  const keyDown = (id: string, event: KeyboardEvent<HTMLButtonElement>) => {
    const layer = layers.find((candidate) => candidate.id === id)
    if (!editable || !layer || !onPositionChange) return
    const distanceX = (event.shiftKey ? 10 : 1) / template.width
    const distanceY = (event.shiftKey ? 10 : 1) / template.height
    let { x, y } = layer
    if (event.key === 'ArrowLeft') x -= distanceX
    else if (event.key === 'ArrowRight') x += distanceX
    else if (event.key === 'ArrowUp') y -= distanceY
    else if (event.key === 'ArrowDown') y += distanceY
    else return
    event.preventDefault()
    const halfBox = layer.maxWidth / 2
    onPositionChange(id, { x: clamp(x, halfBox, 1 - halfBox), y: clamp(y, 0.02, 0.98) })
  }

  return (
    <div className="certificate-stage" ref={stageRef}>
      <div className="certificate-canvas" ref={canvasRef} style={{ width: displayWidth, height: displayHeight }}>
        <img src={template.url} alt="Certificate preview with text layers" draggable={false} />
        {editable && draggingId && atCenter && <span className="canvas-guide canvas-guide--vertical" aria-hidden="true" />}
        {editable && draggingLayer && <span className="canvas-guide canvas-guide--horizontal" style={{ top: draggingLayer.y * displayHeight }} aria-hidden="true" />}
        {layers.filter((layer) => layer.visible).map((layer) => {
          const text = resolveLayerText(layer, name)
          const sourceFontSize = fittedFontSize(text, layer, template.width)
          const displayFontSize = sourceFontSize * scale
          const boxWidth = displayWidth * layer.maxWidth
          const lineCount = Math.max(1, text.split('\n').length)
          const lineHeight = Math.max(22, displayFontSize * 1.18)
          const boxHeight = lineHeight * lineCount
          const layerStyle: CSSProperties = {
            left: displayWidth * layer.x - boxWidth / 2,
            top: displayHeight * layer.y - boxHeight / 2,
            width: boxWidth,
            minHeight: boxHeight,
            fontFamily: `"${layer.fontFamily}", serif`,
            fontSize: displayFontSize,
            fontWeight: layer.fontWeight,
            color: layer.color,
            textAlign: layer.alignment,
            lineHeight: 1.18,
          }
          const selected = editable && selectedLayerId === layer.id
          const dragging = draggingId === layer.id
          return (
            <button
              type="button"
              className={`name-placeholder${editable ? ' name-placeholder--editable' : ''}${selected ? ' name-placeholder--selected' : ''}${dragging ? ' name-placeholder--dragging' : ''}`}
              style={layerStyle}
              key={layer.id}
              onClick={() => onSelectLayer?.(layer.id)}
              onPointerDown={(event) => pointerDown(layer.id, event)}
              onPointerMove={(event) => { if (dragging) updateFromPointer(layer.id, event) }}
              onPointerUp={(event) => { if (dragging) { updateFromPointer(layer.id, event); setDraggingId(null); event.currentTarget.releasePointerCapture(event.pointerId) } }}
              onPointerCancel={() => setDraggingId(null)}
              onKeyDown={(event) => keyDown(layer.id, event)}
              tabIndex={editable ? 0 : -1}
              aria-label={editable ? `${layer.label}: ${text}. Drag it or use arrow keys to reposition.` : undefined}
            >
              <span>{text}</span>
              {selected && <Move className="name-placeholder__handle" size={15} aria-hidden="true" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { Move } from 'lucide-react'
import type { NameStyle, TemplateAsset } from '../types'
import { fittedFontSize } from '../lib/certificate'
import { clamp } from '../lib/format'

interface CertificateCanvasProps {
  template: TemplateAsset
  name: string
  style: NameStyle
  editable?: boolean
  onPositionChange?: (position: Pick<NameStyle, 'x' | 'y'>) => void
}

interface StageSize {
  width: number
  height: number
}

export function CertificateCanvas({ template, name, style, editable = false, onPositionChange }: CertificateCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const dragOffset = useRef({ x: 0, y: 0 })
  const [stageSize, setStageSize] = useState<StageSize>({ width: 0, height: 0 })
  const [dragging, setDragging] = useState(false)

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
  const sourceFontSize = fittedFontSize(name, style, template.width)
  const displayFontSize = sourceFontSize * scale
  const boxWidth = displayWidth * style.maxWidth
  const lineHeight = Math.max(22, displayFontSize * 1.45)
  const boxLeft = displayWidth * style.x - boxWidth / 2
  const boxTop = displayHeight * style.y - lineHeight / 2
  const atCenter = Math.abs(style.x - 0.5) < 0.0001

  const updateFromPointer = (event: PointerEvent<HTMLButtonElement>) => {
    const bounds = canvasRef.current?.getBoundingClientRect()
    if (!bounds || !onPositionChange) return
    let x = (event.clientX - bounds.left - dragOffset.current.x) / bounds.width
    const y = (event.clientY - bounds.top - dragOffset.current.y) / bounds.height
    if (Math.abs(x - 0.5) < 0.014) x = 0.5
    const halfBox = style.maxWidth / 2
    const yMargin = Math.min(0.2, Math.max(0.02, sourceFontSize / template.height))
    onPositionChange({ x: clamp(x, halfBox, 1 - halfBox), y: clamp(y, yMargin, 1 - yMargin) })
  }

  const pointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (!editable) return
    const bounds = canvasRef.current?.getBoundingClientRect()
    if (!bounds) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragOffset.current = {
      x: event.clientX - (bounds.left + style.x * bounds.width),
      y: event.clientY - (bounds.top + style.y * bounds.height),
    }
    setDragging(true)
  }

  const keyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!editable || !onPositionChange) return
    const distanceX = (event.shiftKey ? 10 : 1) / template.width
    const distanceY = (event.shiftKey ? 10 : 1) / template.height
    let { x, y } = style
    if (event.key === 'ArrowLeft') x -= distanceX
    else if (event.key === 'ArrowRight') x += distanceX
    else if (event.key === 'ArrowUp') y -= distanceY
    else if (event.key === 'ArrowDown') y += distanceY
    else return
    event.preventDefault()
    const halfBox = style.maxWidth / 2
    onPositionChange({ x: clamp(x, halfBox, 1 - halfBox), y: clamp(y, 0.02, 0.98) })
  }

  const nameStyle: CSSProperties = {
    left: boxLeft,
    top: boxTop,
    width: boxWidth,
    minHeight: lineHeight,
    fontFamily: `"${style.fontFamily}", serif`,
    fontSize: displayFontSize,
    fontWeight: style.fontWeight,
    color: style.color,
    textAlign: style.alignment,
    lineHeight: 1.15,
  }

  return (
    <div className="certificate-stage" ref={stageRef}>
      <div
        className="certificate-canvas"
        ref={canvasRef}
        style={{ width: displayWidth, height: displayHeight }}
      >
        <img src={template.url} alt="Certificate with attendee name preview" draggable={false} />
        {editable && dragging && atCenter && <span className="canvas-guide canvas-guide--vertical" aria-hidden="true" />}
        {editable && dragging && <span className="canvas-guide canvas-guide--horizontal" style={{ top: style.y * displayHeight }} aria-hidden="true" />}
        <button
          type="button"
          className={`name-placeholder${editable ? ' name-placeholder--editable' : ''}${dragging ? ' name-placeholder--dragging' : ''}`}
          style={nameStyle}
          onPointerDown={pointerDown}
          onPointerMove={(event) => { if (dragging) updateFromPointer(event) }}
          onPointerUp={(event) => { if (dragging) { updateFromPointer(event); setDragging(false); event.currentTarget.releasePointerCapture(event.pointerId) } }}
          onPointerCancel={() => setDragging(false)}
          onKeyDown={keyDown}
          tabIndex={editable ? 0 : -1}
          aria-label={editable ? `Name placeholder for ${name}. Drag it or use arrow keys to reposition.` : undefined}
        >
          <span>{name}</span>
          {editable && <Move className="name-placeholder__handle" size={15} aria-hidden="true" />}
        </button>
      </div>
    </div>
  )
}

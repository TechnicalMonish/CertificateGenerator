import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Upload } from 'lucide-react'

interface FileDropzoneProps {
  accept: string
  title: string
  description: string
  note: string
  icon: ReactNode
  disabled?: boolean
  onFile: (file: File) => void
}

export function FileDropzone({ accept, title, description, note, icon, disabled = false, onFile }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [selecting, setSelecting] = useState(false)

  const receive = (files: FileList | null) => {
    setSelecting(false)
    const file = files?.[0]
    if (file) onFile(file)
  }

  const drop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    if (!disabled) receive(event.dataTransfer.files)
  }

  return (
    <div
      className={`file-dropzone${dragging ? ' file-dropzone--dragging' : ''}${disabled ? ' file-dropzone--disabled' : ''}`}
      onDragEnter={(event) => { event.preventDefault(); if (!disabled) setDragging(true) }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false) }}
      onDrop={drop}
    >
      <input ref={inputRef} className="visually-hidden" type="file" accept={accept} disabled={disabled} onChange={(event) => { receive(event.target.files); event.currentTarget.value = '' }} />
      <span className="file-dropzone__icon" aria-hidden="true">{icon}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      <button className="button button--primary" type="button" disabled={disabled} onClick={() => { setSelecting(true); window.setTimeout(() => setSelecting(false), 2500); inputRef.current?.click() }}><Upload size={17} /> {selecting ? 'File picker opened' : 'Choose file'}</button>
      <small>{note}</small>
    </div>
  )
}

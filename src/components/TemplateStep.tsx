import { useRef, useState } from 'react'
import { ArrowRight, FileImage, Image as ImageIcon, LayoutTemplate, LockKeyhole, Maximize2, RefreshCw, SlidersHorizontal } from 'lucide-react'
import type { TemplateAsset, TemplateEditorConfig } from '../types'
import { formatBytes } from '../lib/format'
import { BuiltInTemplateBuilder } from './BuiltInTemplateBuilder'
import { FileDropzone } from './FileDropzone'

interface TemplateStepProps {
  template: TemplateAsset | null
  builtInConfig: TemplateEditorConfig
  loading: boolean
  error: string
  onFile: (file: File) => void
  onBuiltInConfigChange: (config: TemplateEditorConfig) => void
  onUseBuiltIn: () => Promise<void>
  onContinue: () => void
}

export function TemplateStep({
  template,
  builtInConfig,
  loading,
  error,
  onFile,
  onBuiltInConfigChange,
  onUseBuiltIn,
  onContinue,
}: TemplateStepProps) {
  const replaceRef = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<'library' | 'upload'>('library')
  const [editingBuiltIn, setEditingBuiltIn] = useState(false)

  if (!template || editingBuiltIn) {
    return (
      <section className="step-screen template-screen" aria-labelledby="template-title">
        <div className="step-heading">
          <div><h1 id="template-title">Choose the certificate foundation</h1><p>Customize a ready-made style or bring in finished PNG or JPG artwork.</p></div>
          {editingBuiltIn && <button className="button button--quiet" type="button" onClick={() => setEditingBuiltIn(false)}>Cancel editing</button>}
        </div>
        <div className="template-source-tabs" role="tablist" aria-label="Template source">
          <button className={mode === 'library' ? 'is-active' : ''} type="button" role="tab" aria-selected={mode === 'library'} onClick={() => setMode('library')}><LayoutTemplate size={18} /> Template library</button>
          <button className={mode === 'upload' ? 'is-active' : ''} type="button" role="tab" aria-selected={mode === 'upload'} onClick={() => setMode('upload')}><FileImage size={18} /> Upload your design</button>
        </div>

        {mode === 'library' ? (
          <BuiltInTemplateBuilder
            config={builtInConfig}
            busy={loading}
            onChange={onBuiltInConfigChange}
            onUse={() => void onUseBuiltIn().then(() => setEditingBuiltIn(false))}
          />
        ) : (
          <div className="template-empty-layout">
            <FileDropzone
              accept="image/png,image/jpeg"
              title={loading ? 'Reading your template…' : 'Drop the certificate here'}
              description="Use the highest-resolution version you have. Landscape and portrait templates both work."
              note="PNG or JPG · up to 20 MB · at least 640 × 400 px"
              icon={<FileImage size={34} />}
              disabled={loading}
              onFile={onFile}
            />
            <aside className="requirements-panel" aria-label="Template guidance">
              <h2>A clean source makes a clean batch</h2>
              <ul className="requirement-list">
                <li><span><Maximize2 size={18} /></span><div><strong>Use final dimensions</strong><p>Certificates export at the uploaded image’s exact width and height.</p></div></li>
                <li><span><ImageIcon size={18} /></span><div><strong>Leave room for names</strong><p>Keep a clear horizontal area where the longest attendee name can sit.</p></div></li>
                <li><span><LockKeyhole size={18} /></span><div><strong>Your file stays local</strong><p>The image is decoded and rendered inside this browser session.</p></div></li>
              </ul>
              <div className="pixel-specimen" aria-hidden="true">{Array.from({ length: 28 }, (_, index) => <span key={index} />)}</div>
            </aside>
          </div>
        )}
        {error && <p className="inline-error template-error" role="alert">{error}</p>}
      </section>
    )
  }

  return (
    <section className="step-screen template-screen" aria-labelledby="template-title">
      <div className="step-heading">
        <div><h1 id="template-title">Template ready for the name layer</h1><p>Check the artwork and dimensions before mapping participant names and email addresses.</p></div>
        <button className="button button--primary" type="button" onClick={onContinue}>Add participants <ArrowRight size={17} /></button>
      </div>
      <div className="template-loaded">
        <div className="template-preview-stage">
          <div className="template-preview-frame" style={{ aspectRatio: `${template.width} / ${template.height}` }}>
            <img src={template.url} alt="Uploaded certificate template" />
          </div>
        </div>
        <aside className="template-file-panel">
          <span className="file-type-chip">{template.source === 'builtin' ? 'BUILT-IN' : template.mimeType === 'image/png' ? 'PNG' : 'JPG'}</span>
          <h2>{template.name}</h2>
          <dl className="file-facts">
            <div><dt>Dimensions</dt><dd>{template.width.toLocaleString()} × {template.height.toLocaleString()} px</dd></div>
            <div><dt>Orientation</dt><dd>{template.width >= template.height ? 'Landscape' : 'Portrait'}</dd></div>
            <div><dt>File size</dt><dd>{formatBytes(template.size)}</dd></div>
            <div><dt>Processing</dt><dd>On this device</dd></div>
          </dl>
          {template.source === 'builtin' && <button className="button button--secondary button--wide" type="button" onClick={() => { setMode('library'); setEditingBuiltIn(true) }}><SlidersHorizontal size={17} /> Edit built-in template</button>}
          <input ref={replaceRef} className="visually-hidden" type="file" accept="image/png,image/jpeg" onChange={(event) => { const file = event.target.files?.[0]; if (file) onFile(file); event.currentTarget.value = '' }} />
          <button className="button button--secondary button--wide" type="button" disabled={loading} onClick={() => replaceRef.current?.click()}><RefreshCw size={17} /> Upload another template</button>
          {error && <p className="inline-error" role="alert">{error}</p>}
        </aside>
      </div>
    </section>
  )
}

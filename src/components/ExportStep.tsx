import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Check, Download, FileArchive, FileCheck2, Files, Images, LoaderCircle, Mail, ShieldCheck, Square } from 'lucide-react'
import type { ExportFormat, GeneratedBatch, GenerationProgress, Participant, TemplateAsset, TextLayer } from '../types'
import { estimatedBatchSize, generateBatch } from '../lib/generate'
import { downloadBlob } from '../lib/download'
import { formatBytes } from '../lib/format'
import { CertificateCanvas } from './CertificateCanvas'
import type { AdminController } from '../hooks/useAdminSession'
import { EmailDeliveryPanel } from './EmailDeliveryPanel'
import { MosaicMark } from './MosaicMark'

interface ExportStepProps {
  template: TemplateAsset
  names: string[]
  participants: Participant[]
  layers: TextLayer[]
  sampleIndex: number
  admin: AdminController
  onBack: () => void
  onReset: () => void
}

const formats: readonly {
  value: ExportFormat
  label: string
  description: string
  icon: typeof FileArchive
  recommended?: boolean
}[] = [
  { value: 'pdf-zip', label: 'Individual PDFs', description: 'One print-ready PDF per participant, packed in a ZIP.', icon: FileArchive, recommended: true },
  { value: 'png-zip', label: 'PNG images', description: 'One full-resolution PNG per participant, packed in a ZIP.', icon: Images },
  { value: 'combined-pdf', label: 'Combined PDF', description: 'Every certificate as a page in one PDF document.', icon: Files },
]

type GenerateStatus = 'idle' | 'running' | 'complete' | 'error'

export function ExportStep({ template, names, participants, layers, sampleIndex, admin, onBack, onReset }: ExportStepProps) {
  const [deliveryMode, setDeliveryMode] = useState<'download' | 'email'>('download')
  const [format, setFormat] = useState<ExportFormat>('pdf-zip')
  const [status, setStatus] = useState<GenerateStatus>('idle')
  const [progress, setProgress] = useState<GenerationProgress>({ completed: 0, total: names.length, attendee: '' })
  const [result, setResult] = useState<GeneratedBatch | null>(null)
  const [error, setError] = useState('')
  const abortRef = useRef<AbortController | null>(null)
  const sampleName = names[sampleIndex] ?? names[0] ?? 'Participant Name'
  const sizeEstimate = useMemo(() => estimatedBatchSize(template.size, names.length, format), [template.size, names.length, format])
  const percent = progress.total ? Math.round((progress.completed / progress.total) * 100) : 0
  const deliverableCount = participants.filter((participant) => participant.emailValid).length

  useEffect(() => () => abortRef.current?.abort(), [])

  const startGeneration = async () => {
    const controller = new AbortController()
    abortRef.current = controller
    setStatus('running')
    setResult(null)
    setError('')
    setProgress({ completed: 0, total: names.length, attendee: '' })
    try {
      const batch = await generateBatch({
        template,
        names,
        layers,
        format,
        signal: controller.signal,
        onProgress: setProgress,
      })
      setResult(batch)
      setStatus('complete')
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === 'AbortError') {
        setStatus('idle')
        setError('Generation stopped. No partial files were saved.')
      } else {
        setStatus('error')
        setError(caught instanceof Error ? caught.message : 'The certificate batch could not be generated.')
      }
    } finally {
      abortRef.current = null
    }
  }

  return (
    <section className="export-screen" aria-labelledby="export-title">
      <div className="step-heading export-heading">
        <div><h1 id="export-title">Deliver the finished certificates</h1><p>Download the full batch for free. Administrators can also sign in to email each participant their certificate.</p></div>
        <button className="button button--quiet" type="button" disabled={status === 'running'} onClick={onBack}><ArrowLeft size={17} /> Adjust placement</button>
      </div>

      <div className="delivery-mode-tabs" role="tablist" aria-label="Certificate delivery method">
        <button className={deliveryMode === 'download' ? 'is-active' : ''} type="button" role="tab" aria-selected={deliveryMode === 'download'} onClick={() => setDeliveryMode('download')}><Download size={18} /> Download files <span>{names.length}</span></button>
        <button className={deliveryMode === 'email' ? 'is-active' : ''} type="button" role="tab" aria-selected={deliveryMode === 'email'} onClick={() => setDeliveryMode('email')}><Mail size={18} /> Email participants · admin <span>{deliverableCount}</span></button>
      </div>

      <div className={deliveryMode === 'email' ? 'export-layout export-layout--email' : 'export-layout'}>
        <div className="export-preview">
          <div className="export-preview__bar"><span>{deliveryMode === 'email' ? 'Inline certificate preview' : 'Sample certificate'}</span><strong>{sampleName}</strong></div>
          <CertificateCanvas template={template} name={sampleName} layers={layers} />
          <p><ShieldCheck size={16} /> {deliveryMode === 'email' ? 'Administrator emails send one finished certificate and one destination per request.' : 'The template and participant list stay on this device.'}</p>
        </div>

        <aside className="export-panel">
          {deliveryMode === 'email' ? (
            <EmailDeliveryPanel
              template={template}
              participants={participants}
              layers={layers}
              admin={admin}
            />
          ) : status === 'complete' && result ? (
            <div className="batch-complete" role="status">
              <MosaicMark complete={9} size="large" label="Batch complete" />
              <h2>{result.count.toLocaleString()} certificates are ready</h2>
              <p>{result.fileName} · {formatBytes(result.blob.size)}</p>
              <button className="button button--primary button--wide button--large" type="button" onClick={() => downloadBlob(result.blob, result.fileName)}><Download size={19} /> Download batch</button>
              <button className="button button--secondary button--wide" type="button" onClick={() => { setStatus('idle'); setResult(null) }}>Generate another format</button>
              <button className="text-button" type="button" onClick={onReset}>Start a new certificate batch</button>
            </div>
          ) : status === 'running' ? (
            <div className="batch-progress" aria-live="polite">
              <MosaicMark complete={Math.max(1, Math.ceil(percent / 11.2))} size="large" label={`${percent}% complete`} />
              <h2>Building the certificate batch</h2>
              <p>{progress.completed.toLocaleString()} of {progress.total.toLocaleString()} complete</p>
              <progress max={progress.total} value={progress.completed}>{percent}%</progress>
              <div className="batch-progress__name"><LoaderCircle size={16} className="spin" /> {progress.attendee || 'Preparing the first certificate…'}</div>
              <button className="button button--secondary button--wide" type="button" onClick={() => abortRef.current?.abort()}><Square size={15} fill="currentColor" /> Stop generation</button>
              <small>Keep this tab open until the batch is packaged.</small>
            </div>
          ) : (
            <>
              <div className="export-panel__heading"><h2>Output format</h2><span>{names.length.toLocaleString()} files</span></div>
              <fieldset className="format-options">
                <legend className="visually-hidden">Choose certificate output format</legend>
                {formats.map(({ value, label, description, icon: Icon, recommended }) => (
                  <label className={format === value ? 'format-option format-option--active' : 'format-option'} key={value}>
                    <input type="radio" name="format" value={value} checked={format === value} onChange={() => setFormat(value)} />
                    <Icon size={21} />
                    <span><strong>{label}{recommended && <small>Recommended</small>}</strong><span>{description}</span></span>
                    <i aria-hidden="true">{format === value && <Check size={14} />}</i>
                  </label>
                ))}
              </fieldset>

              <div className="batch-summary">
                <h3>Preflight check</h3>
                <dl>
                  <div><dt><FileCheck2 size={16} /> Template</dt><dd>{template.width.toLocaleString()} × {template.height.toLocaleString()} px</dd></div>
                  <div><dt><Files size={16} /> Certificates</dt><dd>{names.length.toLocaleString()}</dd></div>
                  <div><dt><FileArchive size={16} /> Estimated package</dt><dd>About {formatBytes(sizeEstimate)}</dd></div>
                </dl>
              </div>
              {error && <p className="inline-error" role="alert">{error}</p>}
              <button className="button button--primary button--wide button--large" type="button" onClick={() => void startGeneration()}>{status === 'error' ? 'Try generation again' : 'Generate certificates'} <Download size={19} /></button>
              <p className="export-panel__fineprint">File names use participant names. Repeated names receive a number so no certificate is overwritten.</p>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}

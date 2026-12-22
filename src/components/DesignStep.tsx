import { useMemo, useState } from 'react'
import { AlignCenter, AlignLeft, AlignRight, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Copy, Eye, EyeOff, FileImage, FileSpreadsheet, Move, Plus, RotateCcw, Search, Trash2, Type } from 'lucide-react'
import type { RosterWorkbook, TemplateAsset, TextAlignment, TextLayer } from '../types'
import { createStaticTextLayer, defaultTextLayers, FONT_OPTIONS, fontUsesSingleWeight } from '../lib/certificate'
import { clamp, formatBytes } from '../lib/format'
import { CertificateCanvas } from './CertificateCanvas'

interface DesignStepProps {
  template: TemplateAsset
  workbook: RosterWorkbook
  layers: TextLayer[]
  sampleIndex: number
  onLayersChange: (layers: TextLayer[]) => void
  onSampleChange: (index: number) => void
  onBack: () => void
  onContinue: () => void
}

const alignmentOptions: readonly { value: TextAlignment; label: string; icon: typeof AlignLeft }[] = [
  { value: 'left', label: 'Align left', icon: AlignLeft },
  { value: 'center', label: 'Align center', icon: AlignCenter },
  { value: 'right', label: 'Align right', icon: AlignRight },
]

export function DesignStep({
  template,
  workbook,
  layers,
  sampleIndex,
  onLayersChange,
  onSampleChange,
  onBack,
  onContinue,
}: DesignStepProps) {
  const [query, setQuery] = useState('')
  const [selectedLayerId, setSelectedLayerId] = useState(layers[0]?.id ?? '')
  const names = workbook.names
  const sampleName = names[sampleIndex] ?? names[0] ?? 'Attendee Name'
  const selectedLayer = layers.find((layer) => layer.id === selectedLayerId) ?? layers[0]!
  const filteredNames = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase()
    return names
      .map((name, index) => ({ name, index }))
      .filter((item) => !normalized || item.name.toLocaleLowerCase().includes(normalized))
      .slice(0, 60)
  }, [names, query])
  const minimumSize = Math.max(12, Math.round(template.width * 0.012))
  const maximumSize = Math.max(minimumSize + 1, Math.round(template.width * 0.12))
  const longestName = names.reduce((longest, name) => name.length > longest.length ? name : longest, '')

  const updateLayer = (id: string, update: Partial<TextLayer>) => {
    onLayersChange(layers.map((layer) => layer.id === id ? { ...layer, ...update } : layer))
  }

  const addLayer = () => {
    if (layers.length >= 12) return
    const next = createStaticTextLayer(template.width, layers.length)
    onLayersChange([...layers, next])
    setSelectedLayerId(next.id)
  }

  const duplicateLayer = (layer: TextLayer) => {
    if (layers.length >= 12) return
    const copy: TextLayer = {
      ...layer,
      id: crypto.randomUUID(),
      label: `${layer.label} copy`,
      kind: 'static',
      content: layer.kind === 'participant' ? sampleName : layer.content,
      y: clamp(layer.y + 0.07, 0.06, 0.94),
    }
    onLayersChange([...layers, copy])
    setSelectedLayerId(copy.id)
  }

  const deleteLayer = (id: string) => {
    const next = layers.filter((layer) => layer.id !== id)
    if (!next.length) return
    setSelectedLayerId(next[0]!.id)
    onLayersChange(next)
  }

  const resetSelected = () => {
    if (selectedLayer.kind === 'participant') {
      const base = defaultTextLayers(template.width)[0]!
      updateLayer(selectedLayer.id, { ...base, id: selectedLayer.id })
    } else {
      const base = createStaticTextLayer(template.width, layers.indexOf(selectedLayer) + 1)
      updateLayer(selectedLayer.id, {
        x: base.x,
        y: base.y,
        fontFamily: base.fontFamily,
        fontSize: base.fontSize,
        color: base.color,
        fontWeight: base.fontWeight,
        maxWidth: base.maxWidth,
        alignment: base.alignment,
      })
    }
  }

  const moveSample = (offset: number) => {
    onSampleChange((sampleIndex + offset + names.length) % names.length)
  }

  return (
    <section className="design-screen" aria-labelledby="design-title">
      <div className="design-toolbar">
        <div><h1 id="design-title">Compose the certificate in layers</h1><p>Move the participant name, add extra text, and give every line its own type voice and position.</p></div>
        <div className="design-toolbar__actions"><button className="button button--quiet" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="button button--primary" type="button" onClick={onContinue}>Review batch <ArrowRight size={17} /></button></div>
      </div>
      <div className="design-workbench">
        <aside className="source-panel">
          <div className="source-panel__heading"><h2>Batch proof</h2><span>{names.length.toLocaleString()}</span></div>
          <div className="source-file"><FileImage size={18} /><div><strong>{template.name}</strong><small>{template.width} × {template.height} · {formatBytes(template.size)}</small></div></div>
          <div className="source-file"><FileSpreadsheet size={18} /><div><strong>{workbook.fileName}</strong><small>{workbook.sheets[workbook.activeSheetIndex]?.name} · {layers.length} text {layers.length === 1 ? 'layer' : 'layers'}</small></div></div>
          <label className="source-search"><span className="visually-hidden">Search attendee names</span><Search size={16} /><input type="search" placeholder="Find a sample name" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="attendee-list" aria-label="Choose a sample attendee">
            {filteredNames.map(({ name, index }) => <button className={index === sampleIndex ? 'attendee-list__item attendee-list__item--active' : 'attendee-list__item'} type="button" key={`${name}-${index}`} onClick={() => onSampleChange(index)}><span>{String(index + 1).padStart(3, '0')}</span><strong>{name}</strong></button>)}
            {filteredNames.length === 0 && <p className="attendee-list__empty">No names match “{query}”.</p>}
          </div>
          <div className="longest-name"><small>Longest name to check</small><button type="button" onClick={() => onSampleChange(names.indexOf(longestName))}>{longestName}</button></div>
        </aside>

        <div className="canvas-workspace">
          <div className="canvas-toolbar">
            <span><Move size={15} /> Drag selected layer or use arrow keys</span>
            <div className="sample-switcher"><button type="button" onClick={() => moveSample(-1)} aria-label="Previous attendee"><ChevronLeft size={18} /></button><strong>{sampleIndex + 1} / {names.length}</strong><button type="button" onClick={() => moveSample(1)} aria-label="Next attendee"><ChevronRight size={18} /></button></div>
          </div>
          <CertificateCanvas
            template={template}
            name={sampleName}
            layers={layers}
            selectedLayerId={selectedLayer.id}
            editable
            onSelectLayer={setSelectedLayerId}
            onPositionChange={(id, position) => updateLayer(id, position)}
          />
          <div className="canvas-status"><span>Exact export size · {template.width.toLocaleString()} × {template.height.toLocaleString()} px</span><span>{selectedLayer.x === 0.5 ? 'Centered horizontally' : `X ${Math.round(selectedLayer.x * 100)}%`} · Y {Math.round(selectedLayer.y * 100)}%</span></div>
        </div>

        <aside className="style-panel layer-panel">
          <div className="style-panel__heading"><h2>Text layers</h2><button className="icon-button" type="button" disabled={layers.length >= 12} onClick={addLayer} aria-label="Add text layer" title="Add text"><Plus size={18} /></button></div>
          <div className="layer-list" aria-label="Certificate text layers">
            {layers.map((layer, index) => (
              <div className={layer.id === selectedLayer.id ? 'layer-row layer-row--active' : 'layer-row'} key={layer.id}>
                <button type="button" onClick={() => setSelectedLayerId(layer.id)}><span>{String(index + 1).padStart(2, '0')}</span><strong>{layer.label}</strong></button>
                <button type="button" onClick={() => updateLayer(layer.id, { visible: !layer.visible })} aria-label={layer.visible ? `Hide ${layer.label}` : `Show ${layer.label}`}>{layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}</button>
              </div>
            ))}
          </div>
          <div className="layer-actions">
            <button type="button" onClick={() => duplicateLayer(selectedLayer)} disabled={layers.length >= 12}><Copy size={14} /> Duplicate</button>
            <button type="button" onClick={resetSelected}><RotateCcw size={14} /> Reset</button>
            <button className="is-danger" type="button" onClick={() => deleteLayer(selectedLayer.id)} disabled={selectedLayer.kind === 'participant'}><Trash2 size={14} /> Delete</button>
          </div>
          <label className="field field--compact"><span>Layer name</span><input className="builder-input" maxLength={40} value={selectedLayer.label} onChange={(event) => updateLayer(selectedLayer.id, { label: event.target.value })} /></label>
          <label className="field field--compact"><span>{selectedLayer.kind === 'participant' ? 'Dynamic content' : 'Text content'}</span>{selectedLayer.kind === 'participant' ? <div className="dynamic-token"><Type size={15} /> {'{{name}}'} changes for every participant</div> : <textarea className="layer-content" rows={2} maxLength={240} value={selectedLayer.content} onChange={(event) => updateLayer(selectedLayer.id, { content: event.target.value })} />}</label>
          <label className="field field--compact"><span>Typeface</span><span className="select-wrap"><select value={selectedLayer.fontFamily} onChange={(event) => { const fontFamily = event.target.value as TextLayer['fontFamily']; updateLayer(selectedLayer.id, { fontFamily, fontWeight: fontUsesSingleWeight(fontFamily) ? 400 : selectedLayer.fontWeight }) }}>{FONT_OPTIONS.map((font) => <option value={font.value} key={font.value}>{font.label} · {font.character}</option>)}</select></span></label>
          <div className="control-pair">
            <label className="field field--compact"><span>Size</span><input className="number-input" type="number" min={minimumSize} max={maximumSize} value={Math.round(selectedLayer.fontSize)} onChange={(event) => updateLayer(selectedLayer.id, { fontSize: Number(event.target.value) })} /></label>
            <label className="field field--compact"><span>Weight</span><span className="select-wrap"><select value={selectedLayer.fontWeight} disabled={fontUsesSingleWeight(selectedLayer.fontFamily)} onChange={(event) => updateLayer(selectedLayer.id, { fontWeight: Number(event.target.value) as TextLayer['fontWeight'] })}><option value={400}>Regular</option><option value={600}>Semi-bold</option><option value={700}>Bold</option></select></span></label>
          </div>
          <label className="range-control"><span><strong>Font size</strong><output>{Math.round(selectedLayer.fontSize)} px</output></span><input type="range" min={minimumSize} max={maximumSize} value={selectedLayer.fontSize} onChange={(event) => updateLayer(selectedLayer.id, { fontSize: Number(event.target.value) })} /></label>
          <label className="field field--compact"><span>Text color</span><span className="color-control"><input type="color" value={selectedLayer.color} onChange={(event) => updateLayer(selectedLayer.id, { color: event.target.value })} aria-label="Choose layer color" /><input key={`${selectedLayer.id}-${selectedLayer.color}`} type="text" maxLength={7} pattern="#[0-9a-fA-F]{6}" defaultValue={selectedLayer.color.toUpperCase()} onBlur={(event) => { const value = event.currentTarget.value; if (/^#[0-9a-fA-F]{6}$/.test(value)) updateLayer(selectedLayer.id, { color: value }); else event.currentTarget.value = selectedLayer.color.toUpperCase() }} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }} aria-label="Layer color hex value" /></span></label>
          <fieldset className="segmented-control"><legend>Text alignment</legend><div>{alignmentOptions.map(({ value, label, icon: Icon }) => <button className={selectedLayer.alignment === value ? 'is-active' : ''} type="button" key={value} onClick={() => updateLayer(selectedLayer.id, { alignment: value })} aria-label={label} aria-pressed={selectedLayer.alignment === value}><Icon size={18} /></button>)}</div></fieldset>
          <label className="range-control"><span><strong>Maximum width</strong><output>{Math.round(selectedLayer.maxWidth * 100)}%</output></span><input type="range" min={20} max={95} value={Math.round(selectedLayer.maxWidth * 100)} onChange={(event) => updateLayer(selectedLayer.id, { maxWidth: Number(event.target.value) / 100 })} /></label>
          <button className="button button--primary button--wide style-panel__continue" type="button" onClick={onContinue}>Review {names.length.toLocaleString()} certificates <ArrowRight size={17} /></button>
        </aside>
      </div>
    </section>
  )
}

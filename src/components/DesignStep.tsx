import { useMemo, useState } from 'react'
import { AlignCenter, AlignLeft, AlignRight, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, FileImage, FileSpreadsheet, Move, RotateCcw, Search } from 'lucide-react'
import type { NameStyle, RosterWorkbook, TemplateAsset, TextAlignment } from '../types'
import { defaultNameStyle, FONT_OPTIONS } from '../lib/certificate'
import { formatBytes } from '../lib/format'
import { CertificateCanvas } from './CertificateCanvas'

interface DesignStepProps {
  template: TemplateAsset
  workbook: RosterWorkbook
  style: NameStyle
  sampleIndex: number
  onStyleChange: (style: NameStyle) => void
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
  style,
  sampleIndex,
  onStyleChange,
  onSampleChange,
  onBack,
  onContinue,
}: DesignStepProps) {
  const [query, setQuery] = useState('')
  const names = workbook.names
  const sampleName = names[sampleIndex] ?? names[0] ?? 'Attendee Name'
  const filteredNames = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase()
    return names
      .map((name, index) => ({ name, index }))
      .filter((item) => !normalized || item.name.toLocaleLowerCase().includes(normalized))
      .slice(0, 60)
  }, [names, query])
  const minimumSize = Math.max(12, Math.round(template.width * 0.015))
  const maximumSize = Math.max(minimumSize + 1, Math.round(template.width * 0.1))
  const longestName = names.reduce((longest, name) => name.length > longest.length ? name : longest, '')

  const changeStyle = <Key extends keyof NameStyle>(key: Key, value: NameStyle[Key]) => {
    onStyleChange({ ...style, [key]: value })
  }

  const moveSample = (offset: number) => {
    onSampleChange((sampleIndex + offset + names.length) % names.length)
  }

  return (
    <section className="design-screen" aria-labelledby="design-title">
      <div className="design-toolbar">
        <div><h1 id="design-title">Place the attendee name</h1><p>Drag the highlighted name on the certificate. Switch samples to check short and long names.</p></div>
        <div className="design-toolbar__actions"><button className="button button--quiet" type="button" onClick={onBack}><ArrowLeft size={17} /> Back</button><button className="button button--primary" type="button" onClick={onContinue}>Review batch <ArrowRight size={17} /></button></div>
      </div>
      <div className="design-workbench">
        <aside className="source-panel">
          <div className="source-panel__heading"><h2>Batch sources</h2><span>{names.length.toLocaleString()}</span></div>
          <div className="source-file"><FileImage size={18} /><div><strong>{template.name}</strong><small>{template.width} × {template.height} · {formatBytes(template.size)}</small></div></div>
          <div className="source-file"><FileSpreadsheet size={18} /><div><strong>{workbook.fileName}</strong><small>{workbook.sheets[workbook.activeSheetIndex]?.name} · one name column</small></div></div>
          <label className="source-search"><span className="visually-hidden">Search attendee names</span><Search size={16} /><input type="search" placeholder="Find a sample name" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="attendee-list" aria-label="Choose a sample attendee">
            {filteredNames.map(({ name, index }) => <button className={index === sampleIndex ? 'attendee-list__item attendee-list__item--active' : 'attendee-list__item'} type="button" key={`${name}-${index}`} onClick={() => onSampleChange(index)}><span>{String(index + 1).padStart(3, '0')}</span><strong>{name}</strong></button>)}
            {filteredNames.length === 0 && <p className="attendee-list__empty">No names match “{query}”.</p>}
          </div>
          <div className="longest-name"><small>Longest name to check</small><button type="button" onClick={() => onSampleChange(names.indexOf(longestName))}>{longestName}</button></div>
        </aside>

        <div className="canvas-workspace">
          <div className="canvas-toolbar">
            <span><Move size={15} /> Drag name or use arrow keys</span>
            <div className="sample-switcher"><button type="button" onClick={() => moveSample(-1)} aria-label="Previous attendee"><ChevronLeft size={18} /></button><strong>{sampleIndex + 1} / {names.length}</strong><button type="button" onClick={() => moveSample(1)} aria-label="Next attendee"><ChevronRight size={18} /></button></div>
          </div>
          <CertificateCanvas
            template={template}
            name={sampleName}
            style={style}
            editable
            onPositionChange={({ x, y }) => onStyleChange({ ...style, x, y })}
          />
          <div className="canvas-status"><span>Exact export size · {template.width.toLocaleString()} × {template.height.toLocaleString()} px</span><span>{style.x === 0.5 ? 'Centered horizontally' : `X ${Math.round(style.x * 100)}%`} · Y {Math.round(style.y * 100)}%</span></div>
        </div>

        <aside className="style-panel">
          <div className="style-panel__heading"><h2>Name style</h2><button className="icon-button" type="button" onClick={() => onStyleChange(defaultNameStyle(template.width))} aria-label="Reset name style" title="Reset style"><RotateCcw size={17} /></button></div>
          <label className="field field--compact"><span>Typeface</span><span className="select-wrap"><select value={style.fontFamily} onChange={(event) => { const fontFamily = event.target.value as NameStyle['fontFamily']; onStyleChange({ ...style, fontFamily, fontWeight: fontFamily === 'Great Vibes' ? 400 : style.fontWeight }) }}>{FONT_OPTIONS.map((font) => <option value={font.value} key={font.value}>{font.label} · {font.character}</option>)}</select></span></label>
          <div className="control-pair">
            <label className="field field--compact"><span>Size</span><input className="number-input" type="number" min={minimumSize} max={maximumSize} value={Math.round(style.fontSize)} onChange={(event) => changeStyle('fontSize', Number(event.target.value))} /></label>
            <label className="field field--compact"><span>Weight</span><span className="select-wrap"><select value={style.fontWeight} disabled={style.fontFamily === 'Great Vibes'} onChange={(event) => changeStyle('fontWeight', Number(event.target.value) as NameStyle['fontWeight'])}><option value={400}>Regular</option><option value={600}>Semi-bold</option><option value={700}>Bold</option></select></span></label>
          </div>
          <label className="range-control"><span><strong>Font size</strong><output>{Math.round(style.fontSize)} px</output></span><input type="range" min={minimumSize} max={maximumSize} value={style.fontSize} onChange={(event) => changeStyle('fontSize', Number(event.target.value))} /></label>
          <label className="field field--compact"><span>Text color</span><span className="color-control"><input type="color" value={style.color} onChange={(event) => changeStyle('color', event.target.value)} aria-label="Choose name color" /><input key={style.color} type="text" maxLength={7} pattern="#[0-9a-fA-F]{6}" defaultValue={style.color.toUpperCase()} onBlur={(event) => { const value = event.currentTarget.value; if (/^#[0-9a-fA-F]{6}$/.test(value)) changeStyle('color', value); else event.currentTarget.value = style.color.toUpperCase() }} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }} aria-label="Name color hex value" /></span></label>
          <fieldset className="segmented-control"><legend>Text alignment</legend><div>{alignmentOptions.map(({ value, label, icon: Icon }) => <button className={style.alignment === value ? 'is-active' : ''} type="button" key={value} onClick={() => changeStyle('alignment', value)} aria-label={label} aria-pressed={style.alignment === value}><Icon size={18} /></button>)}</div></fieldset>
          <label className="range-control"><span><strong>Maximum width</strong><output>{Math.round(style.maxWidth * 100)}%</output></span><input type="range" min={30} max={90} value={Math.round(style.maxWidth * 100)} onChange={(event) => changeStyle('maxWidth', Number(event.target.value) / 100)} /></label>
          <div className="fit-note"><strong>Long names shrink automatically</strong><p>The chosen size remains the maximum. CertForge reduces only names that exceed this width.</p></div>
          <button className="button button--primary button--wide style-panel__continue" type="button" onClick={onContinue}>Review {names.length.toLocaleString()} certificates <ArrowRight size={17} /></button>
        </aside>
      </div>
    </section>
  )
}

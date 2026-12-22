import { useRef } from 'react'
import { BadgeCheck, ImagePlus, PenLine, Sparkles } from 'lucide-react'
import type { BuiltInTemplateId, TemplateEditorConfig } from '../types'
import { BUILT_IN_TEMPLATES, defaultBuiltInConfig, fileAsDataUrl } from '../lib/builtInTemplates'

interface BuiltInTemplateBuilderProps {
  config: TemplateEditorConfig
  busy: boolean
  onChange: (config: TemplateEditorConfig) => void
  onUse: () => void
}

type ImageField = 'logoDataUrl' | 'leftSignatureDataUrl' | 'rightSignatureDataUrl'

export function BuiltInTemplateBuilder({ config, busy, onChange, onUse }: BuiltInTemplateBuilderProps) {
  const logoRef = useRef<HTMLInputElement>(null)
  const leftSignatureRef = useRef<HTMLInputElement>(null)
  const rightSignatureRef = useRef<HTMLInputElement>(null)

  const update = <Key extends keyof TemplateEditorConfig>(key: Key, value: TemplateEditorConfig[Key]) => {
    onChange({ ...config, [key]: value })
  }

  const changeTemplate = (templateId: BuiltInTemplateId) => {
    const palette = defaultBuiltInConfig(templateId)
    onChange({
      ...config,
      templateId,
      primaryColor: palette.primaryColor,
      secondaryColor: palette.secondaryColor,
      backgroundColor: palette.backgroundColor,
    })
  }

  const loadImage = async (field: ImageField, file: File | undefined) => {
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 3 * 1024 * 1024) return
    update(field, await fileAsDataUrl(file))
  }

  return (
    <div className="template-builder">
      <div className="template-builder__intro">
        <span><Sparkles size={20} /></span>
        <div><h2>Start from a ready-made design</h2><p>Choose a complete style, then replace its copy, colors, logo, and signatories before adding attendee names.</p></div>
      </div>

      <div className="template-gallery" aria-label="Built-in certificate styles">
        {BUILT_IN_TEMPLATES.map((template) => (
          <button
            type="button"
            className={config.templateId === template.id ? 'template-card template-card--active' : 'template-card'}
            key={template.id}
            onClick={() => changeTemplate(template.id)}
            aria-pressed={config.templateId === template.id}
          >
            <span className={`template-card__art template-card__art--${template.id}`} aria-hidden="true">
              <i /><i /><i /><b>Event</b><em>Name</em>
            </span>
            <strong>{template.name}</strong>
            <small>{template.description}</small>
            <span className="template-card__swatches" aria-hidden="true">{template.swatches.map((swatch) => <i style={{ background: swatch }} key={swatch} />)}</span>
          </button>
        ))}
      </div>

      <div className="template-customizer">
        <section>
          <h3><PenLine size={17} /> Certificate copy</h3>
          <label className="field field--compact"><span>Certificate title</span><input className="builder-input" value={config.certificateTitle} maxLength={70} onChange={(event) => update('certificateTitle', event.target.value)} /></label>
          <label className="field field--compact"><span>Presentation line</span><input className="builder-input" value={config.presentationLine} maxLength={110} onChange={(event) => update('presentationLine', event.target.value)} /></label>
          <div className="control-pair"><label className="field field--compact"><span>Event name</span><input className="builder-input" value={config.eventName} maxLength={50} onChange={(event) => update('eventName', event.target.value)} /></label><label className="field field--compact"><span>Edition or program</span><input className="builder-input" value={config.eventEdition} maxLength={70} onChange={(event) => update('eventEdition', event.target.value)} /></label></div>
          <div className="control-pair"><label className="field field--compact"><span>Date</span><input className="builder-input" value={config.dateLine} maxLength={45} onChange={(event) => update('dateLine', event.target.value)} /></label><label className="field field--compact"><span>Location</span><input className="builder-input" value={config.locationLine} maxLength={45} onChange={(event) => update('locationLine', event.target.value)} /></label></div>
        </section>

        <section>
          <h3><BadgeCheck size={17} /> Signatories</h3>
          <div className="control-pair"><label className="field field--compact"><span>Left name</span><input className="builder-input" value={config.leftSignerName} maxLength={50} onChange={(event) => update('leftSignerName', event.target.value)} /></label><label className="field field--compact"><span>Left role</span><input className="builder-input" value={config.leftSignerRole} maxLength={60} onChange={(event) => update('leftSignerRole', event.target.value)} /></label></div>
          <div className="control-pair"><label className="field field--compact"><span>Right name</span><input className="builder-input" value={config.rightSignerName} maxLength={50} onChange={(event) => update('rightSignerName', event.target.value)} /></label><label className="field field--compact"><span>Right role</span><input className="builder-input" value={config.rightSignerRole} maxLength={60} onChange={(event) => update('rightSignerRole', event.target.value)} /></label></div>
          <div className="image-upload-row">
            <input ref={logoRef} className="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => void loadImage('logoDataUrl', event.target.files?.[0])} />
            <input ref={leftSignatureRef} className="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => void loadImage('leftSignatureDataUrl', event.target.files?.[0])} />
            <input ref={rightSignatureRef} className="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => void loadImage('rightSignatureDataUrl', event.target.files?.[0])} />
            <button className={config.logoDataUrl ? 'image-upload image-upload--ready' : 'image-upload'} type="button" onClick={() => logoRef.current?.click()}><ImagePlus size={17} /> {config.logoDataUrl ? 'Logo added' : 'Add logo'}</button>
            <button className={config.leftSignatureDataUrl ? 'image-upload image-upload--ready' : 'image-upload'} type="button" onClick={() => leftSignatureRef.current?.click()}><ImagePlus size={17} /> Left signature</button>
            <button className={config.rightSignatureDataUrl ? 'image-upload image-upload--ready' : 'image-upload'} type="button" onClick={() => rightSignatureRef.current?.click()}><ImagePlus size={17} /> Right signature</button>
          </div>
        </section>

        <section>
          <h3><Sparkles size={17} /> Color system</h3>
          <div className="builder-colors">
            <label><span>Primary</span><input type="color" value={config.primaryColor} onChange={(event) => update('primaryColor', event.target.value)} /><code>{config.primaryColor.toUpperCase()}</code></label>
            <label><span>Accent</span><input type="color" value={config.secondaryColor} onChange={(event) => update('secondaryColor', event.target.value)} /><code>{config.secondaryColor.toUpperCase()}</code></label>
            <label><span>Ground</span><input type="color" value={config.backgroundColor} onChange={(event) => update('backgroundColor', event.target.value)} /><code>{config.backgroundColor.toUpperCase()}</code></label>
          </div>
          <div className="builder-preview" style={{ background: config.backgroundColor, color: config.primaryColor, borderColor: config.primaryColor }}>
            <span style={{ background: config.secondaryColor }} />
            <small>{config.eventName}</small>
            <strong>{config.certificateTitle}</strong>
            <i style={{ background: config.secondaryColor }} />
            <p>{config.eventEdition}</p>
          </div>
          <button className="button button--primary button--wide button--large" type="button" disabled={busy || !config.certificateTitle.trim() || !config.eventName.trim()} onClick={onUse}>{busy ? 'Rendering template…' : 'Use this custom template'}</button>
        </section>
      </div>
    </div>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, CircleAlert, LogOut, Mail, Pause, RefreshCw, Send, Settings2, ShieldCheck } from 'lucide-react'
import type { EmailDelivery, EmailServiceConfig, EmailTemplate, Participant, TemplateAsset, TextLayer } from '../types'
import type { AdminController } from '../hooks/useAdminSession'
import { createEmailAssetGenerator, DEFAULT_EMAIL_TEMPLATE, EMAIL_THEME_OPTIONS, getEmailServiceConfig, personalize, sendCertificateEmail } from '../lib/email'
import { formatBytes } from '../lib/format'
import { AdminLogin } from './AdminLogin'
import { MosaicMark } from './MosaicMark'

interface EmailDeliveryPanelProps {
  template: TemplateAsset
  participants: Participant[]
  layers: TextLayer[]
  admin: AdminController
}

interface EmailComposerProps {
  template: TemplateAsset
  participants: Participant[]
  layers: TextLayer[]
  adminName: string
  onSignOut: () => void
}

const wait = (milliseconds: number) => new Promise((resolve) => window.setTimeout(resolve, milliseconds))

export function EmailDeliveryPanel({ template, participants, layers, admin }: EmailDeliveryPanelProps) {
  const { session, error, setSession, signOut } = admin
  if (error) return <div className="email-delivery-panel"><p className="inline-error" role="alert">{error}</p></div>
  if (!session) return <div className="email-delivery-panel"><p className="admin-checking">Checking administrator access…</p></div>
  if (!session.authenticated) return <AdminLogin session={session} onSignedIn={setSession} />
  return <EmailComposer template={template} participants={participants} layers={layers} adminName={session.username || 'Administrator'} onSignOut={() => void signOut()} />
}

function EmailComposer({ template, participants, layers, adminName, onSignOut }: EmailComposerProps) {
  const [emailTemplate, setEmailTemplate] = useState<EmailTemplate>(DEFAULT_EMAIL_TEMPLATE)
  const [eventName, setEventName] = useState('')
  const [dateLine, setDateLine] = useState('')
  const [serviceConfig, setServiceConfig] = useState<EmailServiceConfig | null>(null)
  const [configError, setConfigError] = useState('')
  const [deliveries, setDeliveries] = useState<EmailDelivery[]>(() => participants.map((participant) => ({
    participant,
    status: participant.emailValid ? 'pending' : 'skipped',
  })))
  const [sending, setSending] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [globalError, setGlobalError] = useState('')
  const abortRef = useRef<AbortController | null>(null)
  const deliverable = useMemo(() => deliveries.filter((delivery) => delivery.participant.emailValid), [deliveries])
  const sentCount = deliveries.filter((delivery) => delivery.status === 'sent').length
  const failedCount = deliveries.filter((delivery) => delivery.status === 'failed').length
  const pendingCount = deliveries.filter((delivery) => delivery.status === 'pending').length
  const progress = deliverable.length ? Math.round((sentCount / deliverable.length) * 100) : 0
  const eventLabel = eventName.trim() || 'our event'

  useEffect(() => {
    let active = true
    void getEmailServiceConfig()
      .then((config) => { if (active) setServiceConfig(config) })
      .catch((error: unknown) => { if (active) setConfigError(error instanceof Error ? error.message : 'Email configuration could not be loaded.') })
    return () => {
      active = false
      abortRef.current?.abort()
    }
  }, [])

  const changeTemplate = <Key extends keyof EmailTemplate>(key: Key, value: EmailTemplate[Key]) => {
    setEmailTemplate((current) => ({ ...current, [key]: value }))
  }

  const updateDelivery = (rowNumber: number, update: Partial<EmailDelivery>) => {
    setDeliveries((current) => current.map((delivery) => delivery.participant.rowNumber === rowNumber ? { ...delivery, ...update } : delivery))
  }

  const send = async (onlyFailed = false) => {
    const targets = deliveries.filter((delivery) => delivery.participant.emailValid && (onlyFailed ? delivery.status === 'failed' : delivery.status !== 'sent'))
    if (!targets.length) return
    const controller = new AbortController()
    abortRef.current = controller
    setSending(true)
    setConfirming(false)
    setGlobalError('')

    try {
      const createAssets = await createEmailAssetGenerator(template, layers)
      for (const target of targets) {
        if (controller.signal.aborted) break
        updateDelivery(target.participant.rowNumber, { status: 'sending', error: undefined })
        try {
          const { certificatePdf, certificatePreview } = await createAssets(target.participant.name)
          if (serviceConfig && (certificatePdf.size > serviceConfig.maxPdfBytes || certificatePreview.size > serviceConfig.maxPreviewBytes)) {
            throw new Error(`Certificate files are too large to email (${formatBytes(certificatePdf.size + certificatePreview.size)}). Reduce the template resolution or use download instead.`)
          }
          const messageId = await sendCertificateEmail({
            participant: target.participant,
            template: emailTemplate,
            eventName: eventLabel,
            dateLine,
            certificatePdf,
            certificatePreview,
          })
          updateDelivery(target.participant.rowNumber, { status: 'sent', messageId, error: undefined })
        } catch (error) {
          updateDelivery(target.participant.rowNumber, { status: 'failed', error: error instanceof Error ? error.message : 'Delivery failed.' })
        }
        if (!controller.signal.aborted) await wait(serviceConfig?.previewMode ? 120 : 1050)
      }
    } catch (error) {
      setGlobalError(error instanceof Error ? error.message : 'Email delivery could not start.')
    } finally {
      abortRef.current = null
      setSending(false)
    }
  }

  const firstParticipant = deliverable[0]?.participant
  const configured = Boolean(serviceConfig?.enabled)
  const failedMessage = deliveries.find((delivery) => delivery.status === 'failed')?.error

  return (
    <div className="email-delivery-panel">
      <div className="admin-bar"><span><ShieldCheck size={15} /> Signed in as <strong>{adminName}</strong></span><button type="button" onClick={onSignOut}><LogOut size={14} /> Sign out</button></div>
      <div className="email-service-status">
        <span className={configured ? 'email-service-status__icon is-ready' : 'email-service-status__icon'}>{configured ? <ShieldCheck size={18} /> : <Settings2 size={18} />}</span>
        <div><strong>{serviceConfig?.previewMode ? 'Local email simulation' : configured ? 'Email service ready' : 'Email sender setup required'}</strong><p>{serviceConfig ? `${serviceConfig.fromEmail || 'No sender configured'} · ${serviceConfig.region}` : configError || 'Checking the email service…'}</p></div>
      </div>

      <fieldset className="email-theme-picker">
        <legend>Email design</legend>
        <div>
          {EMAIL_THEME_OPTIONS.map((theme) => (
            <label className={emailTemplate.themeId === theme.id ? 'email-theme-card email-theme-card--active' : 'email-theme-card'} key={theme.id}>
              <input type="radio" name="email-theme" value={theme.id} checked={emailTemplate.themeId === theme.id} onChange={() => changeTemplate('themeId', theme.id)} />
              <span className={`email-theme-card__art email-theme-card__art--${theme.id}`} aria-hidden="true">{theme.colors.map((color) => <i style={{ background: color }} key={color} />)}</span>
              <strong>{theme.label}</strong>
              <small>{theme.description}</small>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="email-editor">
        <div className="control-pair">
          <label className="field field--compact"><span>Sender display name</span><input className="builder-input" maxLength={80} value={emailTemplate.fromName} onChange={(event) => changeTemplate('fromName', event.target.value)} /></label>
          <label className="field field--compact"><span>Reply-to address</span><input className="builder-input" type="email" placeholder="Optional" value={emailTemplate.replyTo} onChange={(event) => changeTemplate('replyTo', event.target.value)} /></label>
        </div>
        <p className="sender-preview">Recipients see: <strong>{emailTemplate.fromName.trim() || 'Certificates'}</strong> <code>&lt;{serviceConfig?.fromEmail || 'your verified sender'}&gt;</code></p>
        <div className="control-pair">
          <label className="field field--compact"><span>Event name</span><input className="builder-input" maxLength={80} placeholder="Used for {{event}}" value={eventName} onChange={(event) => setEventName(event.target.value)} /></label>
          <label className="field field--compact"><span>Date</span><input className="builder-input" maxLength={60} placeholder="Used for {{date}}" value={dateLine} onChange={(event) => setDateLine(event.target.value)} /></label>
        </div>
        <label className="field field--compact"><span>Subject</span><input className="builder-input" maxLength={150} value={emailTemplate.subject} onChange={(event) => changeTemplate('subject', event.target.value)} /></label>
        <label className="field field--compact"><span>Email heading</span><input className="builder-input" maxLength={180} value={emailTemplate.heading} onChange={(event) => changeTemplate('heading', event.target.value)} /></label>
        <label className="field field--compact"><span>Message</span><textarea className="builder-textarea" maxLength={5000} value={emailTemplate.message} onChange={(event) => changeTemplate('message', event.target.value)} /></label>
        <p className="placeholder-help">Available placeholders: <code>{'{{name}}'}</code> <code>{'{{email}}'}</code> <code>{'{{event}}'}</code> <code>{'{{date}}'}</code></p>
      </div>

      {firstParticipant && (
        <div className={`email-copy-preview email-copy-preview--${emailTemplate.themeId}`}>
          <small>Preview for {firstParticipant.email}</small>
          <strong>{personalize(emailTemplate.subject, firstParticipant, eventLabel, dateLine)}</strong>
          <h3>{personalize(emailTemplate.heading, firstParticipant, eventLabel, dateLine)}</h3>
          <p>Hello {firstParticipant.name},</p>
          <p>{personalize(emailTemplate.message, firstParticipant, eventLabel, dateLine)}</p>
          <span><Mail size={15} /> Certificate image below · PDF attached</span>
        </div>
      )}

      <div className="delivery-summary">
        <div><strong>{deliverable.length.toLocaleString()}</strong><span>Ready</span></div>
        <div><strong>{sentCount.toLocaleString()}</strong><span>Sent</span></div>
        <div><strong>{failedCount.toLocaleString()}</strong><span>Failed</span></div>
        <div><strong>{participants.length - deliverable.length}</strong><span>Skipped</span></div>
      </div>

      {(sending || sentCount > 0) && <div className="delivery-progress"><progress max={deliverable.length} value={sentCount}>{progress}%</progress><span>{progress}% delivered</span></div>}
      {globalError && <p className="inline-error" role="alert">{globalError}</p>}
      {failedMessage && !sending && <p className="inline-error" role="alert">{failedMessage}</p>}

      {confirming ? (
        <div className="send-confirmation" role="alertdialog" aria-labelledby="send-confirmation-title">
          <h3 id="send-confirmation-title">Send {pendingCount.toLocaleString()} personalized emails now?</h3>
          <p>Each participant receives one email with their certificate preview and PDF attachment. Sending cannot be undone.</p>
          <div><button className="button button--secondary" type="button" onClick={() => setConfirming(false)}>Review again</button><button className="button button--primary" type="button" onClick={() => void send()}>Confirm and send</button></div>
        </div>
      ) : sending ? (
        <button className="button button--secondary button--wide" type="button" onClick={() => abortRef.current?.abort()}><Pause size={17} /> Stop after current email</button>
      ) : failedCount > 0 ? (
        <div className="delivery-actions"><button className="button button--secondary" type="button" onClick={() => void send(true)}><RefreshCw size={17} /> Retry {failedCount} failed</button>{pendingCount > 0 && <button className="button button--primary" type="button" onClick={() => setConfirming(true)}><Send size={17} /> Send remaining</button>}</div>
      ) : sentCount === deliverable.length && deliverable.length > 0 ? (
        <div className="delivery-complete"><MosaicMark complete={9} /><strong>All deliverable certificates sent</strong></div>
      ) : (
        <button className="button button--primary button--wide button--large" type="button" disabled={!configured || deliverable.length === 0 || !emailTemplate.subject.trim() || !emailTemplate.heading.trim() || !emailTemplate.message.trim()} onClick={() => setConfirming(true)}><Send size={19} /> Review and send {deliverable.length.toLocaleString()} emails</button>
      )}

      <div className="delivery-list" aria-label="Email delivery status">
        {deliveries.slice(0, 10).map((delivery) => (
          <div key={delivery.participant.rowNumber}>
            <span>{delivery.status === 'sent' ? <Check size={14} /> : delivery.status === 'failed' ? <CircleAlert size={14} /> : <Mail size={14} />}</span>
            <p><strong>{delivery.participant.name}</strong><small>{delivery.participant.email || 'No valid email'}</small></p>
            <b className={`delivery-status delivery-status--${delivery.status}`}>{delivery.status}</b>
          </div>
        ))}
        {deliveries.length > 10 && <p className="delivery-list__more">Plus {(deliveries.length - 10).toLocaleString()} more participants</p>}
      </div>
    </div>
  )
}

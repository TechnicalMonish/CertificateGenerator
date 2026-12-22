import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { serve } from '@hono/node-server'
import { SESv2Client, SendEmailCommand, SESv2ServiceException } from '@aws-sdk/client-sesv2'
import { Hono } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { secureHeaders } from 'hono/secure-headers'

const app = new Hono()
const region = process.env.CERTFORGE_SES_REGION?.trim() || 'us-east-1'
const fromEmail = process.env.CERTFORGE_FROM_EMAIL?.trim() || ''
const previewMode = process.env.CERTFORGE_EMAIL_MODE === 'preview' && process.env.NODE_ENV !== 'production'
const adminUsername = previewMode ? 'admin' : process.env.CERTFORGE_ADMIN_USERNAME?.trim() || ''
const previewPasswordHash = hashPassword('preview-admin')
const adminPasswordHash = previewMode ? previewPasswordHash : process.env.CERTFORGE_ADMIN_PASSWORD_HASH?.trim() || ''
const sessionSecret = previewMode
  ? randomBytes(32).toString('hex')
  : process.env.CERTFORGE_SESSION_SECRET?.trim() || ''
const adminConfigured = Boolean(adminUsername && adminPasswordHash && sessionSecret.length >= 32)
const SESSION_COOKIE = 'certforge_admin'
const SESSION_SECONDS = 8 * 60 * 60
const ses = new SESv2Client({ region, maxAttempts: 3 })
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_PDF_BYTES = 4 * 1024 * 1024
const MAX_PREVIEW_BYTES = 700 * 1024
const MAX_SEND_REQUESTS_PER_MINUTE = 70
const MAX_LOGIN_ATTEMPTS = 8
const LOGIN_WINDOW_MS = 15 * 60_000
const sendWindows = new Map<string, { count: number; startedAt: number }>()
const loginWindows = new Map<string, { count: number; startedAt: number }>()

app.use('*', secureHeaders({
  crossOriginResourcePolicy: 'same-site',
  referrerPolicy: 'no-referrer',
  strictTransportSecurity: 'max-age=31536000; includeSubDomains',
}))

app.use('/api/*', async (context, next) => {
  await next()
  context.header('Cache-Control', 'no-store')
})

function hashPassword(password: string) {
  const salt = randomBytes(16)
  const hash = scryptSync(password, salt, 64)
  return `scrypt.${salt.toString('base64url')}.${hash.toString('base64url')}`
}

function verifyPassword(password: string, stored: string) {
  const [scheme, saltValue, hashValue] = stored.split('.')
  if (scheme !== 'scrypt' || !saltValue || !hashValue) return false
  const expected = Buffer.from(hashValue, 'base64url')
  if (expected.length !== 64) return false
  const actual = scryptSync(password, Buffer.from(saltValue, 'base64url'), 64)
  return timingSafeEqual(actual, expected)
}

function safeEqual(first: string, second: string) {
  const left = createHash('sha256').update(first).digest()
  const right = createHash('sha256').update(second).digest()
  return timingSafeEqual(left, right)
}

function sign(payload: string) {
  return createHmac('sha256', sessionSecret).update(payload).digest('base64url')
}

function createSessionToken(username: string) {
  const payload = Buffer.from(JSON.stringify({ u: username, exp: Date.now() + SESSION_SECONDS * 1000 })).toString('base64url')
  return `${payload}.${sign(payload)}`
}

function readSession(token: string | undefined) {
  if (!token || !adminConfigured) return null
  const [payload, signature] = token.split('.')
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { u?: string; exp?: number }
    if (!data.u || !data.exp || data.exp < Date.now() || !safeEqual(data.u, adminUsername)) return null
    return { username: data.u }
  } catch {
    return null
  }
}

function cleanHeader(value: string, limit: number) {
  const printable = Array.from(value, (character) => {
    const code = character.charCodeAt(0)
    return code < 32 || code === 127 ? ' ' : character
  }).join('')
  return printable.replace(/\s+/g, ' ').trim().slice(0, limit)
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function paragraphs(value: string) {
  return value
    .split(/\n{2,}/)
    .map((paragraph) => `<p style="margin:0 0 16px;line-height:1.7;color:#3c392f">${escapeHtml(paragraph).replaceAll('\n', '<br>')}</p>`)
    .join('')
}

function emailHtml(heading: string, message: string, recipientName: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4e8c1;font-family:Arial,sans-serif;color:#1f1b18"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4e8c1"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:720px;background:#fff8df;border:1px solid #a89c7e"><tr><td style="padding:32px 28px"><h1 style="margin:0 0 18px;color:#21352a;font-size:28px;line-height:1.2">${escapeHtml(heading)}</h1><p style="margin:0 0 16px;line-height:1.7;color:#3c392f">Hello ${escapeHtml(recipientName)},</p>${paragraphs(message)}<div style="margin-top:28px;border-top:1px solid #d9cfae;padding-top:24px"><img src="cid:certificate-preview" alt="Your certificate" width="664" style="display:block;width:100%;height:auto;border:1px solid #a89c7e"></div><p style="margin:20px 0 0;color:#625b4d;font-size:12px;line-height:1.5">A print-quality PDF is attached to this email.</p></td></tr></table></td></tr></table></body></html>`
}

function clientKey(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || request.headers.get('user-agent')?.slice(0, 120) || 'unknown'
}

function withinWindow(store: Map<string, { count: number; startedAt: number }>, key: string, limit: number, windowMs: number) {
  const now = Date.now()
  const current = store.get(key)
  if (!current || now - current.startedAt >= windowMs) {
    store.set(key, { count: 1, startedAt: now })
    return true
  }
  current.count += 1
  return current.count <= limit
}

function sameOrigin(request: Request) {
  if (previewMode) return true
  const origin = request.headers.get('origin')
  if (!origin) return false
  const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host')
  try {
    return Boolean(forwardedHost && new URL(origin).host === forwardedHost)
  } catch {
    return false
  }
}

function sessionFor(request: Request) {
  const cookieHeader = request.headers.get('cookie') || ''
  const token = cookieHeader.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${SESSION_COOKIE}=`))?.slice(SESSION_COOKIE.length + 1)
  return readSession(token)
}

app.get('/api/health', (context) => context.json({ ok: true }))

app.get('/api/admin/session', (context) => {
  const session = sessionFor(context.req.raw)
  return context.json({
    authenticated: Boolean(session),
    username: session?.username,
    configured: adminConfigured,
    previewMode,
  })
})

app.post('/api/admin/login', async (context) => {
  if (!sameOrigin(context.req.raw)) return context.json({ error: 'This request did not come from the website.' }, 403)
  if (!adminConfigured) return context.json({ error: 'Administrator access is not configured on this deployment.' }, 503)
  if (!withinWindow(loginWindows, clientKey(context.req.raw), MAX_LOGIN_ATTEMPTS, LOGIN_WINDOW_MS)) {
    return context.json({ error: 'Too many sign-in attempts. Wait 15 minutes and try again.' }, 429)
  }

  let body: { username?: unknown; password?: unknown }
  try {
    body = await context.req.json() as { username?: unknown; password?: unknown }
  } catch {
    return context.json({ error: 'The sign-in request could not be read.' }, 400)
  }
  const username = typeof body.username === 'string' ? body.username.trim().slice(0, 120) : ''
  const password = typeof body.password === 'string' ? body.password.slice(0, 256) : ''
  const usernameMatches = safeEqual(username, adminUsername)
  const passwordMatches = verifyPassword(password, adminPasswordHash)

  if (!usernameMatches || !passwordMatches) {
    await new Promise((resolve) => setTimeout(resolve, 700))
    return context.json({ error: 'The name or password is incorrect.' }, 401)
  }

  setCookie(context, SESSION_COOKIE, createSessionToken(adminUsername), {
    httpOnly: true,
    secure: !previewMode,
    sameSite: 'Strict',
    path: '/api',
    maxAge: SESSION_SECONDS,
  })
  loginWindows.delete(clientKey(context.req.raw))
  return context.json({ authenticated: true, username: adminUsername, configured: true, previewMode })
})

app.post('/api/admin/logout', (context) => {
  if (!sameOrigin(context.req.raw)) return context.json({ error: 'This request did not come from the website.' }, 403)
  deleteCookie(context, SESSION_COOKIE, { path: '/api' })
  return context.json({ authenticated: false, configured: adminConfigured, previewMode })
})

app.use('/api/email/*', async (context, next) => {
  const session = readSession(getCookie(context, SESSION_COOKIE))
  if (!session) return context.json({ error: 'Administrator sign-in is required to send email.' }, 401)
  await next()
})

app.get('/api/email/config', (context) => {
  return context.json({
    enabled: previewMode || Boolean(fromEmail),
    previewMode,
    region,
    fromEmail: previewMode ? 'preview@certforge.local' : fromEmail,
    maxPdfBytes: MAX_PDF_BYTES,
    maxPreviewBytes: MAX_PREVIEW_BYTES,
  })
})

app.post('/api/email/send', async (context) => {
  if (!sameOrigin(context.req.raw)) {
    return context.json({ error: 'This request did not come from the CertForge website.' }, 403)
  }
  if (!withinWindow(sendWindows, clientKey(context.req.raw), MAX_SEND_REQUESTS_PER_MINUTE, 60_000)) {
    return context.json({ error: 'Email sending is moving too quickly. Wait a minute and retry the failed recipients.' }, 429)
  }
  if (!previewMode && !fromEmail) {
    return context.json({ error: 'The deployment owner has not configured a verified SES sender.' }, 503)
  }

  let data: FormData
  try {
    data = await context.req.raw.formData()
  } catch {
    return context.json({ error: 'The email request could not be read.' }, 400)
  }

  const recipientName = cleanHeader(String(data.get('recipientName') || ''), 160)
  const recipientEmail = String(data.get('recipientEmail') || '').trim().toLowerCase()
  const subject = cleanHeader(String(data.get('subject') || ''), 150)
  const heading = cleanHeader(String(data.get('heading') || ''), 180)
  const message = String(data.get('message') || '').replace(/\r/g, '').trim().slice(0, 5000)
  const fromName = cleanHeader(String(data.get('fromName') || 'Certificates'), 80)
  const replyTo = String(data.get('replyTo') || '').trim().toLowerCase()
  const pdf = data.get('certificatePdf')
  const preview = data.get('certificatePreview')

  if (!recipientName || !EMAIL_PATTERN.test(recipientEmail) || !subject || !heading || !message) {
    return context.json({ error: 'Recipient, subject, heading, and message are required.' }, 400)
  }
  if (replyTo && !EMAIL_PATTERN.test(replyTo)) {
    return context.json({ error: 'The reply-to address is not valid.' }, 400)
  }
  if (!(pdf instanceof File) || pdf.type !== 'application/pdf' || pdf.size === 0 || pdf.size > MAX_PDF_BYTES) {
    return context.json({ error: 'The certificate PDF is missing or larger than 4 MB.' }, 400)
  }
  if (!(preview instanceof File) || preview.type !== 'image/jpeg' || preview.size === 0 || preview.size > MAX_PREVIEW_BYTES) {
    return context.json({ error: 'The inline certificate preview is missing or larger than 700 KB.' }, 400)
  }

  if (previewMode) {
    await new Promise((resolve) => setTimeout(resolve, 180))
    return context.json({ messageId: `preview-${crypto.randomUUID()}`, preview: true })
  }

  try {
    const response = await ses.send(new SendEmailCommand({
      FromEmailAddress: `${fromName} <${fromEmail}>`,
      Destination: { ToAddresses: [recipientEmail] },
      ReplyToAddresses: replyTo ? [replyTo] : undefined,
      Content: {
        Simple: {
          Subject: { Data: subject, Charset: 'UTF-8' },
          Body: {
            Text: { Data: `Hello ${recipientName},\n\n${message}\n\nA print-quality PDF certificate is attached.`, Charset: 'UTF-8' },
            Html: { Data: emailHtml(heading, message, recipientName), Charset: 'UTF-8' },
          },
          Attachments: [
            {
              RawContent: new Uint8Array(await pdf.arrayBuffer()),
              ContentDisposition: 'ATTACHMENT',
              ContentTransferEncoding: 'BASE64',
              ContentType: 'application/pdf',
              FileName: 'certificate.pdf',
              ContentDescription: `Certificate for ${recipientName}`,
            },
            {
              RawContent: new Uint8Array(await preview.arrayBuffer()),
              ContentDisposition: 'INLINE',
              ContentTransferEncoding: 'BASE64',
              ContentType: 'image/jpeg',
              FileName: 'certificate-preview.jpg',
              ContentId: 'certificate-preview',
              ContentDescription: `Certificate preview for ${recipientName}`,
            },
          ],
        },
      },
    }))
    return context.json({ messageId: response.MessageId || 'accepted' })
  } catch (error) {
    if (error instanceof SESv2ServiceException) {
      const status = error.$metadata.httpStatusCode === 429 ? 429 : 502
      console.log(`SES send failed: ${error.name}: ${error.message}`)
      const reason = error.name === 'MessageRejected'
        ? 'SES rejected this email. Check the verified sender, recipient, and sandbox status.'
        : error.name === 'AccessDeniedException' || error.name === 'NotAuthorizedException'
          ? 'The site role is not allowed to send email yet. The deployment owner needs to finish the runtime permission setup.'
          : 'SES could not send this email. Retry it after checking the deployment configuration.'
      return context.json({ error: `${reason} (${error.name})`, code: error.name }, status)
    }
    return context.json({ error: 'The email service could not complete this request.' }, 502)
  }
})

app.notFound((context) => context.json({ error: 'API route not found.' }, 404))
app.onError((_error, context) => context.json({ error: 'The CertForge API encountered an unexpected error.' }, 500))

const port = Number(process.env.PORT || 8787)
const hostname = process.env.HOST || '127.0.0.1'

serve({ fetch: app.fetch, port, hostname }, (info) => {
  if (process.env.NODE_ENV !== 'test') {
    console.log(`CertForge API listening on http://${info.address}:${info.port}`)
  }
})

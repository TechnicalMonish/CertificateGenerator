<div align="center">

# CertForge

**Free, open-source batch certificate generator.**
Upload a template, upload an Excel list, place the name once, and download as many certificates as you need.
Optionally email every participant their certificate from your own mail account.

[![License: MIT](https://img.shields.io/badge/License-MIT-d95e33.svg)](LICENSE)
![Node](https://img.shields.io/badge/Node-22.12%2B-21352a)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-21352a)
![Hosting](https://img.shields.io/badge/Hosting-AWS%20Amplify%20Gen%203-e0a526)

[Live preview](https://preview-lpft--certforge.amplify.app) · [Quick start](#quick-start) · [How to use the website](#how-to-use-the-website) · [Deploy your own](#deploy-your-own-copy-on-aws-amplify) · [Short link ideas](#shorten-the-website-link)

</div>

---

## Table of contents

1. [What it does](#what-it-does)
2. [Features](#features)
3. [How to use the website](#how-to-use-the-website)
4. [Excel file format](#excel-file-format)
5. [Built-in templates](#built-in-templates)
6. [Emailing certificates (admin only)](#emailing-certificates-admin-only)
7. [Architecture](#architecture)
8. [Quick start](#quick-start)
9. [Deploy your own copy on AWS Amplify](#deploy-your-own-copy-on-aws-amplify)
10. [Shorten the website link](#shorten-the-website-link)
11. [Configuration reference](#configuration-reference)
12. [Security and privacy](#security-and-privacy)
13. [Limits](#limits)
14. [Scripts](#scripts)
15. [Project structure](#project-structure)
16. [Testing and quality](#testing-and-quality)
17. [Troubleshooting](#troubleshooting)
18. [FAQ](#faq)
19. [Contributing](#contributing)
20. [License](#license)

---

## What it does

Event organizers, teachers, and communities often need hundreds of personalized certificates. Doing that by hand in a design tool takes hours. CertForge turns it into four steps:

1. **Template**: upload your finished PNG or JPG design, or start from a built-in one.
2. **Attendees**: upload an Excel workbook and pick the name column (and an optional email column).
3. **Place name**: drag the name onto the certificate, style it, and check real attendees.
4. **Generate**: download everything as PDFs or images, or (admin only) email each participant.

There is **no account, no limit on batches, and no upload** for the free features. Everything is rendered in your browser.

## Features

**For everyone (no sign-in)**

- Upload **PNG or JPG** templates, or build from **five customizable built-in designs**
- Edit built-in templates: title, event name, edition, date, location, two signatories, colors, logo, and signature images
- Read **Excel `.xlsx`** workbooks, choose the sheet, the **name column**, and an optional **email column**
- **Drag or use arrow keys** to place one name field directly on the real certificate
- Four certificate typefaces with size, weight, color, alignment, and width controls
- **Automatic fitting**: long names shrink to stay inside the chosen width
- Preview any participant, search names, and jump to the longest name to check it
- Download as **individual PDFs (ZIP)**, **PNG images (ZIP)**, or **one combined PDF**
- Duplicate names get numbered file names, so nothing is overwritten
- Progress with cancel, responsive layout, keyboard and screen-reader friendly controls

**For the administrator only**

- Single **admin name and password** login
- **Email each participant** their own certificate: inline image in the email body plus the PDF attached
- Custom subject, heading, message, sender display name, and reply-to
- Placeholders: `{{name}}`, `{{email}}`, `{{event}}`, `{{date}}`
- Confirmation before sending, per-participant **sent / failed / skipped** status, retry for failures
- Sends through **Amazon SES in your own AWS account**, so any cost is billed to you

## How to use the website

### 1. Choose the certificate foundation

Pick one of two tabs.

- **Template library**: choose one of five designs, edit the text and colors, optionally add a logo and signature images, then press **Use this custom template**.
- **Upload your design**: drop a PNG or JPG (at least 640 × 400 px, up to 20 MB). Use the final size you want, because every certificate exports at exactly the image size. Leave a clear horizontal space where the name will sit.

### 2. Add participants

Drop your `.xlsx` file. CertForge picks the sheet, the name column, and the email column automatically when it recognizes the headers, and you can change any of them. The preview table shows each name next to its email and whether it can be emailed.

### 3. Place the name

- **Drag** the highlighted name on the certificate, or focus it and use the **arrow keys** (hold Shift for 10 px steps).
- A guide line appears when the name is horizontally centered.
- Pick the typeface, size, weight, color, alignment, and **maximum width**.
- Use the arrows or the list to preview different participants. The **Longest name** link jumps to the hardest case.

### 4. Deliver

- **Download files**: choose individual PDFs, PNG images, or one combined PDF, then **Generate certificates** and **Download batch**.
- **Email participants · admin**: sign in with the admin name and password, write the message, review, and send. See [Emailing certificates](#emailing-certificates-admin-only).

## Excel file format

- Format: `.xlsx` (save older `.xls` files as `.xlsx` first).
- The **first non-empty row is the header**. Each later row is one person.
- Recognized name headers: `Name`, `Full name`, `Attendee`, `Participant`.
- Recognized email headers: `Email`, `E-mail`, `Email address`.
- Other columns are ignored. Rows with a blank name are skipped.
- Invalid or missing emails do not block the batch. Those people stay **download only**.

| Name | Email | Team |
| --- | --- | --- |
| Aarav Mehta | aarav@example.org | Events |
| Isha Reddy | isha@example.org | Design |
| Maya Singh | maya@example.org | Programs |

## Built-in templates

All five are drawn on a canvas at 1600 × 1000 px with no external assets, and none carries third-party branding.

| Template | Look |
| --- | --- |
| **Midnight Stage** | Dark stage with gold signals |
| **Terracotta Orbit** | Bright orbital arcs on white |
| **Blueprint Grid** | Architectural grid for technical awards |
| **Contour Map** | Contour lines on deep green |
| **Pixel Frame** | Tiled corners and a double frame |

Every template supports custom text, three colors (primary, accent, ground), an optional logo, and optional left and right signature images (PNG, JPG, or WebP up to 3 MB each).

## Emailing certificates (admin only)

Emailing is the only restricted feature, because it uses the site owner's mail account.

1. Open **Generate** and choose **Email participants · admin**.
2. Sign in with the admin name and password.
3. Fill in the sender display name, optional reply-to, event name, date, subject, heading, and message. Use placeholders such as `Your {{event}} certificate, {{name}}`.
4. Check the live preview, then press **Review and send**, and confirm.
5. Watch each row move to **sent**. Retry any **failed** rows. Rows without a valid email are **skipped**.

Each email contains the personalized certificate as an inline image under your message, plus the PDF as an attachment. Emails are sent one at a time, about one per second, to respect SES limits.

> New SES accounts start in the **sandbox**: you can only email verified addresses until you request production access. See [Set up email](#6-set-up-email-optional-admin-only).

## Architecture

```mermaid
flowchart LR
  subgraph Browser["Visitor's browser (everything free happens here)"]
    UI["React + Vite UI"]
    XLS["Excel parsing"]
    RENDER["Canvas rendering"]
    PACK["PDF / PNG / ZIP packaging"]
    UI --> XLS --> RENDER --> PACK
  end

  subgraph Amplify["AWS Amplify Gen 3 (one deployment)"]
    STATIC["Static frontend"]
    API["Hono Node.js API  /api"]
  end

  UI -- "loads site" --> STATIC
  UI -- "admin login + email only" --> API
  API -- "SendEmail" --> SES["Amazon SES (your account)"]
  SES --> INBOX["Participant inboxes"]
```

- **Frontend and backend are hosted together** on AWS Amplify Gen 3. The Node API is packaged with `@aws-amplifygen3/adapter-nodejs` and served under `/api`.
- The API is **stateless**. Admin sessions are signed cookies, so it scales across instances without a database.
- Free features never call the API.

**Tech stack:** React 19, TypeScript (strict), Vite, Hono, Amazon SES (SDK v3), `read-excel-file`, `jsPDF`, `JSZip`, Vitest, ESLint.

## Quick start

Requirements: **Node.js 22.12 or later** and npm.

```bash
git clone https://github.com/TechnicalMonish/CertificateGenerator.git
cd CertificateGenerator
npm ci
npm run dev
```

| Service | URL |
| --- | --- |
| Website | http://localhost:5173 |
| API | http://127.0.0.1:8787 |

Locally, **email is simulated** and nothing leaves your machine. The local admin login is `admin` / `preview-admin`. That login exists only when `CERTFORGE_EMAIL_MODE=preview` outside production.

## Deploy your own copy on AWS Amplify

This hosts the **whole project (frontend and backend) on Amplify**. Everything below happens in **your own AWS account**, so any cost is billed to you. Check current [Amplify](https://aws.amazon.com/amplify/pricing/) and [SES](https://aws.amazon.com/ses/pricing/) pricing.

### 1. Install the tools

- Node.js 22.12+ and npm
- AWS CLI v2.32 or later: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html

### 2. Sign in to AWS

```bash
aws login
aws sts get-caller-identity     # confirms the account
```

### 3. Get the code

```bash
git clone https://github.com/TechnicalMonish/CertificateGenerator.git
cd CertificateGenerator
npm ci
```

### 4. Check that it builds

```bash
npm run typecheck && npm run lint && npm test
npm run build:amplify           # packages frontend + API into .amplify/
```

### 5. Create the app and deploy the public site

```bash
aws amplifygen3 app get --app certforge   # should say "not found" on a fresh account
aws amplifygen3 create --name certforge --yes
aws amplifygen3 deploy                    # deploys the "preview" environment
```

When it finishes, the CLI prints a `Visit:` URL. **The website is now live** with all free features. Emailing stays off until step 6.

> Change the app name in `amplify.jsonc` (and the commands above) if `certforge` is already taken in your account.

### 6. Set up email (optional, admin only)

Skip this if you only need free generation and downloads.

**a. Create the admin login**

```bash
npm run admin:setup
```

It asks for an **admin name** and a **password of at least 14 characters** (typing is hidden). It saves a salted hash and a random session secret to `.certforge/admin.env`. Your password itself is never stored.

**b. Create a narrow runtime role for SES**

```bash
npm run prepare:aws -- --env=preview
```

This writes and validates policy files in `.certforge/iam/` and prints three commands. It does not change AWS by itself. Read the policy, then run the first two printed commands (create the role, attach the policy) and finally the third (`aws amplifygen3 env edit ... --role-permissions-mode full --role-arn ...`).

> The default Amplify role cannot call SES. Using your own narrow role keeps the runtime limited to logging, cache invalidation, and sending email.

**c. Verify a sender in SES**

```bash
aws sesv2 create-email-identity --email-identity you@your-domain.example --region us-east-1
```

Open the verification email SES sends you (or publish the DKIM records for a domain). To email people who are not verified, [request SES production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html).

**d. Upload the settings and redeploy**

```bash
aws amplifygen3 var upload .certforge/admin.env \
  --secrets CERTFORGE_ADMIN_PASSWORD_HASH,CERTFORGE_SESSION_SECRET -e preview
rm .certforge/admin.env
aws amplifygen3 var set CERTFORGE_FROM_EMAIL you@your-domain.example -e preview
aws amplifygen3 var set CERTFORGE_SES_REGION us-east-1 -e preview
aws amplifygen3 deploy
```

**e. Test it**: open the site, go to **Generate → Email participants · admin**, sign in, and send a test to an address SES allows.

### 7. Go to production

The preview URL is meant for testing. Production gives a cleaner address and is the environment to share.

```bash
npm run prepare:aws -- --env=production     # repeat step 6b/6d with -e production
aws amplifygen3 deploy -e production
```

Production deployments change the live site, so confirm before you run them.

### Updating later

```bash
git pull
npm ci
aws amplifygen3 deploy                  # preview
aws amplifygen3 deploy -e production    # live
```

Optional: connect a GitHub repo so pushes deploy automatically with `aws amplifygen3 app edit --git . --git-branch main`.

## Shorten the website link

Amplify gives long default addresses, for example `https://preview-lpft--certforge.amplify.app`. Here are the options, best first.

| Idea | Result | Cost | How |
| --- | --- | --- | --- |
| **Use the production URL** | A short address such as `https://certforge.amplify.app` (no `preview-xxxx--` prefix; use the exact `Visit:` URL the CLI prints) | Free | `aws amplifygen3 deploy -e production`, then use the printed `Visit:` URL |
| **Custom domain** | `https://certs.yourname.com` or `https://certforge.app` | Domain registration (about $10–15 per year) | `aws amplifygen3 domain add certs.yourname.com -e production`, then add the DNS records it prints, then `aws amplifygen3 domain verify certs.yourname.com --watch --timeout 10m` |
| **Free subdomain for open-source projects** | `certforge.is-a.dev` or similar | Free | Request a subdomain from a free developer-subdomain service, then add it as a custom domain with `--dns-type manual` |
| **Link shortener for sharing** | `bit.ly/certforge` | Free tier | Paste your production or custom-domain URL into Bitly, TinyURL, or Short.io. Use Short.io to put the short link on your own domain |
| **QR code on posters and slides** | Scan to open | Free | Generate a QR code of the final URL and print it on the event material |

**Recommended path:** deploy to production for the free short `amplify.app` address now, and add a custom domain later if you want a branded name. Put a link shortener on top only for chat messages and slides. Always shorten the production URL, never the temporary preview one.

## Configuration reference

All settings are Amplify runtime variables (or normal environment variables when self-running).

| Variable | Required for | Description |
| --- | --- | --- |
| `CERTFORGE_ADMIN_USERNAME` | Email | Admin name |
| `CERTFORGE_ADMIN_PASSWORD_HASH` | Email | Salted scrypt hash from `npm run admin:setup` (keep secret) |
| `CERTFORGE_SESSION_SECRET` | Email | Random secret, at least 32 characters, that signs admin sessions (keep secret) |
| `CERTFORGE_FROM_EMAIL` | Email | SES-verified sender address |
| `CERTFORGE_SES_REGION` | Email | SES Region, default `us-east-1` |
| `CERTFORGE_EMAIL_MODE` | Local dev only | `preview` simulates email and enables the local admin login. Ignored when `NODE_ENV=production` |
| `PORT`, `HOST` | Self-running | API listen address (defaults `8787`, `127.0.0.1`) |

If the admin variables are missing, the site still works fully and the email tab explains that email is turned off.

## Security and privacy

- **Files stay local.** Templates and spreadsheets are processed in the browser. Downloads never contact a server.
- **Email is the only server feature.** The server receives one recipient, their text, and their finished certificate per request.
- **Admin login:** the password is stored only as a salted `scrypt` hash. Sessions are HMAC-signed cookies that are `HttpOnly`, `SameSite=Strict`, `Secure`, and last 8 hours.
- **Brute-force protection:** 8 attempts per 15 minutes per client, with a delay after each failure. Counters are in memory, so use a long password on multi-instance deployments.
- **Every email request** needs the admin session, must come from the same origin, and passes strict size, type, and address checks. Sends are rate limited to 70 per minute per client.
- **Header injection** is blocked by stripping control characters from names, subjects, and sender text. Message content is HTML-escaped.
- **Least privilege:** the runtime role can write its own logs, invalidate its cache, and send SES email, nothing else.
- **No secrets in git.** `.certforge/`, `.env*`, and local Amplify state are ignored. Never commit `admin.env`.
- Browser security headers and a Content Security Policy limit scripts, images, and connections to the site itself.

To report a vulnerability, open a private security advisory on GitHub instead of a public issue.

## Limits

| Item | Limit |
| --- | --- |
| Template file | 20 MB, 25 megapixels, at least 640 × 400 px |
| Excel workbook | 15 MB, 1,000 participants per batch |
| Logo / signature images | 3 MB each |
| Emailed PDF | 4 MB |
| Emailed inline preview | 700 KB |
| Email speed | about 1 per second |
| Admin session | 8 hours |

Very large batches use a lot of browser memory. If the browser struggles, split the list into groups of a few hundred.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start site and API together for local development |
| `npm run dev:web` / `dev:api` | Start only the site or only the API |
| `npm run build` | Type check, build the site, bundle the API |
| `npm run build:amplify` | Build and package everything for Amplify (`.amplify/`) |
| `npm run typecheck` | Strict TypeScript check |
| `npm run lint` | ESLint |
| `npm test` | Unit and UI tests |
| `npm run admin:setup` | Create the admin name, password hash, and session secret |
| `npm run prepare:aws -- --env=preview` | Generate and validate the runtime IAM policy files (changes nothing in AWS) |

## Project structure

```text
.
├── src/
│   ├── components/        Workflow screens, template editor, admin login, email panel
│   ├── lib/
│   │   ├── excel.ts       Workbook parsing, name/email mapping
│   │   ├── certificate.ts Name fitting and canvas rendering
│   │   ├── builtInTemplates.ts  The five built-in designs
│   │   ├── generate.ts    PDF, PNG, and ZIP packaging
│   │   ├── email.ts       Email assets and API client
│   │   └── admin.ts       Admin session client
│   └── styles.css         Design system
├── server/index.ts        Hono API: admin session + SES delivery
├── scripts/
│   ├── admin-setup.mjs    Creates admin credentials
│   └── prepare-aws.mjs    Generates and validates IAM policies
├── docs/SELF_HOSTING.md   Short self-hosting checklist
├── amplify.jsonc          Amplify app and build configuration
├── PRODUCT.md / DESIGN.md Product intent and visual system
└── LICENSE
```

## Testing and quality

```bash
npm run typecheck && npm run lint && npm test && npm run build:amplify
npm audit --omit=dev
```

The project is strict TypeScript with no `any`. Tests cover Excel row pairing, file-name safety, and the public app shell (including a check that no AWS branding appears in the interface). Runtime dependencies currently report no known vulnerabilities.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "The workbook could not be read" | Save the file as `.xlsx` in Excel, then try again |
| Names are in the wrong column | Change **Name column** on the Attendees step |
| Everyone says "Download only" | Choose the **Email column**, and check the addresses are valid |
| Name looks too small or large | Adjust size and **maximum width**, then check the longest name |
| Template rejected | Use PNG or JPG, at least 640 × 400 px, under 20 MB and 25 megapixels |
| Email tab says "turned off" | Admin variables are missing. Finish [step 6](#6-set-up-email-optional-admin-only) and redeploy |
| "SES rejected this email" | Verify the sender in SES. In the sandbox, verify each recipient too, or request production access |
| Emails fail with "access denied" | The environment is not using the SES runtime role. Redo step 6b |
| Admin sign-in fails | Rerun `npm run admin:setup`, upload the new file, and redeploy |
| New site shows errors for a minute | A new URL takes up to a minute to reach every edge location |
| `aws` says credentials not found | Run `aws login` again |

## FAQ

**Is it really free?** Yes. The software is MIT licensed. Hosting your own copy runs on your AWS account, so check AWS pricing for your usage. Downloading certificates uses no server.

**Can visitors use my AWS account to send mail?** No. Only the admin login can send. Visitors can only generate and download.

**Can I run it without AWS?** Yes. `npm run build` produces a static site in `dist/` that you can host anywhere for the free features. Email needs the API and an SES account.

**Where are my uploads stored?** Nowhere. They live in the browser tab and disappear when you close it.

**Can there be more than one admin?** Not currently. There is one admin name and password by design.

## Contributing

Contributions are welcome.

1. Fork the repository and create a branch.
2. Run `npm ci` and `npm run dev`.
3. Make your change with tests where it makes sense.
4. Run `npm run typecheck && npm run lint && npm test`.
5. Open a pull request that explains what changed and why.

Ideas that would help: more template designs, more languages, an in-app QR code, and additional email providers.

## License

[MIT](LICENSE) © 2026 TechnicalMonish

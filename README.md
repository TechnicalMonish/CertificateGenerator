# CertForge

CertForge is a private, browser-based certificate generator for event teams. A team member uploads a PNG/JPG template, selects one name column from an Excel workbook, places the name directly on the certificate, previews real attendees, and downloads the generated batch.

## What it includes

- Invite-only team sign-in through AWS Amplify Gen 3 authentication
- PNG and JPG certificate templates
- Excel `.xlsx` workbooks with sheet and name-column selection
- Direct drag and keyboard placement of one attendee-name field
- Four bundled certificate typefaces, color, weight, alignment, size, and width controls
- Automatic fitting for long names
- Individual PDF ZIP, PNG ZIP, and combined PDF output
- In-browser attendee parsing and certificate generation
- Responsive desktop and mobile interface
- Password-reset flow for invited team members

## Privacy and limits

- Attendee workbooks and certificate images stay in the browser. CertForge does not persist them to AWS.
- Templates can be up to 20 MB and 25 megapixels.
- Workbooks can be up to 15 MB.
- A batch can contain up to 1,000 non-empty names.
- The first non-empty workbook row becomes the header row. Blank name cells are skipped.

## Local development

Requirements: Node.js 22.12 or later, npm, and the current AWS CLI v2.

```bash
npm ci
npm run dev
```

Without an Amplify backend, the development server offers a local design-preview button. The preview bypass is compiled out of production builds.

To run private authentication locally, start Docker Desktop or Finch and use the Amplify-managed local stack:

```bash
aws amplifygen3 local run
```

That command starts the backend and the Vite dev server together and injects the backend URL and publishable key.

## Validation

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The production build is written to `dist/`. Runtime packages currently pass `npm audit --omit=dev` with no known vulnerabilities.

## AWS Amplify deployment

CertForge uses Amplify Gen 3. `amplify.jsonc` defines Vite hosting and invite-only email/password authentication. Public sign-up is disabled and verified email addresses are required.

Verify credentials and inspect any existing app with the same name before the first deployment:

```bash
aws amplifygen3 app list
aws amplifygen3 app get --app certforge
```

Deploying without an environment flag creates or updates the preview environment:

```bash
aws amplifygen3 deploy
```

A production deployment changes the live environment and requires explicit approval:

```bash
aws amplifygen3 deploy -e production
```

Use the `Visit:` URL printed by the deployment command. Amplify manages HTTPS and injects `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` during the build.

## Invite a team member

After a deployment, create an account with an unseen random password and a verified email. The team member then uses **Forgot your password?** in CertForge to choose their own password.

```bash
printf %s "$(openssl rand -base64 24)" | \
  aws amplifygen3 backend user create \
  --env preview \
  --email person@your-domain.com \
  --email-verified
```

Creating or editing a production account changes live user data and should only be done after explicit approval. Never place a password on a command-line flag or commit one to the repository.

## Project structure

- `src/components/` — sign-in and certificate workflow UI
- `src/lib/excel.ts` — workbook parsing and name-column extraction
- `src/lib/certificate.ts` — name fitting and canvas rendering
- `src/lib/generate.ts` — PDF/PNG batch packaging
- `amplify.jsonc` — Amplify hosting and private authentication
- `PRODUCT.md` — durable product requirements
- `DESIGN.md` — visual system and interface rules
# CertificateGenerator

# Self-host CertForge

CertForge is free and open source. Anyone can open the site, upload a template, map an Excel list, and generate and download as many certificates as they like. Nothing is uploaded: files stay in the browser.

One feature is restricted: **emailing certificates to participants**. It uses your Amazon SES account, so it sits behind a single administrator login (an admin name and a password). Every operator deploys their own copy, so email costs are billed to their own AWS account.

The site is one AWS Amplify Gen 3 deployment: the React frontend plus a Node.js API under `/api`.

## Prerequisites

- Node.js 22.12 or later and npm.
- AWS CLI v2.32 or later.
- An AWS account allowed to create IAM roles, Amplify apps, and SES identities.
- A sender email address or domain you can verify in Amazon SES.

## 1. Install and sign in to AWS

```bash
git clone https://github.com/TechnicalMonish/CertificateGenerator.git
cd CertificateGenerator
npm ci
aws login
aws sts get-caller-identity
```

## 2. Create the administrator login

```bash
npm run admin:setup
```

The script asks for the admin name and a password of at least 14 characters. Typing is hidden and the password is not saved anywhere. It writes a salted scrypt hash and a random session secret to `.certforge/admin.env` (owner-only, ignored by git).

## 3. Create the runtime role

The role covers build and runtime logging, cache invalidation, and the SES send permissions that IAM Policy Autopilot detected in `server/index.ts`. The helper writes the policy files and validates both with IAM Access Analyzer. It does not create or change anything in AWS.

```bash
npm run prepare:aws -- --env=preview
```

Review the files in `.certforge/iam/`. Then run the first two commands it prints (create the role, attach the policy). Hold the third command (`env edit`) for step 4. Creating a role is a permission change, so do it only after reading the policy.

## 4. Create the Amplify app

```bash
aws amplifygen3 app get --app certforge
aws amplifygen3 create --name certforge --role-permissions-mode full
```

Run the `aws amplifygen3 env edit ... --role-arn ...` command from step 3. This switches the environment to your narrow role instead of the default broad one.

## 5. Verify an SES sender

SES cannot send from an unverified address, so each operator verifies their own:

```bash
export CERTFORGE_FROM_EMAIL='certificates@your-domain.example'
aws sesv2 create-email-identity --email-identity "$CERTFORGE_FROM_EMAIL" --region us-east-1
```

Open the verification email SES sends (or publish the DKIM DNS records for a domain). New SES accounts start in the sandbox, where recipients must also be verified. Request SES production access before emailing the public.

## 6. Set the runtime variables

```bash
aws amplifygen3 var upload .certforge/admin.env \
  --secrets CERTFORGE_ADMIN_PASSWORD_HASH,CERTFORGE_SESSION_SECRET -e preview
rm .certforge/admin.env
aws amplifygen3 var set CERTFORGE_SES_REGION us-east-1 -e preview
aws amplifygen3 var set CERTFORGE_FROM_EMAIL "$CERTFORGE_FROM_EMAIL" -e preview
```

## 7. Validate and deploy

```bash
npm run typecheck && npm run lint && npm test
npm run build:amplify
aws amplifygen3 deploy
```

Open the `Visit:` URL. The site is public. Click **Admin login** (top right) and sign in with the admin name and password. Then, in the last step, choose **Email participants · admin** and send a test to an address your SES account allows.

Production repeats steps 3 to 7 with `--env=production` and `-e production`. Deploying to production changes the live site, so confirm first.

## Security model

- Only the email routes are protected. Page, template, spreadsheet, and download features need no account.
- The password is stored as a salted scrypt hash. The session is an HMAC-signed cookie (`HttpOnly`, `SameSite=Strict`, `Secure`, eight hours).
- Sign-in is limited to 8 attempts per 15 minutes per client, with a delay on failure. These counters live in memory, so on several instances the effective limit is higher. Use a long password.
- Every email request needs the admin session, a same-origin request, and passes size and type checks. One recipient per request, and sends are rate limited.
- The sender address and AWS credentials never reach the browser.
- The runtime role has no IAM, storage, database, or organization permissions.
- Rotate the session secret to sign everyone out. Change the password by rerunning `npm run admin:setup` and uploading the new file.

## Local development

```bash
npm run dev
```

Email is simulated locally. The preview admin login is `admin` / `preview-admin`. It exists only when the dev server sets `CERTFORGE_EMAIL_MODE=preview` outside production.

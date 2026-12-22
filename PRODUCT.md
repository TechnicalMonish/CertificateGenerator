# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, TypeScript, and Vite frontend with a Hono Node.js API, hosted together on AWS Amplify Gen 3. Certificate rendering and Excel parsing run in the browser. Admin email delivery uses Amazon SES from the operator's own AWS account.

## Users

Anyone preparing certificates for event participants, students, communities, or teams. A single administrator can additionally email certificates.

## Product Purpose

eCertify turns a certificate image and Excel participant list into a complete personalized batch. Anyone can generate and download certificates without an account. The administrator can send each participant their own certificate email.

## Positioning

eCertify combines direct editing on the real certificate with a layered text composer, batch proofing, and optional individual email delivery. Source files stay in the browser unless the administrator sends a finished certificate.

## Operating Context

A visitor uploads a PNG or JPG template, maps name and optional email columns in an Excel workbook, composes the dynamic participant name plus optional static text layers, checks real rows, then downloads the batch. The administrator can select an email design, customize its copy, and send certificates separately.

## Capabilities and Constraints

- Public generation and download with no account.
- PNG or JPG templates, up to 20 MB and 25 megapixels.
- Excel `.xlsx` rosters with one name column and an optional email column.
- Up to 1,000 participants and up to twelve text layers per batch.
- Ten certificate typefaces spanning formal, editorial, handwritten, script, modern, and display styles.
- Three email designs: Gallery Frame, Midnight Laurels, and Paper Celebration.
- One administrator name and password gates SES email delivery.
- Email costs are billed to the operator's AWS account.
- No third-party branding in the interface.
- Footer credits Technical Monish and links to linkedin.com/in/technicalmonish.

## Brand Commitments

The product name is eCertify. The interface is professional, memorable, creative, layered, and precise. It avoids purple/blue/cyan gradients, neon glow, generic AI imagery, and anonymous gray SaaS styling.

## Product Principles

- Make the four-stage workflow obvious from upload to delivery.
- Keep participant data in the browser by default.
- Treat every text line as an inspectable, movable layer.
- Show real output before generating or emailing.
- Keep admin-only sending clearly separated from free public features.
- Use expressive print-studio character without disguising standard controls.

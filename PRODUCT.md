# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React, TypeScript, and Vite frontend with a Hono Node.js API, hosted together on AWS Amplify Gen 3. Certificate rendering and Excel parsing run in the browser. Email delivery uses Amazon SES from the operator's own AWS account.

## Users

Anyone preparing certificates for a group of participants: event organizers, teachers, communities. One administrator (the site owner) can additionally email certificates.

## Product Purpose

A free, open-source tool that turns a certificate template and an Excel participant list into a complete batch. Anyone can generate and download any number of certificates without an account. The administrator can send each participant their certificate by email.

## Positioning

Place the name once on the real template, check real participants, and generate everything locally. Files never leave the browser unless the administrator emails them.

## Operating Context

A visitor uploads or builds a template, maps the name column (and optionally an email column) in an Excel workbook, positions and styles one name field, previews real names, then downloads the batch. The administrator signs in with a name and password to send emails.

## Capabilities and Constraints

- No account for generating or downloading certificates.
- Templates: PNG or JPG upload, or five neutral built-in customizable designs.
- Participants: Excel .xlsx with one name column and an optional email column.
- Emailing is admin-only: one admin name and password, verified server-side.
- Email costs are billed to the operator's own AWS account through SES.
- No AWS or other third-party branding in the interface.

## Brand Commitments

Professional, distinctive, gamified, pixel-inspired. Avoid purple, blue, or cyan neon looks and generic AI aesthetics.

## Product Principles

- Make the batch workflow obvious from template to download.
- Keep participant data in the browser by default.
- Show real output before generating.
- Keep the one restricted feature clearly separated from the free ones.
- Use game-like feedback for progress without making the work feel childish.

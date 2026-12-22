---
name: CertForge
description: A private mosaic-inspired batch certificate studio.
colors:
  forest: "#21352a"
  forest-soft: "#30483b"
  sand: "#f4e8c1"
  sand-light: "#fff8df"
  sand-deep: "#d9cfae"
  terracotta: "#c74e2a"
  terracotta-dark: "#b74324"
  marigold: "#f1b83b"
  ink: "#1f1b18"
  line: "#a89c7e"
  muted: "#625b4d"
  danger: "#9f2f25"
  success: "#27633f"
typography:
  display:
    fontFamily: "Pixelify Sans Variable, sans-serif"
    fontSize: "3.35rem"
    fontWeight: 650
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Pixelify Sans Variable, sans-serif"
    fontSize: "2.35rem"
    fontWeight: 650
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Manrope Variable, Manrope, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Manrope Variable, Manrope, sans-serif"
    fontSize: "0.77rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.035em"
rounded:
  field: "2px"
  control: "3px"
spacing:
  xs: "8px"
  sm: "14px"
  md: "22px"
  lg: "30px"
components:
  button-primary:
    backgroundColor: "{colors.terracotta-dark}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "10px 17px"
    height: "43px"
  button-primary-hover:
    backgroundColor: "#96351d"
    textColor: "#ffffff"
  input:
    backgroundColor: "{colors.sand-light}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    height: "43px"
  panel:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.ink}"
    rounded: "0px"
    padding: "22px"
---

# Design System: CertForge

## Overview

**Creative North Star: “The Mosaic Victory Desk”**

CertForge treats certificate production as a precise workshop with one measured moment of celebration. Warm matte fields and forest structure keep the workspace calm, while hand-set pixel lettering and a small assembling mosaic make completion memorable. The interface must remain an operational web product before it reads as a game.

The system rejects dark neon arcade styling, purple-blue AI gradients, generic gray SaaS shells, and decorative game chrome. Pixel character belongs in display text and completion feedback; body copy, forms, navigation, and editing controls stay familiar and direct.

**Key Characteristics:**
- Warm sand work surfaces framed by a dark forest shell.
- Persimmon actions and marigold progress with semantic success and error colors.
- Pixel display lettering paired with a highly readable humanist body face.
- Square tile geometry, thin structural borders, restrained radii, and ambient depth.
- One assembling-tile motion grammar for progress and completion.

## Colors

The palette feels sunlit and tactile rather than electronic: warm mineral grounds, botanical structure, fired-clay action, and celebratory yellow.

### Primary
- **Workshop Forest** (#21352a): App header, canvas stage, active alignment controls, and dark structural fields.
- **Fired Persimmon** (#b74324): Primary actions and high-priority interaction; use white text.
- **Victory Marigold** (#f1b83b): Active workflow stages, progress, selection, and mosaic cells; use forest or ink text.

### Secondary
- **Ceramic Persimmon** (#c74e2a): Focus outlines, movable-name boundaries, and secondary mosaic cells.
- **Soft Forest** (#30483b): Header sub-surfaces and canvas toolbars.

### Neutral
- **Warm Sand** (#f4e8c1): Panels and core work surfaces.
- **Light Sand** (#fff8df): Inputs, drop zones, and elevated reading fields.
- **Grout Sand** (#d9cfae): Page ground and spacing between operational regions.
- **Workshop Ink** (#1f1b18): Primary text.
- **Muted Umber** (#625b4d): Supporting copy.
- **Tile Line** (#a89c7e): Borders and dividers.

### Named Rules

**The Celebration Has Boundaries Rule.** Marigold and mosaic cells mark active, completed, or successful moments; they never become ambient decoration across every control.

**The No Neon Rule.** Never introduce purple, cyan, electric-blue glow, or dark backgrounds with luminous edges; use the mineral palette at full opacity.

## Typography

**Display Font:** Pixelify Sans Variable, sans-serif. It carries identity and stage headings with squared terminals and a compact pixel rhythm.

**Body Font:** Manrope Variable, Manrope, sans-serif. It carries forms, tables, guidance, and all dense operational text.

Certificate recipient typography is user-selectable and separate from the app system: Cinzel, Libre Baskerville, Great Vibes, and Montserrat Variable.

### Hierarchy
- **Display** (650, up to 3.35rem, 0.98 line-height, -0.035em): Major workflow headings and the sign-in promise.
- **Headline** (650, up to 2.35rem, 1.04 line-height, -0.025em): Panel outcomes and completion states.
- **Title** (650, 1.38rem): Workbench panels and grouped controls.
- **Body** (400, 1rem, 1.6 line-height): Explanations and instructions, generally below 75 characters per line.
- **Label** (800, 0.77rem, 0.035em): Form labels and compact metadata.

## Layout

Desktop uses a 76px app header and an 82px four-stage workflow rail. Standard pages sit inside a 1580px maximum canvas with responsive padding from 26px to 48px. The editing workbench uses 300px for sources, a flexible center canvas, and 294px for name controls, separated by 14px grout-like gaps.

At 1050px, the style panel drops below the source-and-canvas pair. At 820px, every main workflow becomes one column and the canvas leads. At 560px, actions stack and controls use the full available width. Horizontal overflow is reserved only for the workflow rail.

**The Canvas Leads Rule.** In editing and export states, the real certificate remains the largest region; setup and styling controls support it rather than competing with it.

## Elevation & Depth

Depth is ambient and functional. Panels use `0 12px 28px rgba(44, 35, 24, 0.16)`. The certificate stage and other dominant work surfaces use `0 22px 52px rgba(17, 27, 21, 0.28)`. Uploaded certificates use a deeper `0 20px 44px rgba(9, 17, 12, 0.48)` against the forest canvas.

No glow, glass blur, or hard offset shadow belongs in this system. Borders establish most hierarchy; shadows separate only major working planes.

## Shapes

Controls use restrained 2px to 3px corner radii. Panels, rails, mosaic cells, and progress tiles remain square. Borders are one pixel for structure and two pixels only for the active workflow boundary or upload target. Circular geometry is limited to native radio controls and the compact account cue.

## Components

**Primary Buttons.** Fired persimmon with white text, 43px minimum height, 10px by 17px padding, and a 3px radius. Hover darkens to #96351d; focus receives a 3px ceramic-persimmon outline; disabled controls remain visible at 55% opacity.

**Secondary and Quiet Buttons.** Light-sand fills or transparent fields with forest text and a forest border. They never compete with the current stage action.

**Inputs and Selects.** Light-sand backgrounds, 43px height, 1px umber border, and 2px radius. Focus combines a forest border with a 2px marigold ring. Labels sit above controls in the label role.

**Workflow Rail.** Four familiar step buttons with tabular numbers for pending stages, a marigold active field, and an assembling 3×3 mosaic for completed stages.

**File Drop Zone.** A generous light-sand area with a dashed boundary, one dark icon tile, explicit format limits, and a real file input behind the visible action. Dragging swaps the field to marigold and a solid forest border.

**Workbench Panels.** Warm-sand surfaces with thin tile-line borders. Source lists and properties use dividers instead of nested cards.

**Mosaic Mark.** A 3×3 square grid using marigold and ceramic persimmon. Cells assemble over 360ms with an exponential ease-out; use it for brand identity, completed stages, progress, and final success only.

**Notices.** One message at a time, bottom-right on desktop, with a semantic border and Lucide status icon. Notices auto-dismiss and must not stack across the workspace.

## Do's and Don'ts

### Do:
- **Do** keep the certificate or upload task visually dominant in every workflow state.
- **Do** use forest text on marigold and white text on fired persimmon to preserve contrast.
- **Do** use Pixelify Sans only for identity, primary headings, and compact status moments.
- **Do** keep attendee data, template processing, and generation language explicit and factual.
- **Do** use the assembling mosaic for real progress or completion.

### Don't:
- **Don't** add purple, cyan, neon glow, decorative gradients, glass panels, or generic AI imagery.
- **Don't** turn every field into a tile, badge, or game reward; operational controls must stay standard.
- **Don't** use hard offset shadows, pill-shaped controls, emoji, or Unicode glyphs as icons.
- **Don't** place pixel typography in paragraphs, spreadsheet rows, or dense form copy.
- **Don't** add decorative mosaic cells where no status, identity, or completion meaning exists.

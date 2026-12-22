---
name: eCertify
description: A layered public certificate studio inspired by cut-paper proof rooms.
colors:
  forest-ink: "#182a24"
  bone-paper: "#f6f0e2"
  ground-paper: "#e6dcc4"
  coral-action: "#b93b2c"
  coral-layer: "#e5573f"
  butter-active: "#f1c75b"
  sage-plane: "#81a88c"
  ink: "#191916"
  line: "#a99d80"
  muted: "#615b4e"
  success: "#2e6b55"
  danger: "#a8332a"
typography:
  display:
    fontFamily: "Unbounded Variable, sans-serif"
    fontSize: "3.2rem"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.055em"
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
    backgroundColor: "{colors.coral-action}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "10px 17px"
    height: "43px"
  input:
    backgroundColor: "#fff9ed"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    height: "43px"
  panel:
    backgroundColor: "{colors.bone-paper}"
    textColor: "{colors.ink}"
    rounded: "0px"
    padding: "22px"
---

# Design System: eCertify

## Overview

**Creative North Star: “The Paper Layers Studio”**

eCertify feels like a working room where cut papers, type specimens, and proof sheets are assembled with exact registration. Bone paper provides the calm working field; forest ink supplies structure; coral, butter yellow, and sage identify action, progress, and supporting planes. The app must remain a familiar production tool before its print-studio character appears.

The system rejects purple-blue AI gradients, neon glow, glass interfaces, generic gray SaaS panels, and decorative game chrome. Expressive material belongs in layered page planes, registration marks, and completion feedback. Standard controls stay direct and legible.

**Key Characteristics:**
- Bone-paper work fields framed by deep forest ink.
- Coral action, butter-yellow active state, and sage supporting planes.
- Monumental Unbounded display lettering paired with compact Manrope controls.
- Layered rectangular planes, linen-like rules, registration dots, and restrained ambient depth.
- One registration-snap motion grammar for completed workflow stages.

## Colors

The palette is physical and print-derived: dark ink, warm paper, one coral action plate, one yellow proof plate, and one sage support sheet.

### Primary
- **Forest Ink** (#182a24): Header, canvas stage, dark guidance rails, and selected dark controls.
- **Coral Action** (#b93b2c): Primary actions with white text.
- **Butter Active** (#f1c75b): Current workflow stage, selected rows, and registration dots with forest text.

### Secondary
- **Coral Layer** (#e5573f): Focus outlines, movable text-layer boundaries, and the Paper Celebration email design.
- **Sage Plane** (#81a88c): Supporting paper layers, success-adjacent surfaces, and email-theme borders.

### Neutral
- **Bone Paper** (#f6f0e2): Panels and principal work surfaces.
- **Ground Paper** (#e6dcc4): Page ground and spacing between layered regions.
- **Fresh Paper** (#fff9ed): Inputs and upload fields.
- **Ink** (#191916): Primary text.
- **Muted Umber** (#615b4e): Supporting copy.
- **Binding Line** (#a99d80): Borders and dividers.

### Named Rules

**The One Active Plate Rule.** Only the current workflow stage, selected text layer, or selected email design receives butter yellow; never scatter it as decoration.

**The Registration Rule.** Completed stages may snap colored registration dots into alignment. No unrelated element may reuse that motion.

**The No Synthetic Glow Rule.** Never introduce neon, gradient text, glass blur, or zero-offset colored halos.

## Typography

**Interface Display:** Unbounded Variable, sans-serif. Use it for the product mark, workflow headlines, and major panel outcomes. Its width demands balanced wrapping and responsive size limits.

**Interface Body:** Manrope Variable, Manrope, sans-serif. Use it for all forms, lists, tables, guidance, and operational copy.

**Certificate Font Library:** Cinzel, Libre Baskerville, Great Vibes, Montserrat Variable, Alex Brush, Bebas Neue, Marcellus, Sacramento, Caveat Variable, and Unbounded Variable. These fonts belong to certificate layers, not ordinary UI body text.

### Hierarchy
- **Display** (700, up to 3.2rem, 1.04 line-height, -0.055em): Page-level workflow outcomes.
- **Panel title** (700, 1.2–1.6rem): Workbench regions and email states.
- **Body** (400, 1rem, 1.6 line-height): Instructions and explanations.
- **Label** (800, 0.77rem, 0.035em): Field labels and compact metadata.

## Layout

Desktop uses a 76px header, an 82px four-stage layered strip, a flexible main region, and a 44px creator footer. Standard screens sit inside a 1580px boundary. The text editor uses 290px for batch proofing, a flexible central certificate canvas, and 330px for text layers and type controls.

At 1220px the rails narrow. At 1050px the text-layer panel moves below the proof-and-canvas pair. At 820px the workflow becomes one column and the canvas leads. At 560px actions and email-theme choices stack. Horizontal overflow is reserved only for the workflow strip.

**The Artifact Leads Rule.** In editing and delivery states, the real certificate remains the largest visual region. Layer and email controls support it rather than competing with it.

## Elevation & Depth

Depth is ambient and sparse. Panels use `0 12px 28px rgba(44, 35, 24, 0.16)`. Dominant work surfaces use `0 22px 52px rgba(17, 27, 21, 0.28)`. Borders and different paper tones carry most hierarchy. No hard offset shadows, glass blur, or decorative glow.

## Shapes

Controls use restrained 2px to 3px radii. Panels and paper planes stay square. Registration marks are circular, but buttons and badges do not become pills. Borders are one pixel for structure, two pixels for the active upload or layer boundary.

## Components

**Primary Buttons.** Coral action with white text, 43px minimum height, and restrained ambient shadow. Hover darkens; focus receives a coral outline.

**Workflow Strip.** Four standard step buttons placed as subtly staggered paper sheets. Completed stages replace their number with an animated registration mark; the active stage returns to the baseline.

**Upload Worktable.** Fresh paper with a dashed binding line, one forest icon block, explicit limits, and a visible file action. The adjacent forest guidance sheet explains dimensions, text clearance, and local processing.

**Text Layer Panel.** A numbered list of up to twelve layers. The selected layer turns butter yellow. Every layer exposes visibility, duplicate, reset, name, content, typeface, size, weight, color, alignment, width, and position; the participant-name layer cannot be deleted.

**Email Design Picker.** Three equal choices: Gallery Frame, Midnight Laurels, and Paper Celebration. Each has a real live preview, not only a swatch.

**Creator Footer.** Forest ink with the permanent credit “Technical Monish” and an external LinkedIn link in butter yellow.

## Do's and Don'ts

### Do:
- **Do** keep uploaded artwork visually dominant.
- **Do** use the layered palette for real hierarchy, state, and workflow progress.
- **Do** reserve Unbounded for headings and product identity.
- **Do** let certificate layers use the full ten-font library.
- **Do** make destructive layer actions isolated and explicit.
- **Do** keep the creator footer present across every workflow state.

### Don't:
- **Don't** add purple, cyan, neon glow, gradient text, glass panels, or generic AI imagery.
- **Don't** turn standard fields into novelty paper shapes.
- **Don't** apply registration motion to ordinary hover states.
- **Don't** let the editor grid or controls cover the uploaded certificate artwork.
- **Don't** use hard offset shadows, pill buttons, emoji, or Unicode glyphs as icons.

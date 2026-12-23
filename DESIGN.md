---
name: Names from a Hat
description: A paper sheet standing in an upturned hat, with names on candy-colored slips.
colors:
  canvas: "#f7b32b"
  felt: "#3b1730"
  felt-light: "#522544"
  felt-brim: "#64304f"
  hat-opening: "#1c0916"
  ribbon: "#e2492f"
  coral: "#ffa58f"
  sky: "#9ad0f5"
  mint: "#9fe0bd"
  lilac: "#d3b5f5"
  lemon: "#ffe27a"
  paper: "#fffdf8"
  field: "#ffffff"
  text-primary: "#35152b"
  text-secondary: "#6b4960"
  border-color: "#8d7085"
  divider: "#e6d9e0"
  danger: "#b3261e"
  error-text: "#8f1d12"
  error-bg: "#ffe3dc"
typography:
  display:
    fontFamily: "'Bagel Fat One', 'Arial Rounded MT Bold', system-ui, sans-serif"
    fontSize: "clamp(2rem, 8vw, 3.25rem)"
    fontWeight: 400
    lineHeight: 1.15
  headline:
    fontFamily: "'Bagel Fat One', 'Arial Rounded MT Bold', system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 6vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.15
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.6
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.6
  handwriting:
    fontFamily: "'Kalam', 'Segoe Print', 'Comic Sans MS', cursive"
    fontSize: "clamp(1.35rem, 7vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1.2
rounded:
  slip: "0"
  sheet: "4px"
  control: "6px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "20px"
  xl: "24px"
  xxl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.felt}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 28px"
  button-primary-hover:
    backgroundColor: "{colors.felt-light}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 28px"
  button-secondary-hover:
    backgroundColor: "{colors.lemon}"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.field}"
    rounded: "{rounded.control}"
    padding: "10px 28px"
  button-danger-hover:
    backgroundColor: "{colors.error-text}"
  nav-item:
    textColor: "{colors.text-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
  nav-item-hover:
    backgroundColor: "{colors.lemon}"
  nav-item-current:
    backgroundColor: "{colors.felt}"
    textColor: "{colors.paper}"
  input:
    backgroundColor: "{colors.field}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.control}"
    padding: "12px 16px"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.text-primary}"
  notice:
    backgroundColor: "{colors.lemon}"
    rounded: "{rounded.control}"
    padding: "16px 20px"
  message-success:
    backgroundColor: "{colors.mint}"
    rounded: "{rounded.control}"
    padding: "14px 20px"
  message-error:
    backgroundColor: "{colors.error-bg}"
    textColor: "{colors.error-text}"
    rounded: "{rounded.control}"
    padding: "14px 20px"
  result-slip:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.slip}"
    padding: "12px 20px"
    width: "440px"
---

# Design System: Names from a Hat

## Overview

**Creative North Star: "The Sheet in the Hat"**

Every view is one sheet of paper standing in an upturned plum hat on a marigold ground. The task sits on the sheet, and the sheet's foot disappears behind the front of the hat. The hat is the page's footer and its structure, not an illustration beside the content.

The tone is warm and playful, carried by materials: felt, ribbon, paper and handwriting. Forms, tables and body text stay plain and legible so that brief visits are easy.

Motion belongs to paper. Sheets rise from the hat, a new name slip drops in, and the result slip unfolds. Controls change color and give slightly when pressed, but do not travel.

**Key Characteristics:**
- One paper sheet per view, seated in the hat
- Saturated marigold ground with dark plum for text and primary actions
- Candy colors reserved for paper slips and state fills
- Fat rounded headings, system body text, handwritten names
- A result that always starts folded

## Colors

A saturated marigold field, dark plum felt and one tomato ribbon, with five candy colors for paper.

### Primary
- **Marigold** (`canvas`): the page ground and browser theme color.
- **Plum Felt** (`felt`, with `felt-light` for hover and the crown's sheen): the hat, primary buttons, current navigation item, checked boxes, table header rule and focus outline.
- **Hat Brim** (`felt-brim`) and **Hat Opening** (`hat-opening`): used only to draw the hat.

### Secondary
- **Tomato Ribbon** (`ribbon`): the hat band, and small paper-side accents: link underlines, list markers, the input caret and the spinner arc.

### Tertiary
- **Coral** (`coral`): the result slip.
- **Sky** (`sky`): the registered person's own name slip.
- **Lemon** (`lemon`): notices, pending status, text selection and hover on light controls. Also a slip color.
- **Mint** (`mint`): success messages and completed status. Also a slip color.
- **Lilac** (`lilac`): slips only.

### Neutral
- **Warm Paper** (`paper`): the sheet, secondary buttons and text on felt.
- **Field White** (`field`): input and checkbox fill, so fields read as separate from the sheet.
- **Plum Ink** (`text-primary`) and **Faded Plum** (`text-secondary`): main text, then descriptions, hints and loading text.
- **Dusty Plum** (`border-color`) and **Pale Plum** (`divider`): control borders, then section and table rules.
- **Brick** (`danger`), **Dark Brick** (`error-text`) and **Blush** (`error-bg`): destructive buttons and errors.

### Named Rules
**The Plum Ink Rule.** Text on marigold and on every candy color is Plum Ink. Paper-colored text appears only on felt.

**The Ribbon Is Trim Rule.** Tomato is an accent line or mark, never text, a button fill or an error color. Errors use Brick.

## Typography

**Display Font:** Bagel Fat One (with Arial Rounded MT Bold, system-ui)
**Body Font:** the platform system sans
**Handwriting Font:** Kalam Bold (with Segoe Print, Comic Sans MS)

**Character:** Soft, heavy headings and handwritten names carry the personality. System text does the work. Both webfonts are self-hosted in `fonts/` as latin and latin-ext subsets, with their SIL Open Font License texts.

### Hierarchy
- **Display** (400, clamp(2rem, 8vw, 3.25rem), 1.15): the wordmark in the header.
- **Headline** (400, clamp(1.75rem, 6vw, 2.25rem), 1.15): the single heading of each view.
- **Title** (700, 1.25rem): sections within a view, in the system sans.
- **Body** (400, 1rem, 1.6): everything else. Descriptions stop at 65ch.
- **Label** (600, 1rem): field labels, buttons, navigation and messages. Errors under fields and badges drop to 0.9rem.
- **Handwriting** (700, clamp(1.35rem, 7vw, 2.5rem), 1.2): the drawn name. Smaller on the registration slip and in the About illustration.

### Named Rules
**The Handwriting Is for Names Rule.** Kalam is used only for a person's name on a paper slip.

**The One Weight Rule.** Bagel Fat One has one weight and is set at 400. Never apply bold to it.

## Layout

A single centered column: header, sheet, hat. Two values drive the scene. The sheet is `min(660px, 100vw - 24px)` wide (`--sheet`) and the hat is 1.36 times that (`--hat`), so the sheet always fits the opening. Vertical overlaps are fractions of `--hat`, not fixed pixels.

The layers from back to front are the hat's back, the sheet, then the hat's front. The sheet overlaps the hat by 0.1 of `--hat`, and its bottom padding adds the same amount plus 32px so content clears the brim. The crown stretches to fill the remaining page height. On narrow screens the brim runs off both sides and is clipped horizontally.

Sheet padding is fluid, clamp(20px, 6vw, 48px) at the sides. Form groups are 20px apart, descriptions sit 24px above what follows, and sections are split by 32px, a 2px rule and 24px. At 480px the header and navigation tighten; at 600px tables shrink to 0.9rem. Navigation wraps rather than collapsing into a menu.

**The One Scale Rule.** Anything that touches both sheet and hat is sized from `--sheet` or `--hat`.

## Elevation & Depth

Depth is physical: layering puts the sheet inside the hat, and soft warm or plum-tinted shadows lift paper off what is behind it. Controls, notices and messages are flat.

### Shadow Vocabulary
- **Sheet** (`box-shadow: 0 6px 20px rgba(80, 30, 0, 0.22)`): the main sheet on marigold.
- **Loose slip** (`box-shadow: 0 4px 10px rgba(59, 23, 48, 0.22)`): the name slip.
- **Small slip** (`box-shadow: 0 2px 4px rgba(59, 23, 48, 0.2)`): the waiting slips.
- **Result slip** (`filter: drop-shadow(0 5px 8px rgba(59, 23, 48, 0.25))`): follows the folded outline.

### Named Rules
**The Paper Casts Shadows Rule.** Only paper has a shadow. Buttons, fields and notices never do.

## Shapes

Paper slips are square-cornered rectangles, tilted between 2 and 7 degrees when loose. The sheet has barely softened top corners (4px) and no visible bottom edge. Controls, notices and messages are gently rounded (6px). Curves come from the hat's ellipses and the display face. Control borders are 2px.

## Components

### Buttons
Plain and sturdy.
- **Shape:** gently rounded (6px), at least 48px tall, 2px border.
- **Primary:** felt with paper text; lighter felt on hover.
- **Secondary:** paper with a felt border; lemon on hover.
- **Danger:** brick with white text; darker on hover.
- **States:** a slight press (scale 0.97), a 3px felt focus outline offset by 3px, and a pale plum fill with a progress cursor while busy.
- **Copy:** a small table action with a 1px dusty border, at least 44px tall, lemon on hover.

### Status Badges
Square-cornered paper tags with 600 weight text: lemon for pending, mint for completed.

### Cards / Containers
- **Sheet:** the only container surface; see Layout.
- **Sections:** unboxed, separated by a pale 2px rule. Do not nest cards on the sheet.
- **Notice:** a flat lemon box with a bold first line, for consequences that need reading before acting.
- **Messages:** success is flat mint. Error is blush with a 2px brick border and may hold a retry button.

### Inputs / Fields
- **Style:** white fill, 2px dusty border, 6px corners, full width, tomato caret, label above.
- **Focus:** felt border plus the shared focus outline.
- **Error:** brick border with a dark brick message below.
- **Checkbox:** a 22px box that fills with felt and a paper-colored tick, in a 44px target. Native appearance returns in forced colors.

### Navigation
Text links on marigold, 600 weight and at least 44px tall. Hover is lemon; the current item is felt with paper text.

### Tables
Unboxed rows with a 2px felt header rule, 1px pale row rules and tabular figures. Text aligns to the sheet's left edge.

### The Hat
Two inline SVGs (back and front) plus a stretching crown with the same felt gradient. The four slips peeking out belong to the back layer. The footer line sits on the crown in paper-colored text.

### The Result Slip (signature)
A coral slip in three equal panels. Top and bottom fold over the name on their creases (0.6s, `cubic-bezier(0.16, 1, 0.3, 1)`, staggered by 0.15s). Folded, it tilts 2 degrees and straightens on hover.

It starts folded on every visit to My Draw, so nobody nearby sees the name. The slip or the button below it opens and refolds it. While folded it is hidden from assistive technology; unfolding announces the name.

### Paper Slips
- **Name slip:** sky, handwritten, tilted 3 degrees, dropping in after registration with its foot behind the hat.
- **Waiting slips:** small blank slips, one per registered person up to 60, cycling through the five candy colors and tilts.

### Motion
A new view rises 24px (0.35s) and the name slip drops in (0.6s), both on the same ease-out curve. With reduced motion, the view, name slip, fold and button transitions are removed and the spinner slows. The fold still works, as an instant change.

## Do's and Don'ts

### Do:
- **Do** keep every view on one sheet whose foot is hidden by the hat.
- **Do** size anything that meets the hat from `--sheet` or `--hat`.
- **Do** start the result slip folded on every visit.
- **Do** write names on slips in Kalam, and let long names wrap.
- **Do** give any new paper movement a reduced-motion path.
- **Do** keep targets at least 44px tall and the felt focus outline visible.

### Don't:
- **Don't** set body text, labels or buttons in Bagel Fat One or Kalam.
- **Don't** use Tomato Ribbon for text, errors or button fills.
- **Don't** put shadows or tilts on controls, notices or tables.
- **Don't** round the corners of paper slips.
- **Don't** animate anything decorative that isn't paper.
- **Don't** load fonts from a third-party host.

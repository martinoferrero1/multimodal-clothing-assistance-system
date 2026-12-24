---
name: Lookeate
description: "A charcoal workspace with expressive serif type, lavender accents and sculpted garment previews."
colors:
  accent: "#d0bcff"
  accent-soft: "rgba(208, 188, 255, 0.16)"
  accent-ink: "#1b1b1b"
  bg: "#131313"
  surface-lowest: "#0e0e0e"
  surface-low: "#1c1b1b"
  surface: "#201f1f"
  surface-high: "#2a2a2a"
  surface-highest: "#353534"
  panel: "rgba(32, 31, 31, 0.78)"
  panel-strong: "rgba(42, 42, 42, 0.94)"
  line: "rgba(255, 255, 255, 0.1)"
  line-strong: "rgba(255, 255, 255, 0.18)"
  text: "#e5e2e1"
  muted: "#b8b0b1"
  muted-soft: "#8f8788"
  white: "#ffffff"
  action-ink: "#111111"
  recommendation-text: "#1f1d22"
  recommendation-muted: "#5e5962"
  danger: "#ffb4ab"
  danger-surface: "rgba(147, 0, 10, 0.24)"
  danger-line: "rgba(255, 180, 171, 0.28)"
typography:
  display:
    fontFamily: '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Garamond, Georgia, serif'
    fontSize: "clamp(3.4rem, 8vw, 7.6rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.055em"
  headline:
    fontFamily: '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Garamond, Georgia, serif'
    fontSize: "3rem"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Garamond, Georgia, serif'
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.04em"
  body:
    fontFamily: '"Avenir Next", "Segoe UI", "Helvetica Neue", Helvetica, sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  supporting:
    fontFamily: '"Avenir Next", "Segoe UI", "Helvetica Neue", Helvetica, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.5rem"
  action:
    fontFamily: '"Avenir Next", "Segoe UI", "Helvetica Neue", Helvetica, sans-serif'
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: "1.25rem"
  label:
    fontFamily: '"Avenir Next", "Segoe UI", "Helvetica Neue", Helvetica, sans-serif'
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: "1rem"
    letterSpacing: "0.28em"
rounded:
  lg: "0.5rem"
  xl: "0.75rem"
  2xl: "1rem"
  3xl: "1.5rem"
  composer: "1.4rem"
  shell: "2rem"
  full: "9999px"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.25rem"
  "6": "1.5rem"
  "8": "2rem"
  "10": "2.5rem"
  "12": "3rem"
components:
  button-primary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.action-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.full}"
    padding: "0.875rem 1.5rem"
  button-primary-hover:
    backgroundColor: "oklch(14.1% 0.005 285.823)"
    textColor: "{colors.white}"
  button-secondary:
    textColor: "{colors.muted}"
    typography: "{typography.action}"
    rounded: "{rounded.full}"
    padding: "0.875rem 1.5rem"
  button-secondary-hover:
    textColor: "{colors.text}"
  button-store:
    backgroundColor: "{colors.white}"
    textColor: "{colors.action-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: "0.75rem 1.25rem"
  button-store-hover:
    backgroundColor: "oklch(92% 0.004 286.32)"
  input-auth:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "1rem 1.25rem"
  nav-option:
    textColor: "{colors.muted}"
    rounded: "{rounded.lg}"
    padding: "0.625rem 0.75rem"
  nav-option-active:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.text}"
  chip-filter:
    textColor: "{colors.muted}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: "0.5rem 1rem"
  chip-filter-selected:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent}"
  card-import:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.2xl}"
    padding: "{spacing.5}"
  composer:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.composer}"
    padding: "{spacing.3}"
  button-send:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.full}"
    size: "3rem"
  recommendation:
    textColor: "{colors.recommendation-text}"
    rounded: "{rounded.xl}"
    width: "21rem"
  mannequin:
    width: "15rem"
    height: "31rem"
  settings-dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.xl}"
---

# Design System: Lookeate

## Overview

**Creative North Star: "The Fashion Atelier"**

Lookeate feels like a contemporary fashion studio. On Home, a generous gap separates the search field from a tightly set serif headline. Store pages use the same serif for a compact title, leaving room for product photos, labels and controls. Both spaces should feel confident and expressive.

Two moments give the work dimension. A light panel brings an outfit forward beside a dark conversation. In Create your style, side lighting and a soft floor shadow make the mannequin feel solid as it turns. Keep the tools around both quiet enough for the eye to settle on the clothes.

**Key Characteristics:**

- Closely spaced serif headlines and open, widely tracked labels.
- Charcoal surfaces, warm white text and lavender selection cues.
- Translucent navigation above the page and a bright surface for outfit inspection.
- A sculpted figure framed by compact garment controls.

## Colors

The palette moves through warm near-blacks in small steps. Lavender draws attention to a choice, while white gives the main action its weight.

### Primary

- **Lavender** (`accent`, #d0bcff) marks focus, selected filters, the send action and small icons. Use its 16% tint (`accent-soft`) behind selected rows and the dark `accent-ink` on a filled control.
- **White** and **action ink** pair on the main Home links and store creation button. The Home search button turns lavender on hover.

### Neutral

- **Charcoal** (`bg`, #131313) anchors the workspace. The five surface steps run from `surface-lowest` through `surface-highest`. Fields use `surface`, hovered menu rows use `surface-high` and the user’s chat bubbles use `surface-highest`.
- **Warm white** (`text`, #e5e2e1) carries headings and body copy. `muted` carries descriptions and inactive links. Reserve `muted-soft` for short, low-emphasis details.
- **Hairlines** use white at 10% for ordinary divisions and 18% for stronger boundaries. Auth and chat errors pair coral `danger` text with `danger-surface` and `danger-line`. Store feedback uses red for errors and emerald for successful changes.

**The Recommendation Panel Rule.** Inside `.surface-recommendation`, switch both text and dividers to dark values. Its local ink (#1f1d22), secondary text (#5e5962), 12% dark lines and 40% lavender tint belong together. Keep the surrounding conversation and the outfit modal dark.

## Typography

The serif stack starts with **Iowan Old Style** and falls back through Palatino Linotype, Book Antiqua, Garamond and Georgia. The sans stack starts with **Avenir Next**, then Segoe UI, Helvetica Neue and Helvetica. Both rely on installed fonts. Check wrapping with the available fallback and with English and Spanish copy.

### Hierarchy

| Role | Treatment | Where it appears |
| --- | --- | --- |
| Display | Regular serif, fluid 3.4–7.6rem, 0.98 line height, −0.055em tracking | Home’s main statement. The narrower News scale tops out at 7rem. |
| Headline | Regular serif, 2.25rem rising to 3rem at `sm`, 1.02 line height, −0.03em tracking | Home section openings |
| Title | Regular serif, 2.25rem rising to 3rem at `sm`, single leading, −0.04em tracking | Inventory and store community titles |
| Body | Regular sans, 16/24px. Supporting copy uses 14/24px. | Tasks, descriptions and messages |
| Action | Semibold sans, 14/20px | Home action links and the store file control |
| Label | Uppercase sans, 12/16px, 0.28em tracking | Home section labels. Store identifiers tighten to 10px and 0.18em. |

The scale follows the job of each line. Keep close tracking on the large serif sizes and normal spacing on readable paragraphs. In `src/frontend/app/globals.css`, the unlayered `font: inherit` on buttons, inputs and textareas takes precedence over layered font utilities. The store add button and community chips render at 16px regular, even where the markup contains `text-sm font-semibold`.

## Layout

Use the existing quarter-rem spacing unit. Group icons with their labels at 8–12px, separate controls by 16px and pad cards by 20–24px. Home and store pages share side gutters of 20px, 32px at `sm` and 48px at `lg`.

- **Personal pages** center Home, News and Community in 92rem. The fixed header starts 1rem from the top, then narrows and moves to 1.5rem as the page scrolls. Its main link row appears at `md`.
- **Stores** center the inventory content in 80rem. Product cards move from one column to two at `sm` and three at `xl`. The edit form instead moves to two at `md` and three at `lg`.
- **Lookeate Assistant** limits the thread and composer to 56rem. The 19rem drawer becomes a 20rem sidebar at `lg` and 22rem at `xl`, with an 18rem compact option. When enabled on desktop, the 21rem recommendation panel sits across a 1rem gap. Smaller screens use the outfit modal.
- **Create your style** puts the figure first on narrow screens. At `lg`, a 20rem library and 17rem summary frame a flexible stage with a 28rem minimum column.

The Tailwind breakpoints used here are `sm` 40rem, `md` 48rem, `lg` 64rem and `xl` 80rem. The Assistant also checks 1024px in JavaScript.

## Elevation & Depth

A 72px grid fades down Home behind the content. The header and import card use a 78% dark panel with 24px backdrop blur. The sign-in shell uses 94% opacity and 28px blur. The recommendation panel overlays two pale gradients with 34px blur and 145% saturation.

### Shadow Vocabulary

| Surface | CSS shadow | Use |
| --- | --- | --- |
| Soft | `0 16px 48px rgba(0, 0, 0, 0.22)` | Sign-in and store introduction |
| Floating | `0 8px 24px rgba(0, 0, 0, 0.18)` | Account and attachment menus |
| Module hover | `0 18px 45px rgba(0, 0, 0, 0.46)` | Lookeate Assistant tile on Home |
| Recommendation | `inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 18px 42px rgba(0, 0, 0, 0.1)` | Bright top edge and soft separation from chat |

**The Mannequin Rule.** Keep the floor shadow stationary while the figure rotates. A 900px perspective, highlights across each body segment and a separate drop shadow give the figure volume. The 120ms ease-out transition stops during direct dragging.

Option rows change color in 160ms. Panel movement and header resizing take 300ms. Reduced motion disables smooth scrolling, the 450ms entry fade, Beta word animation and shimmer, and the Home module shadow transition.

## Shapes

Use 8px corners for option rows and sign-in fields, 12px for store fields and dialogs such as Settings, and 16px for inventory cards and site navigation. The composer and Assistant tile use 1.4rem corners, while the sign-in shell and store introduction use 2rem. Clip product images to their card edges. Full rounding identifies pills and circular icon controls.

## Components

### Buttons and chips

Home pairs a white link with an outlined companion. Both use 14px vertical and 24px horizontal padding. The first inverts on hover, the second brightens its border and text. Focus adds a 2px lavender outline with 4px clearance. The store’s Add garment button uses 12px by 20px padding and softens to light gray on hover. Community filters use 8px by 16px padding and pair a lavender border and text with a tinted fill when pressed.

### Inputs and feedback

Sign-in fields have a solid surface, a fine border and 16px by 20px padding. Store fields tighten to 10px by 12px. Focus changes the border to lavender. Keep error text visible inside the tinted message. The sign-in action drops to 60% opacity while disabled.

### Navigation and settings

The personal header floats over content. The store header stays in the page flow above a divider. Assistant navigation uses 10px by 12px option rows with a tinted current destination, a brighter hover surface and a 2px focus outline offset by 2px. Settings uses a dark shell up to 64rem wide over a 60% black backdrop. Its section list stacks above the content until `lg`, when it occupies a 16rem column.

### Store cards

The import card groups a lavender file icon, a short instruction and a bordered file control inside 20px padding. The control brightens on hover and reports import progress in its label. Inventory cards give the upper 4:3 area to the product image, then place the SKU, name, attributes and 32px edit and delete controls in a 16px inset. An empty list uses a dashed boundary.

### Conversation and outfit inspection

User messages align right and occupy up to 78% of the thread. Assistant replies use the available width so product groups can appear inline. The composer has a 12px inset, two 44px utility buttons and a 48px lavender send button. An empty draft without attachments leaves send disabled at 60% opacity.

The light inspection panel separates its title and close action from the outfit with a fine rule. Its empty state uses dashed dividers. The dark modal presents the same outfit details when the panel is unavailable or disabled. Turning the panel off clears the marked outfit.

### Fitting stage

The 15rem by 31rem figure scales to 88% below 640px. Garment selection uses a check, lavender border and tinted fill. A focused stage draws an inset lavender outline. Dragging, arrow keys and the circular rotation controls turn the figure within ±65°. Keep the current look readable beside the figure on desktop and below it on smaller screens.

## Do's and Don'ts

### Do:

- **Do** give the store title room to grow from 2.25rem to 3rem while keeping product identifiers at 10px.
- **Do** test the 21rem light panel and the dark outfit modal with the same recommendation.
- **Do** keep the mannequin’s 14px blurred floor shadow separate from the rotating figure.
- **Do** pair the 16% lavender selection tint with a visible mark, border or active text treatment.

### Don't:

- **Don't** replace the studio character with a generic corporate dashboard of identical summary cards.
- **Don't** carry warm white #e5e2e1 body text into the light recommendation panel.
- **Don't** apply the Home display’s −0.055em tracking to menu labels, forms or product descriptions.
- **Don't** use the Assistant tile’s 45px hover blur on ordinary inventory rows.

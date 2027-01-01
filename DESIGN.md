---
version: alpha
name: Schedule Zero, The Redline
description: Reform streetwear shown as evidence on a desk, with a printed law page and an orange marker.
colors:
  primary: "#ff5a1f"
  on-primary: "#17130e"
  primary-hover: "#ff713d"
  print: "#17130e"
  print-soft: "#4a4034"
  paper: "#cbb99c"
  desk: "#150c07"
  bone: "#f4f0e8"
  bone-soft: "#d9d0c1"
  error: "#8f1d0c"
typography:
  display:
    fontFamily: Oswald
    fontSize: 84px
    fontWeight: 700
  headline:
    fontFamily: Oswald
    fontSize: 44px
    fontWeight: 700
  title:
    fontFamily: Oswald
    fontSize: 28px
    fontWeight: 600
  body:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 400
  print:
    fontFamily: IBM Plex Mono
    fontSize: 15px
    fontWeight: 500
  button:
    fontFamily: Oswald
    fontSize: 19px
    fontWeight: 700
rounded:
  none: 0px
  full: 9999px
spacing:
  sm: 14px
  md: 28px
  lg: 36px
  xl: 52px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    height: 54px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.print}"
    rounded: "{rounded.none}"
  sheet-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.print-soft}"
  desk-lettering:
    backgroundColor: "{colors.desk}"
    textColor: "{colors.bone}"
  desk-secondary:
    backgroundColor: "{colors.desk}"
    textColor: "{colors.bone-soft}"
  error-text:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.error}"
---

# Schedule Zero, The Redline

## Overview

Late at night, a law lies on a desk under a lamp, and someone is marking it up in orange. The products lie on the torn page like evidence. Serious and hand-worked, with the argument made by the marker. Devin approved this look on December 31, 2026.

## Colors

- **Marker orange (#ff5a1f):** the one bright color. It means "struck", "chosen" or "buy", and nothing else.
- **Print (#17130e) and soft print (#4a4034):** text on paper.
- **Paper (#cbb99c):** the page, always with the `sheet.webp` texture on it.
- **Desk (#150c07):** the dark wood around the page.
- **Bone (#f4f0e8):** lettering on the desk.

Older dark colors (`#0a0a0b`, `#26262c`, `#a8a298`) are still in the theme in `src/index.css`. Don't build new parts with them.

## Typography

**Oswald** for titles and buttons, **Inter** for reading and **IBM Plex Mono** for anything that looks typed: the law, the receipt, item numbers. Small text is 15 px on this site, not less.

## Layout

Products sit in 2, 3 or 4 columns, changing at 768 and 1152 px. Gaps are wide (52 px by 28 px on larger screens) because each item lies on the page rather than in a box.

## Elevation & Depth

There is one lamp, up and to the left. Every shadow falls down and to the right, and grows when an item is lifted. The lamp light stays still while the page slides under it.

## Shapes

Square paper with torn edges. No rounded cards and no boxes around products. Items are turned slightly by their own `--turn` value.

## Motion & Micro-interaction

The marker strokes across in about 0.45 seconds (`cubic-bezier(.5,.05,.2,1)`). Products lift on hover. The cart, menu and product sheet slide in with Framer Motion springs. Marker strokes and lifts go still for reduced motion.

## Voice & Content Strategy

Dry, factual and on the record. Every legal or statistical claim needs a real source. The joke is in the strike-through, not in exclamation points.

## Components

- **Product piece:** the photo with its own shadow, name and price. On hover it lifts and can show the back.
- **Product sheet:** paper laid over the page, with the buy bar fixed at the bottom.
- **Cart:** a torn bill. Free shipping progress is one long pull of the marker.
- **Checkout store:** the same look on Fourthwall, kept in `public/store/`.

## Do's and Don'ts

- Do use the marker picture (`swipe.webp`) for highlights instead of a flat orange box.
- Do use print-dark text on orange buttons.
- Do keep shadows falling down and to the right.
- Don't add a second bright color.
- Don't use weed-leaf clichés, neon green or tie-dye.
- Don't write small orange text on paper. It is hard to read.
- Don't make a made-up law or quote look real.

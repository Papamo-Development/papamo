---
name: Papamo Software
description: Match day print styling for Papamo and 1.6 Competitive
colors:
  primary: "#b9f241"
  secondary: "#55c9ee"
  tertiary: "#ff713d"
  ink: "#0b1518"
  paper: "#ece9da"
  light: "#f5f4eb"
typography:
  display:
    fontFamily: "Rajdhani, sans-serif"
    fontSize: "clamp(48px, 7.5vw, 112px)"
    fontWeight: 700
    lineHeight: 0.85
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Rajdhani, sans-serif"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  square: "0"
spacing:
  tight: "12px"
  standard: "24px"
  section: "90px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    padding: "12px 18px"
---

## Overview

**Creative North Star: "The match day poster."** The site pairs real Counter-Strike imagery with bold square type and crisp printed panels. The first viewport puts play or contact actions in reach. UI previews on the programs page are built in code and explicitly labeled as sample data.

**Key Characteristics:** Tactical dark surfaces, bright signal accents, square geometry, and short action labels.

## Colors

Lime marks the main action; cyan signals 1.6 Competitive; orange adds studio warmth. Dark ink grounds imagery and the programs strip. Paper separates explanatory sections from game surfaces.

**The Signal Rule.** Keep bright accents on actions, key headings, and strong section boundaries so they retain their meaning.

## Typography

The local Rajdhani family carries display and interface text. Headlines are uppercase, heavy, and tightly spaced. Body copy uses an open line height and short measure.

**The Poster Rule.** Let a short headline carry each section; do not add decorative numbers above it.

## Layout

The shared content shell is `min(100% - 48px, 1480px)` on desktop and narrows its gutters at tablet sizes. Marketing sections use two columns when space permits and one column on mobile. Partner marks form a wrapping row of compact icons.

## Elevation & Depth

Major interactive blocks use hard offset shadows, matching the chosen neo brutalist world. Partner logos remain borderless and flat; grayscale changes to color on hover.

## Shapes

Cards, buttons, navigation controls, and previews use square corners. Borders frame major interactive or editorial panels; the partner marks have no card frame.

## Components

Primary buttons are lime with dark text and a hard shadow. Secondary buttons are dark with a light border. The language switcher is a compact, bordered native select with a clear chevron and focus ring. The partner showcase reads verified public logo URLs and presents names under each mark.

## Do's and Don'ts

### Do:
- **Do** keep browser play and downloads prominent on the 1.6 Competitive landing.
- **Do** use real game imagery and label illustrative dashboard figures as sample data.
- **Do** keep partner logos monochrome at rest and reveal their colors on hover.

### Don't:
- **Don't** invent partner names or logos.
- **Don't** add decorative section numbers.
- **Don't** add rounded card treatments to the marketing pages.

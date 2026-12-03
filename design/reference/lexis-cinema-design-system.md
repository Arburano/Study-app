---
name: "Lexis Cinema"
description: "Dark editorial language-learning interface inspired by research notebooks and knowledge graphs, pairing warm amber highlights with crisp technical metadata."
---

## Overview

Lexis Cinema is an editorial, monochrome dark-mode interface for learning English through film, series, and sentence mining. Inspired by research notebooks and constellation knowledge graphs, the UI chrome stays strictly dark-gray and light-gray (`#131313` to `#E5E2E1`) with `1px` hairline borders, so the video frame and color-coded subtitle words remain the sole focal point.

## Colors

All UI chrome (surfaces, borders, buttons, navigation, chips, progress bars, and FSRS metadata) uses a strict monochrome dark-gray and light-gray palette (`#0E0E0E`–`#353534` surfaces, `#E5E2E1` primary text/actions, `#9E9E9E` secondary text, `#2E2E2E` hairline borders). Color is reserved exclusively for vocabulary status inside subtitles: Warm Yellow (`word-learning: "#FABC4D"`) for words currently in study, and Cool Blue (`word-unknown: "#71B0EC"`) for unknown words at the learner's CEFR level.

```yaml
colors:
  accent: "#E5E2E1"
  word-learning: "#FABC4D"
  word-unknown: "#71B0EC"
  light:
    primary: "#1C1B1B"
    on-primary: "#FFFFFF"
    primary-container: "#E5E2E1"
    on-primary-container: "#1C1B1B"
    secondary: "#474646"
    on-secondary: "#FFFFFF"
    secondary-container: "#EBE7E7"
    on-secondary-container: "#1C1B1B"
    tertiary: "#5F5E5E"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#EBE7E7"
    on-tertiary-container: "#1C1B1B"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FCF9F8"
    on-background: "#1C1B1B"
    surface: "#FCF9F8"
    surface-dim: "#DCD9D9"
    surface-bright: "#FCF9F8"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F6F3F2"
    surface-container: "#F0EDEC"
    surface-container-high: "#EBE7E7"
    surface-container-highest: "#E5E2E1"
    on-surface: "#1C1B1B"
    surface-variant: "#EBE7E7"
    on-surface-variant: "#474646"
    outline: "#787776"
    outline-variant: "#D4D2D0"
    inverse-surface: "#313030"
    inverse-on-surface: "#F3F0EF"
    inverse-primary: "#E5E2E1"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#E5E2E1"
    on-primary: "#141414"
    primary-container: "#353534"
    on-primary-container: "#E5E2E1"
    secondary: "#B8B6B5"
    on-secondary: "#141414"
    secondary-container: "#2A2A2A"
    on-secondary-container: "#E5E2E1"
    tertiary: "#9E9E9E"
    on-tertiary: "#141414"
    tertiary-container: "#2A2A2A"
    on-tertiary-container: "#E5E2E1"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131313"
    on-background: "#E5E2E1"
    surface: "#131313"
    surface-dim: "#131313"
    surface-bright: "#393939"
    surface-container-lowest: "#0E0E0E"
    surface-container-low: "#1C1B1B"
    surface-container: "#201F1F"
    surface-container-high: "#2A2A2A"
    surface-container-highest: "#353534"
    on-surface: "#E5E2E1"
    surface-variant: "#2A2A2A"
    on-surface-variant: "#9E9E9E"
    outline: "#787776"
    outline-variant: "#2E2E2E"
    inverse-surface: "#E5E2E1"
    inverse-on-surface: "#313030"
    inverse-primary: "#1C1B1B"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

**Cormorant Garamond** brings editorial gravitas to episode titles, dictionary headwords, and section headings. **PT Sans** handles all UI copy, Ukrainian translations, and interactive subtitle lines with clean Cyrillic and Latin legibility. **PT Mono** anchors IPA transcriptions, CEFR badges, FSRS intervals, timecodes, and keyboard/gesture hints.

```yaml
typography:
  display-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 46px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "PT Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "PT Sans"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "PT Sans"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "PT Mono"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "PT Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a structured multi-pane workspace (collapsible episode/analysis sidebar, primary stage, and contextual word inspector) with `1px` hairline dividers. Mobile screens (`390px`) use a single-column vertical flow with sticky top video viewport, swipeable subtitle stage, and a compact bottom sheet that preserves video visibility. All spacing follows a `4px` / `8px` grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on tonal surface stepping (`surface-container-lowest` `#0E0E0E` for the video frame and canvas backdrop, `surface` `#131313` for the main stage, `surface-container` `#201F1F` for cards and panels, `surface-container-high` `#2A2A2A` for interactive controls) paired with crisp `1px` hairline borders (`outline-variant`). Drop shadows are avoided in favor of clean borders and tonal contrast.

## Shapes

Sharp, disciplined radii reinforce the editorial notebook aesthetic: `4px` for word tokens, CEFR tags, and keycap hints; `8px` for buttons, inputs, and list rows; `12px` for inspector cards and flashcard containers; and `16px` for the mobile bottom sheet.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and immediate so tapping a subtitle word feels like an instant pause-and-inspect reflex. Word token highlights and button states respond within `100ms`, while the mobile word-inspector bottom sheet glides in smoothly over `220ms` without obscuring the video frame.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All interface labels, navigation, and explanations are written in natural, concise Ukrainian. English appears only in learning content (subtitles, lemmas, IPA, example sentences). Action buttons use clear verb-first phrases («+ В словник», «Повторити», «Почати FSRS-сесію»), and technical metrics (CEFR levels, percentage of known words, FSRS intervals) use tabular monospace figures.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

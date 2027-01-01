---
version: alpha
name: Zentrix Admin Console
description: Light-by-default operator console for the Zentrix rebate platform. Tokens mirror src/styles/zentrix.css; oklch values are converted to the nearest hex here.
colors:
  bg: '#F3F6F8'
  side: '#FFFFFF'
  sunken: '#F6F9FA'
  surface: '#FFFFFF'
  surface-2: '#EEF3F6'
  hover: '#F2F6F8'
  line-soft: '#E5EBEF'
  line: '#E1E8EC'
  line-2: '#CCD7DE'
  card-line: '#E4EAEE'
  fg: '#0F1B23'
  text-2: '#33434E'
  muted: '#5A6B77'
  placeholder: '#7D8B96'
  primary: '#00805F'
  primary-text: '#006D4F'
  on-primary: '#FFFFFF'
  up: '#0E8A5D'
  up-text: '#0B7450'
  down: '#D3294E'
  down-text: '#B81D41'
  warn: '#C27A00'
  warn-text: '#8A5100'
  info: '#1F66D6'
  info-text: '#1A54B5'
  badge: '#D0183F'
  data-1: '#00805F'
  data-2: '#1F66D6'
  data-3: '#8059BB'
  data-4: '#C27A00'
  data-5: '#D3294E'
  dark-bg: '#0A1117'
  dark-surface: '#111C24'
  dark-fg: '#EEF5F8'
  dark-muted: '#90A3B0'
  dark-primary: '#00DBA4'
  dark-on-primary: '#002419'
typography:
  figure-lg:
    {
      fontFamily: Be Vietnam Pro,
      fontSize: 44px,
      fontWeight: 700,
      lineHeight: 1.1,
      letterSpacing: -0.03em
    }
  figure-md:
    {
      fontFamily: Be Vietnam Pro,
      fontSize: 26px,
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: -0.02em
    }
  title-md: { fontFamily: Be Vietnam Pro, fontSize: 17px, fontWeight: 700, lineHeight: 1.3 }
  title-sm: { fontFamily: Be Vietnam Pro, fontSize: 15px, fontWeight: 600, lineHeight: 1.5 }
  body-md: { fontFamily: Be Vietnam Pro, fontSize: 14px, fontWeight: 400, lineHeight: 1.5 }
  body-sm: { fontFamily: Be Vietnam Pro, fontSize: 13px, fontWeight: 400, lineHeight: 1.5 }
  label-md: { fontFamily: Be Vietnam Pro, fontSize: 12px, fontWeight: 500, lineHeight: 1.5 }
  label-sm: { fontFamily: Be Vietnam Pro, fontSize: 11px, fontWeight: 400, lineHeight: 1.5 }
  code: { fontFamily: JetBrains Mono, fontSize: 12.5px, fontWeight: 500, lineHeight: 1.5 }
rounded:
  sm: 10px
  md: 12px
  lg: 14px
  xl: 20px
  full: 9999px
spacing:
  unit: 4px
  card-padding: 24px
  card-padding-phone: 16px
  page-gap: 16px
  page-max-width: 1360px
  touch-target: 44px
components:
  card:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.xl}'
    padding: '{spacing.card-padding}'
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    rounded: '{rounded.md}'
    height: 40px
  button-primary-small:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    rounded: '{rounded.sm}'
    height: 32px
  field:
    backgroundColor: '{colors.sunken}'
    textColor: '{colors.fg}'
    rounded: '{rounded.md}'
    height: 44px
  dialog:
    backgroundColor: '{colors.surface}'
    rounded: '{rounded.xl}'
    padding: 24px
---

# Zentrix Admin Console

> **Status:** written down from the shipped CSS on 2027-01-01. `src/styles/zentrix.css` decides the token values;
> update this file in the same PR whenever it changes. Code rules, including the mobile ones, are in `AGENTS.md`.

## Overview

Console where operators settle withdrawals, reconcile brokers and answer members. It is used all day on a desktop
and in short urgent visits from a phone. Tone: calm, precise, dense. Amounts and work that is waiting are the loudest
things on screen; decoration is not.

Shares its structure and `--z-*` token names with `zentrix-frontend`, but not its colors: the admin primary is teal.

## Colors

- **Primary (#00805F):** teal, for the one main action of a view, the active tab and links (`primary-text`).
- **Neutrals:** `bg` holds the page, `surface` the cards, `sunken` the fields and inner boxes. `line*` are hairlines.
- **Meaning:** `up`, `down`, `warn` and `info` only ever state a status. On their soft backgrounds use the `*-text` variant.
- **Waiting work:** `warn` tint with a count. `badge` is for unread and pending counters only.
- **Data series:** `data-1` to `data-5` in order.
- **Placeholder (#7D8B96):** 3.5:1 on white, below AA. Never use it for text that carries information; use `muted`.
- **Dark theme:** `data-theme='dark'` overrides the same tokens. Components never branch on the theme.

## Typography

- **Be Vietnam Pro** (400-800, Latin and Vietnamese) for everything, through `--font-sans`.
- **JetBrains Mono** (500, 700) for addresses, hashes, codes and IDs, through `zText.mono`.
- Amounts use the `num` utility so digits line up in columns.
- 11px is the smallest size for a sentence. 10px is for counters and tier tags only.

## Layout

4px base unit. The window scrolls, not an inner box. Content is at most 1360px wide on a 12-column `ZGrid`.

| Width        | What changes                                                      |
| ------------ | ----------------------------------------------------------------- |
| Under 1180px | Columns stack; details open in a sheet instead of beside the list |
| Under 900px  | Bottom tab bar replaces the sidebar; the header sticks            |
| Under 760px  | Phone: tighter cards, lists become cards, filters move to a sheet |
| Touch screen | Controls grow to 44px and fields to 16px text, whatever the width |

## Elevation & Depth

Tonal layers and hairlines first. Two shadows only: `shadow-z-elev` for cards, `shadow-z-pop` for popovers, dialogs and
sheets. Dialogs sit on a scrim.

## Shapes

Soft corners throughout: 20px cards and dialogs, 12px controls and fields, 10px small controls, full radius for pills.

## Components

- Start from `@/components/zentrix/primitives`, then `@/components/ui`. Do not build a second version of either.
- **Cards:** `ZCard` with `ZCardHeader` and `ZCardBody`. A card never sits inside another card; use a `sunken` box.
- **Status:** `ZPill` for a state, `ZHealth` for a live condition. Both always carry a word.
- **Destructive or money actions:** a dialog that repeats the amount and the person; money also asks for the typed code.
- **Loading, empty, failed:** every data view has all three. Skeletons match the final layout, and a failed refresh
  keeps the old figures with a note.

## Do's and Don'ts

- Do use tokens through Tailwind (`bg-z-surface`, `text-z-muted`); no raw hex in components.
- Do keep body text at 4.5:1 or better in both themes.
- Do keep the amount, its unit and its meaning visible when space runs out; shorten names first.
- Don't put two primary buttons in one card or table row.
- Don't say anything with color alone; add a word, a sign or an icon.
- Don't create custom CSS classes (`AGENTS.md` rule 14); add a token instead.

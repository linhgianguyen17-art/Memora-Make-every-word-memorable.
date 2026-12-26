# Component System — Memora

This guide defines the anatomy, variants, and Light/Dark behavior for every core UI component across `apps/web` (shadcn/ui + Tailwind CSS) and `apps/extension` (Shadow DOM React).

---

## 1. Buttons

| Variant | Light | Dark | Usage |
| :--- | :--- | :--- | :--- |
| **Primary** | Fill `#A96F50`, text `#FFFFFF`, hover `#8F5A3F` | Fill `#D29A78`, text `#211F1C`, hover `#E0AD8E` | Primary CTA (`Start review`, `Save word`) |
| **Secondary** | Fill `#E8EFE9`, text `#403A33`, border transparent | Fill `#35443A`, text `#F2EEE7`, border transparent | Calm supportive actions |
| **Outline** | Fill `#FFFFFF`, text `#403A33`, border `#EAE5DA` | Fill `#2C2925`, text `#F2EEE7`, border `#454038` | Cancel, secondary filters, theme toggle |
| **Ghost** | Transparent, hover `#F2EDE3` | Transparent, hover `#37332D` | Toolbar icons, row actions, audio trigger |
| **Destructive** | Fill `#B85A4B`, text `#FFFFFF` | Fill `#DE8778`, text `#211F1C` | Delete word (inside confirmation modal) |

- **Sizes:** `sm` (`32px`), `md` (`38px` default), `lg` (`44px` hero/review CTA), `icon` (`34px × 34px`).
- **Radius:** `radius-md` (`8px`). Weight: `500` (`Inter`).
- **Disabled:** `opacity: 0.5`, `cursor: not-allowed`.

---

## 2. Inputs & Search

- Height: `40px` (`46px` for Dictionary hero search).
- Surface fill with `1px solid var(--memora-border)`, `radius-md` (`8px`).
- Leading `Search` icon in `--memora-muted`, optional trailing clear button or keyboard shortcut hint (`/` or `⌘K`).
- Focus: border transitions to `--memora-primary` + subtle outer focus ring.
- Error: border uses danger token with helper text below (`12px`).

---

## 3. Cards

- Surface background (`--memora-surface`), `1px solid var(--memora-border)`, `radius-lg` (`12px`), padding `20px`–`24px`.
- Interactive cards subtly shift border toward `--memora-primary` / add `shadow-sm` on hover.
- Avoid nesting cards more than 2 levels deep; use spacing or `1px` dividers inside cards instead.

---

## 4. Navigation

- **Desktop Web:** Fixed left sidebar (`240px`), background `--memora-surface` with right border `--memora-border`.
  - Top: Memora logo lockup.
  - Primary nav items: `Dashboard`, `Dictionary`, `Vocabulary`, `Review` (with subtle due-count pill), `Statistics`.
  - Active item: `--memora-primary-soft` fill, `--memora-primary` icon & bold text.
  - Footer: Light/Dark theme switch + compact user profile row.
- **Mobile Web (`< 768px`):** Sticky bottom tab bar with 5 icon+label items matching the primary routes.
- **Extension Popup (`360px`):** Compact top header (mark + title + due pill + theme toggle), quick lookup input, featured result or due CTA card, and footer link to open full web app.

---

## 5. Modal / Dialog

- Backdrop: `rgba(33, 31, 28, 0.45)` with light `backdrop-filter: blur(2px)`.
- Container: `--memora-elevated`, `1px solid var(--memora-border)`, `radius-xl` (`16px`), `shadow-lg`, max width `480px`–`560px`.
- Header: Title (`Plus Jakarta Sans`, `18px`, `600`), close icon button (`X`).
- Footer: Right-aligned `Cancel` (outline) and primary/destructive action.
- Keyboard: `Esc` closes; focus is trapped inside the dialog.

---

## 6. Toast / Notifications

- Positioned bottom-right on desktop web (top-center on mobile, bottom-center inside extension popup).
- Surface: `--memora-elevated`, `1px solid var(--memora-border)`, `radius-md` (`8px`), `shadow-md`.
- Left semantic icon (`CheckCircle2` in sage for saved, `AlertCircle` in terracotta/danger for errors).
- Concise single-line message + optional `Undo` action link. Auto-dismiss after `3.5s`.

---

## 7. Vocabulary Components

- **Word Headword Block:** Word in `Plus Jakarta Sans` (`20px`–`28px`, `700`), IPA phonetic in `--memora-muted`, subtle `Volume2` pronunciation button.
- **Status Badges (Pill, `radius-full`, `11px`, `600`):**
  - `New` — Info soft fill / info text
  - `Learning` — Primary soft fill / primary text
  - `Review` — Warning soft fill / warning text
  - `Mastered` — Secondary soft fill / secondary text
- **Tag Chip:** Neutral subtle border pill (`#EAE5DA` light / `#454038` dark), removable `×` in edit mode.
- **Context Quote:** Left `2px` vertical rule in `--memora-primary` with italic source sentence and muted domain link.

---

## 8. Review (SRS) Components

- **Session Progress Bar:** Slim `4px` rounded track (`--memora-border`) filled with `--memora-secondary`, paired with `3 / 12` tabular counter.
- **Flashcard:** Centered max-width `620px`, `radius-xl` (`16px`), generous vertical padding (`48px`), clean flip/reveal transition.
  - Front: Word, part of speech, audio button, optional context sentence toggle, `Show answer` button (`Space`).
  - Back: Full definition, example, personal note, divider, and SRS rating bar.
- **SRS Rating Bar (4 equal buttons with keycap hints & next interval preview):**
  1. `Again` (`1`) — Danger accent (`< 10m`)
  2. `Hard` (`2`) — Warning accent (`1d`)
  3. `Good` (`3`) — Secondary sage accent (`3d`)
  4. `Easy` (`4`) — Info/neutral accent (`7d`)

---

## 9. Statistics Components

- **KPI Card:** Label (`12px` muted), large tabular figure (`28px Plus Jakarta Sans`), subtle delta/context line (`12px`).
- **Streak Indicator:** Minimalist calendar/flame Lucide icon paired with day count (`14 days`) — calm, never flashy.
- **Mastery Breakdown Bar:** Segmented horizontal rounded bar showing `New`, `Learning`, `Review`, `Mastered` using semantic tokens with clear legend counts.
- **Retention Trend Chart:** Clean thin line + soft area fill in `--memora-secondary` with dashed `--memora-border` gridlines and clear axis labels.
- **Activity Heatmap:** 12-week grid of `12px × 12px` (`radius-sm` `3px`) squares using stepped intensities of sage (`--memora-secondary`) across both Light and Dark surfaces.

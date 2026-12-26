# Design Tokens — Memora

All values are implemented in [`tokens.css`](tokens.css) for direct reuse in `apps/web` (Tailwind CSS / shadcn/ui) and `apps/extension` (Shadow DOM isolated styles).

---

## 1. Color System

### Light Theme (`:root`)

| Token | Hex | CSS Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Background** | `#FAF8F2` | `--memora-bg` | Main page canvas (warm paper) |
| **Surface** | `#FFFFFF` | `--memora-surface` | Cards, panels, modals, inputs |
| **Elevated** | `#FFFFFF` | `--memora-elevated` | Popovers, dropdowns, floating toolbars |
| **Primary** | `#A96F50` | `--memora-primary` | Primary CTAs, active nav accent, logo mark |
| **Primary Hover** | `#8F5A3F` | `--memora-primary-hover` | Hover / active state for primary buttons |
| **Primary Soft** | `#F4EAE3` | `--memora-primary-soft` | Subtle active background, selected tag |
| **Secondary** | `#668574` | `--memora-secondary` | Mastery, retention, positive progress, Good rating |
| **Secondary Soft** | `#E8EFE9` | `--memora-secondary-soft` | Soft positive badge fill, secondary pills |
| **Text** | `#403A33` | `--memora-text` | Primary headings, body copy, words |
| **Muted** | `#777064` | `--memora-muted` | Metadata, IPA phonetics, timestamps, labels |
| **Border** | `#EAE5DA` | `--memora-border` | Card outlines, dividers, input borders |

### Dark Theme (`.dark`)

| Token | Hex | CSS Variable | Usage |
| :--- | :--- | :--- | :--- |
| **Background** | `#211F1C` | `--memora-bg` | Main page canvas (warm espresso) |
| **Surface** | `#2C2925` | `--memora-surface` | Cards, panels, sidebar |
| **Elevated** | `#37332D` | `--memora-elevated` | Modals, popovers, dropdowns, hover surfaces |
| **Primary** | `#D29A78` | `--memora-primary` | Primary CTAs, active nav accent, logo mark |
| **Primary Hover** | `#E0AD8E` | `--memora-primary-hover` | Hover / active state for primary buttons |
| **Primary Soft** | `#3E3129` | `--memora-primary-soft` | Subtle active background, selected tag |
| **Secondary** | `#91AA98` | `--memora-secondary` | Mastery, retention, positive progress, Good rating |
| **Secondary Soft** | `#35443A` | `--memora-secondary-soft` | Soft positive badge fill, secondary pills |
| **Text** | `#F2EEE7` | `--memora-text` | Primary headings, body copy, words |
| **Muted** | `#B2AA9F` | `--memora-muted` | Metadata, IPA phonetics, timestamps, labels |
| **Border** | `#454038` | `--memora-border` | Card outlines, dividers, input borders |

### Semantic Status Tokens (Derived Harmoniously)

| Role | Light Value | Light Soft | Dark Value | Dark Soft | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Success / Good** | `#668574` | `#E8EFE9` | `#91AA98` | `#35443A` | Mastered words, saved toast, Good rating |
| **Warning / Hard** | `#B5843A` | `#F6EFE0` | `#D7B06B` | `#3E3628` | Hard SRS rating, due soon |
| **Danger / Again** | `#B85A4B` | `#F7E8E5` | `#DE8778` | `#422E2A` | Again SRS rating, destructive delete |
| **Info / New** | `#5E7A8C` | `#E9EFF2` | `#8FB0C4` | `#2E3A42` | New words, extension sync notice |

> **Contrast Target:** Body text meets WCAG AA (`≥ 4.5:1`). On Light `#FFFFFF`, `#403A33` is `~10.9:1` and `#777064` is `~4.8:1`. On Dark `#2C2925`, `#F2EEE7` is `~12.6:1` and `#B2AA9F` is `~6.2:1`. Use dark text `#211F1C` on `#D29A78` dark-mode primary buttons for high legibility, and `#FFFFFF` on `#A96F50` light-mode primary buttons.

---

## 2. Typography System

- **Primary Font (Headings, Wordmark, Vocabulary Headwords, KPIs):** `Plus Jakarta Sans`
- **Secondary Font (UI Body, Definitions, Tables, Forms, Metadata):** `Inter`
- **Fallback Stack:** `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- **Monospace (Keyboard shortcuts, IPA fallback if needed):** `ui-monospace, SFMono-Regular, Menlo, monospace`

| Role | Family | Size | Line Height | Weight | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display / Flashcard Word** | `Plus Jakarta Sans` | `36px` (`2.25rem`) | `1.15` | `700` | `-0.03em` |
| **H1 (Page Title)** | `Plus Jakarta Sans` | `28px` (`1.75rem`) | `1.25` | `700` | `-0.025em` |
| **H2 (Section Title)** | `Plus Jakarta Sans` | `20px` (`1.25rem`) | `1.3` | `600` | `-0.02em` |
| **H3 (Card Title)** | `Plus Jakarta Sans` | `16px` (`1rem`) | `1.4` | `600` | `-0.01em` |
| **KPI Value** | `Plus Jakarta Sans` | `28px` (`1.75rem`) | `1.1` | `700` | `-0.025em` |
| **Body** | `Inter` | `14px`–`15px` | `1.6` | `400` | `0` |
| **Body Strong / Label** | `Inter` | `14px` | `1.4` | `500`–`600` | `0` |
| **Caption / Meta / IPA** | `Inter` | `12px`–`13px` | `1.4` | `400`–`500` | `0.01em` |
| **Micro / Badge / Keycap** | `Inter` | `11px` | `1.2` | `600` | `0.03em` |

**Rules:**
- Use `font-variant-numeric: tabular-nums` on KPIs, streaks, dates, percentages, and SRS intervals.
- Keep reading widths (definitions, example sentences) at `≤ 68ch` for comfortable scanning.

---

## 3. Spacing System (4px Base Grid)

| Token | Value | Common Usage |
| :--- | :--- | :--- |
| `space-1` | `4px` | Icon-to-badge gap, micro adjustments |
| `space-2` | `8px` | Inline button icon gap, tight chip spacing |
| `space-3` | `12px` | Input vertical padding, compact list item gap |
| `space-4` | `16px` | Standard card gap, mobile page padding |
| `space-5` | `20px` | Card internal padding (compact) |
| `space-6` | `24px` | Standard card padding, section sub-gap |
| `space-8` | `32px` | Desktop page padding, major section gap |
| `space-12` | `48px` | Flashcard vertical breathing room |

**Layout Dimensions:**
- Web sidebar width: `240px` desktop (collapses to bottom tab bar on mobile `< 768px`).
- Web max content width: `1200px` (centered).
- Extension popup width: `360px` (`min-height: 480px`).
- In-page lookup popover width: `300px`–`320px`.

---

## 4. Border Radius System

| Token | Value | Usage |
| :--- | :--- | :--- |
| `radius-sm` | `6px` | Keycap hints, inline tags, small tooltips |
| `radius-md` | `8px` | Buttons, inputs, dropdown items, toast |
| `radius-lg` | `12px` | Standard cards, vocabulary rows, popovers |
| `radius-xl` | `16px` | Flashcard container, modals, extension container |
| `radius-full` | `9999px` | Pills, status badges, avatars, progress bars |

---

## 5. Shadow & Elevation System

Memora relies primarily on **borders + stepped surface tones** rather than heavy drop shadows.

| Level | Light Shadow | Dark Shadow | Usage |
| :--- | :--- | :--- | :--- |
| **Flat** | `none` | `none` | Base cards with `1px solid var(--memora-border)` |
| **Subtle (`shadow-sm`)** | `0 1px 2px rgba(64, 58, 51, 0.05)` | `0 1px 2px rgba(0, 0, 0, 0.28)` | Buttons, interactive cards on hover |
| **Popover (`shadow-md`)** | `0 8px 24px rgba(64, 58, 51, 0.08)` | `0 8px 24px rgba(0, 0, 0, 0.42)` | Dropdowns, extension popover, toasts |
| **Modal (`shadow-lg`)** | `0 20px 48px rgba(64, 58, 51, 0.14)` | `0 20px 48px rgba(0, 0, 0, 0.56)` | Dialogs, flashcard elevated focus |

---

## 6. Iconography Rules

- **Icon Library:** `lucide-react` (clean, open-source, consistent geometry, native shadcn/ui pairing).
- **Stroke Width:** `1.75px` default (`1.5px` for large `≥ 28px` empty-state icons).
- **Sizes:** `14px` (badges/meta), `16px` (buttons/inputs), `18px` (navigation), `20px` (headers), `24px` (feature icons).
- **Color:** Inherit `currentColor` (`--memora-muted` by default, `--memora-primary` or `--memora-text` when active).
- **No Mixed Sets:** Never mix emoji, filled icons, and outline icons in the same navigation or toolbar row. Use Lucide consistently.

---

## 7. Motion & Focus

- **Transitions:** `150ms cubic-bezier(0.2, 0, 0, 1)` for hovers/toggles; `220ms cubic-bezier(0.2, 0, 0, 1)` for modals/flashcard reveal.
- **Focus Ring:** `0 0 0 2px var(--memora-bg), 0 0 0 4px var(--memora-primary)` — visible on keyboard focus (`:focus-visible`) across both themes.
- **Reduced Motion:** Respect `prefers-reduced-motion: reduce`.

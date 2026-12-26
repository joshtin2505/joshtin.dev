# Design System — Cartagena Technical Atelier (`joshtin.tech`)

## Visual World

Grounded in coastal architectural drafting and precision software engineering — **Marine Obsidian** (`#090D14`) and **Warm Mineral Alabaster** (`#F5F6F2`) anchored by **Cartagena Cobalt** (`#1A56DB` light / `#60A5FA` dark) and **Warm Amber Signal** (`#C96A04` light / `#F59E0B` dark). Retires the generic `#0A0A0A + neon emerald-500 + SaaS card box` aesthetic.

## Color Tokens

| Token | Light | Dark | Role |
|---|---|---|---|
| `--background` | `#F5F6F2` | `#090D14` | Primary canvas |
| `--surface-band` | `#ECEFE9` | `#0D1420` | Alternating full-bleed section rhythm |
| `--card` | `#FFFFFF` | `#101723` | Elevated panels & modals |
| `--foreground` | `#0C1219` | `#F1F5F9` | Primary text & headings |
| `--muted-foreground` | `#46556B` | `#9FB0C7` | Secondary text (≥ 6.2:1 contrast) |
| `--border` | `#D8DDD6` | `#253042` | Hairlines & drafting rules |
| `--primary` | `#1A56DB` | `#60A5FA` | Cartagena Cobalt brand accent & active indicators |
| `--signal` | `#C96A04` | `#F59E0B` | Warm amber signal for live status & highlights |

## Typography

- **Display (`--font-display`)**: `Bricolage Grotesque` (400–800) for `h1`, `h2`, `h3`, brand wordmark. Tight tracking (`-0.03em` to `-0.035em`), `text-wrap: balance`.
- **Body (`--font-sans`)**: `Geist` (`GeistVF.woff`). Readable measure `60–72ch`, `text-wrap: pretty`.
- **Data & Code (`--font-mono`)**: `Geist Mono` (`GeistMonoVF.woff`). Reserved strictly for dates, tabular counters, domains, keyboard shortcuts, and blueprint coordinates.

## Layout & Rhythm

- Alternating full-bleed surfaces (`background` ↔ `surface-band`) eliminate card-soup monotony.
- **Hero**: Open architectural drafting canvas with theme-aware `AmbientParticles`, restrained `FloatingAccents` around the portrait with corner registration ticks, and one-shot `TextScramble` on the display name.
- **Projects**: Asymmetric Bento (12-col spotlight + balanced secondary architecture previews).
- **Experience**: Open editorial monograph with hairline dividers next to a scroll-linked cobalt → amber beam (zero boxed cards).
- **Tech Stack**: Compact dual-lane kinetic marquee with pause control + collapsible categorized full list connected to live project matches.
- **Blog**: Editorial feed on Home directly above the contact close.
- **Contact**: Inverted deep marine-obsidian climax panel in both light and dark modes.
- **Curriculum (`/curriculum`)**: Single-column Swiss minimalist A4 resume fed by Payload CMS.

## Motion & Accessibility

- GPU-only `transform` / `opacity` motion via `LazyMotion strict` (`domMax`), pausing canvas loops offscreen and on hidden tabs.
- Full `prefers-reduced-motion` path for every animated layer.
- Skip-to-content link, `:focus-visible` cobalt rings, `scroll-margin-top: 88px` (`2.4.11 Focus Not Obscured`), single `<h1>` per route, zero nested interactive controls.

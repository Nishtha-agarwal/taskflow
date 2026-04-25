# Design Brief

## Purpose & Tone
TaskFlow is a professional task management tool (similar to Linear, Todoist, Notion Tasks). Tone: refined, utilitarian, slightly elevated. Users are in productive headspace — clarity, speed, and visual feedback inspire confidence.

## Aesthetic Direction
**Productivity-first with intentional surface hierarchy.** Modern sans-serif, confident teal accent for CTAs, sophisticated warm neutrals, muted accent colors for task states. Layered elevation: sidebar card-like, top bar minimal, content spacious. Micro-interactions convey state without noise.

## Differentiation
Colour-coded task states (priority badges), active sidebar items marked with left accent bar (not background fill), task cards with soft hover shadows, smooth purposeful motion. Every structural zone has deliberate treatment.

## Color Palette

| Role             | OKLCH Light       | OKLCH Dark        | Purpose                        |
|------------------|-------------------|-------------------|--------------------------------|
| Background       | 0.98 0.01 240     | 0.13 0.01 240     | Page canvas, warm neutral      |
| Foreground       | 0.2 0.01 240      | 0.93 0.01 240     | Primary text                   |
| Primary (Teal)   | 0.58 0.19 191     | 0.72 0.22 191     | CTAs, focus states, accents    |
| Accent (Teal)    | 0.6 0.2 188       | 0.72 0.22 191     | Medium priority, highlights    |
| Destructive      | 0.56 0.23 24      | 0.65 0.22 24      | Delete, cancel, high-priority  |
| Muted            | 0.93 0.01 240     | 0.21 0.01 240     | Secondary, disabled states     |
| Border           | 0.91 0.01 240     | 0.26 0.01 240     | Card and section edges         |
| Sidebar          | 0.975 0.01 240    | 0.165 0.01 240    | Navigation container           |

## Typography

| Role    | Font        | Scale      | Weight    | Usage                  |
|---------|-------------|------------|-----------|------------------------|
| Display | General Sans| 28–36px    | 700       | Page titles            |
| Body    | DM Sans     | 14–16px    | 400/600   | Content, UI labels     |
| Mono    | Geist Mono  | 12–14px    | 400       | Code, timestamps       |

## Structural Zones

| Zone           | Background          | Treatment                | Rationale                          |
|----------------|---------------------|--------------------------|----------------------------------|
| Top Bar        | card (1.0, 0, 0)    | border-bottom thin       | Clean minimal, slight lift         |
| Sidebar        | sidebar             | subtle lift, soft shadow | Raised drawer appearance           |
| Content        | background          | spacious grid of cards   | Main task display area             |
| Task Card      | card                | soft shadow, border      | Interactive, hovers elevate        |

## Spacing & Rhythm
- Container padding: `2rem` (desktop)
- Card gap: `1.5rem` (relaxed breathing room)
- Task list density: `1rem` (scannable, not cramped)
- Icon/text spacing: `0.5rem` (tight, aligned)

## Component Patterns
- **Sidebar item active**: Left accent bar (`w-1 bg-primary`) instead of background fill
- **Task priority badges**: Inline pill with low-opacity background + foreground color
- **Buttons**: Primary (solid teal), secondary (outline), destructive (red outline)
- **Inputs**: Subtle background, focus ring (teal), border light

## Motion Storyboard
- **Tab/section switch**: `fade-in 0.3s ease-out` + `slide-in-left 0.3s ease-out` for new content
- **Hover state**: `shadow-md transition-smooth`, text color slightly darker
- **Interactions**: All transitions use `cubic-bezier(0.4, 0, 0.2, 1)` for purpose-driven feel

## Constraints
- **No decoration**: Avoid gradients, glows, excessive blur. Elevation through depth only.
- **High contrast**: WCAG AA+ for all text/background pairs.
- **Sidebar collapsible**: On mobile (`<md`), sidebar slides off-canvas or minimizes to icon rail.
- **Responsive fonts**: Body text scales with breakpoints (14px mobile, 16px desktop).

## Signature Detail
**Left accent bar for active sidebar items.** Instead of background highlight (predictable), active nav items show a subtle vertical accent bar on the left edge. This detail signals activity without visual heaviness and reinforces a modern, refined aesthetic.

## Exports
- `index.css`: OKLCH tokens (light/dark), @font-face declarations for General Sans / DM Sans / Geist Mono, utility classes for tasks, badges, transitions.
- `tailwind.config.js`: Custom shadows (`card`, `lg`, `md`, `sm`) and animations (`fade-in`, `slide-in-left`), keyframes defined.
- Fonts: `/public/assets/fonts/` contains GeneralSans.woff2, DMSans.woff2, GeistMono.woff2.

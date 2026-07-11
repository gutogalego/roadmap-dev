# Frontend visual refresh + interaction robustness

Date: 2026-07-11
Status: Approved, pending implementation

## Goal

Make the roadmap frontend "more robust and prettier" with a scoped focus, chosen
interactively:

- **Robustness**: interaction polish (modal backdrop/scroll-lock/focus-trap) and
  responsive/mobile behavior.
- **Prettier**: a bigger visual refresh toward a clean/minimal SaaS look
  (Linear/Vercel/Raycast-style), including restyling the custom SVG dependency
  graph to match.

Explicitly out of scope for this pass (not selected): converting cards/accordion
headers/graph nodes into keyboard-navigable elements, and adding a React error
boundary. Those are candidates for a future "accessibility & error-handling" pass.

## 1. Visual language (design tokens)

- Replace heavy `shadow-md`/`shadow-lg` card treatment with hairline borders
  (1px, low-opacity); reserve real elevation/shadow for genuinely elevated
  layers (topic panel, dropdowns).
- Simplify the hero's triple radial-gradient background to a single, subtle
  gradient (or faint grid), keeping brand color without the "marketing site"
  feel.
- Keep the existing cyan/violet accent family (continuity with
  `CATEGORY_COLORS` in `lib/types.ts`), but use it more sparingly — active
  states, progress, primary buttons — not decorative chrome.
- Sharpen typography hierarchy: bigger contrast between headings and body,
  tighter use of `muted-foreground` so secondary text doesn't compete with
  primary content.
- Keep the current `--radius` system as-is.

## 2. Component visual changes

- **Header** (`components/roadmap/header.tsx`): flatten to hairline
  bottom-border, tighten spacing, add a clear ("×") affordance inside the
  search input.
- **Hero** (`components/roadmap/roadmap-app.tsx`): smaller badge, reduced
  gradient noise, compact inline stats row instead of icon-heavy blocks.
- **AreaSection** (`components/roadmap/area-section.tsx`): accordion header
  drops the heavy card shadow for border + hover-background shift; thinner
  progress-ring stroke.
- **TopicCard** (`components/roadmap/topic-card.tsx`): flatten shadow, rely on
  border-color shift + subtle background tint on hover; keep the hover lift
  but reduce its magnitude.
- **AreaGraph** / **SpecializationTrees**
  (`components/roadmap/area-graph.tsx`, `specialization-trees.tsx`): restyle
  node fill/stroke, edge color, and typography to match the flatter palette.
  Layout algorithm (topological leveling) is unchanged — visual-only pass.

## 3. Modal & interaction rework

Rebuild `TopicModal` (`components/roadmap/topic-modal.tsx`) on
`@radix-ui/react-dialog` (Root/Portal/Overlay/Content), preserving the current
Framer Motion slide-in animation via `forceMount` + `AnimatePresence`. This
provides, without hand-rolled logic:

- Dimmed backdrop (currently absent — the panel appears with nothing behind
  it).
- Background scroll lock while the panel is open.
- Focus trap while the panel is open.
- Escape-to-close.

Responsive behavior: below `md`, the panel becomes a bottom sheet (slides up,
rounded top corners, capped height with internal scroll) instead of a
right-edge panel that eats the full viewport width. At `md` and above it keeps
the current right-side panel behavior.

## 4. Responsive/mobile polish

- Header search stays inline at all widths; tighten spacing so it doesn't
  crowd the hamburger menu on narrow screens.
- Graph containers keep horizontal scroll on overflow (already present via
  `overflow-x-auto`) — restyled only.

## Dependencies

- New: `@radix-ui/react-dialog` (~10KB) — replaces hand-rolled focus-trap /
  outside-click / scroll-lock logic in `TopicModal` with a maintained,
  accessible primitive. Approved by user; justification recorded here per
  `AGENTS.md`'s "do not introduce new dependencies without explaining why."
- No other new dependencies.

## Validation

- `make ci` (format-check, lint, typecheck, test, build) must pass.
- Manual check in dev server: light/dark theme, mobile viewport (bottom
  sheet), desktop viewport (side panel), search with no results, graph
  scroll-on-overflow.

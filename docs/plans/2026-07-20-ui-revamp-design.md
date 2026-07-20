# UI Revamp: Elevated Single Page

Date: 2026-07-20
Status: Approved

## Goal

A full visual/interaction revamp of the roadmap app that keeps the current
single-page structure (hero → three collapsible areas with graph/list toggle)
but makes the design markedly better: status-driven color, a redesigned
dependency graph, real keyboard accessibility, and richer progress feedback —
all on the existing stack (Tailwind, Framer Motion, Radix Dialog, lucide; no
new dependencies) and preserving the dark aesthetic.

## Design pillars

1. **Status-driven color.** Every topic is *concluído* (green), *disponível*
   (all prerequisites complete → primary ring; "what to do next"), or
   *bloqueado* (neutral). Computed by a new `getTopicStatus` helper in
   `lib/types.ts` and used consistently in graph nodes, topic cards, and the
   detail panel.
2. **Category as accent, not text color.** Graph node titles use foreground
   text for contrast; the category shows as a 4px accent bar on the node's
   left edge. Cards get the same left accent border.
3. **Interactive dependency tracing.** Hovering/focusing a graph node
   highlights its incoming prerequisite edges; the detail panel lists
   prerequisites as clickable chips that jump to that topic.
4. **Real semantics.** Accordion headers, cards, and graph nodes are
   focusable button-role elements with visible focus rings; animations
   respect `prefers-reduced-motion` via `MotionConfig reducedMotion="user"`.

## Scope

- Hero: larger display type with gradient accent, segmented per-area
  progress bar, quick-nav chips anchoring to each area.
- Area sections: semantic `<button>` accordion headers with area-color
  accent, animated collapse, segmented graph/list control with sliding pill.
- Graph: node redesign (accent bar, status ring, foreground titles),
  hover/focus edge tracing, keyboard activation, status legend.
- Cards & specialization tabs: status-aware styling, proper tab semantics.
- Modal: prerequisite chips resolved from `dependsOn` with completion state,
  clickable to switch topics.

## Out of scope

New dependencies, sidebar/dashboard restructuring, a roadmap.sh-style
unified canvas, React error boundary, component test harness.

## Validation

`bun run ci` plus a manual checklist: full keyboard traversal, edge tracing,
status ring correctness, both themes, desktop + mobile widths,
reduced-motion behavior.

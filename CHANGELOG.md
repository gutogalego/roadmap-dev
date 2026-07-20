# Changelog

## Unreleased

- Full UI revamp (elevated single page): status-driven topic states
  (concluído/disponível/bloqueado) across graph nodes and cards, category
  accent bars instead of colored node text, hover/focus prerequisite edge
  tracing with a status legend, hero with gradient title + segmented
  per-area progress bar + quick-nav chips, semantic accordion headers and
  segmented view toggles, and clickable prerequisite chips in the topic
  panel.
- Accessibility: cards, accordion headers, and graph nodes are now real
  focusable buttons with visible focus rings; animations respect
  `prefers-reduced-motion`.

- Fixed missing `package.json` scripts (`typecheck`, `test`, `format`,
  `format:check`, `ci`, `db:*`) so CI runs as documented.
- Restyled the roadmap UI toward a flatter, minimal look (hairline borders
  instead of heavy shadows, simplified hero gradient, softened graph
  palette).
- Rebuilt the topic detail panel on `@radix-ui/react-dialog`: real dimmed
  backdrop, background scroll lock, focus trap, Escape-to-close, and a
  mobile bottom-sheet layout (desktop keeps the right-side panel).
- Improved scanability: larger dependency-graph nodes and labels, clearer
  prerequisite edges/counts, tighter vertical spacing, stronger dark-mode
  border contrast, and a percentage readout in the header progress counter.

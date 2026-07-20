# Changelog

## Unreleased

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

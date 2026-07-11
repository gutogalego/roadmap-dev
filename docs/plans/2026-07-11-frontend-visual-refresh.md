# Frontend Visual Refresh Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Restyle the roadmap frontend toward a clean/minimal SaaS look (flatter
cards, hairline borders, restrained gradients) and rebuild the topic detail
panel on `@radix-ui/react-dialog` for a real backdrop, scroll lock, focus
trap, and Escape-to-close, with a mobile bottom-sheet / desktop side-panel
split.

**Architecture:** No structural/data changes. This is a styling pass across
existing components (`components/roadmap/*.tsx`, `app/globals.css`) plus one
component rebuilt on a new accessible primitive (`TopicModal`). Layout logic
(area/topic data flow, progress tracking, search) is untouched.

**Tech Stack:** Next.js 14 (App Router), React 18, Tailwind CSS, Framer
Motion, new: `@radix-ui/react-dialog`.

**Design reference:** `docs/plans/2026-07-11-frontend-visual-refresh-design.md`
(approved design — read it first for the "why" behind each change).

**Testing note:** This repo has no component-level test harness (no
`@testing-library/react`/jsdom setup — see `docs/testing.md`, which explicitly
scopes automated tests to "deterministic helpers and business rules").
Introducing one is out of scope (unexplained new dependency, contradicts
`AGENTS.md`'s "prefer small, focused changes"). Each task's verification step
is therefore: `bun run typecheck`, `bun run lint`, and a manual check in the
dev server (`bun run dev`) in both light and dark theme, desktop and mobile
viewport widths. Run full `bun run ci` at the end (Task 10).

---

### Task 1: Add the Radix Dialog dependency

**Files:**
- Modify: `package.json`, `bun.lock` (auto-updated by `bun add`)

**Step 1: Install**

Run: `bun add @radix-ui/react-dialog`

**Step 2: Verify**

Run: `bun run typecheck`
Expected: passes (no code uses the package yet, this just confirms install didn't break anything)

**Step 3: Commit**

```bash
git add package.json bun.lock
git commit -m "chore: add @radix-ui/react-dialog for topic panel a11y"
```

---

### Task 2: Simplify the hero gradient token

**Files:**
- Modify: `app/globals.css:138-151`

**Step 1: Replace the triple radial-gradient with a single subtle one**

Replace:

```css
  /* Hero background */
  .hero-gradient {
    background:
      radial-gradient(ellipse 60% 50% at 50% -10%, hsl(192 91% 36% / 0.12), transparent),
      radial-gradient(ellipse 40% 40% at 80% 0%, hsl(170 80% 40% / 0.08), transparent),
      radial-gradient(ellipse 40% 30% at 20% 10%, hsl(210 80% 50% / 0.06), transparent);
  }

  .dark .hero-gradient {
    background:
      radial-gradient(ellipse 60% 50% at 50% -10%, hsl(192 91% 36% / 0.2), transparent),
      radial-gradient(ellipse 40% 40% at 80% 0%, hsl(170 80% 40% / 0.12), transparent),
      radial-gradient(ellipse 40% 30% at 20% 10%, hsl(210 80% 50% / 0.08), transparent);
  }
```

With:

```css
  /* Hero background */
  .hero-gradient {
    background: radial-gradient(ellipse 70% 55% at 50% -20%, hsl(192 91% 36% / 0.10), transparent);
  }

  .dark .hero-gradient {
    background: radial-gradient(ellipse 70% 55% at 50% -20%, hsl(263 70% 50% / 0.16), transparent);
  }
```

**Step 2: Verify**

Run: `bun run dev`, open `http://localhost:3000`, toggle light/dark. The hero
band should read as a single soft glow from the top instead of three
overlapping blobs.

**Step 3: Commit**

```bash
git add app/globals.css
git commit -m "style: simplify hero background gradient"
```

---

### Task 3: Header — search clear button

**Files:**
- Modify: `components/roadmap/header.tsx:73-83`

**Step 1: Add a clear button inside the search input**

Replace:

```tsx
        {/* Busca */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar tópicos..."
            value={searchQuery}
            onChange={(e: any) => onSearch?.(e?.target?.value ?? '')}
            className="w-full pl-9 pr-4 py-2 text-sm bg-muted/50 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
          />
        </div>
```

With:

```tsx
        {/* Busca */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar tópicos..."
            value={searchQuery}
            onChange={(e: any) => onSearch?.(e?.target?.value ?? '')}
            className="w-full pl-9 pr-8 py-2 text-sm bg-muted/50 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearch?.('')}
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
```

`X` is already imported at the top of this file (used by the mobile menu
toggle) — no new import needed.

**Step 2: Verify**

Run: `bun run typecheck && bun run lint`
Expected: passes.

Manual: in the dev server, type in the search box — a small "×" should appear
on the right and clear the query when clicked.

**Step 3: Commit**

```bash
git add components/roadmap/header.tsx
git commit -m "feat: add clear button to header search input"
```

---

### Task 4: Hero section restyle

**Files:**
- Modify: `components/roadmap/roadmap-app.tsx:53-90`

**Step 1: Compute `pct` once near the top of the component**

Find:

```tsx
  const totalTopics = (areas ?? []).reduce((sum: number, a: AreaData) => sum + (a?.topics?.length ?? 0), 0);
  const completedCount = Object.values(progress ?? {}).filter(Boolean).length;
```

Replace with:

```tsx
  const totalTopics = (areas ?? []).reduce((sum: number, a: AreaData) => sum + (a?.topics?.length ?? 0), 0);
  const completedCount = Object.values(progress ?? {}).filter(Boolean).length;
  const pct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;
```

**Step 2: Restyle the badge and stats row**

Replace:

```tsx
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
              <Rocket className="w-3.5 h-3.5" />
              Trilha de Aprendizado Interativa
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-3">
              Engenharia de Software <span className="text-primary">Roadmap</span>
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Um caminho completo dos fundamentos à especialização.
              Acompanhe seu progresso com grafos de dependência e recursos selecionados.
            </p>

            {/* Estatísticas */}
            <div className="flex items-center justify-center gap-6 mt-6">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">{totalTopics} Tópicos</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">{completedCount} Concluídos</span>
              </div>
              <div className="text-sm font-mono text-muted-foreground">
                {totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0}% completo
              </div>
            </div>
```

With:

```tsx
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-medium mb-4">
              <Rocket className="w-3 h-3" />
              Trilha de Aprendizado Interativa
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tighter mb-3">
              Engenharia de Software <span className="text-primary">Roadmap</span>
            </h1>
            <p className="text-sm text-muted-foreground/90 leading-relaxed">
              Um caminho completo dos fundamentos à especialização.
              Acompanhe seu progresso com grafos de dependência e recursos selecionados.
            </p>

            {/* Estatísticas */}
            <div className="flex items-center justify-center gap-2.5 mt-6 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <GraduationCap className="w-3.5 h-3.5 text-primary" />
                {totalTopics} tópicos
              </span>
              <span aria-hidden="true" className="text-border">•</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Target className="w-3.5 h-3.5 text-green-500" />
                {completedCount} concluídos
              </span>
              <span aria-hidden="true" className="text-border">•</span>
              <span className="font-mono">{pct}% completo</span>
            </div>
```

**Step 3: Verify**

Run: `bun run typecheck && bun run lint`
Expected: passes.

Manual: hero badge/stats row reads as one compact line instead of three
spaced-out blocks.

**Step 4: Commit**

```bash
git add components/roadmap/roadmap-app.tsx
git commit -m "style: tighten hero badge and stats row"
```

---

### Task 5: AreaSection — flatten header, thinner progress ring

**Files:**
- Modify: `components/roadmap/area-section.tsx:62-102`

**Step 1: Drop the heavy shadow, add hover border/background instead**

Replace:

```tsx
      <div
        className="flex items-center justify-between p-4 rounded-xl bg-card cursor-pointer hover:bg-accent/30 transition-colors"
        style={{ boxShadow: 'var(--shadow-md)' }}
        onClick={() => setExpanded(!expanded)}
      >
```

With:

```tsx
      <div
        className="flex items-center justify-between p-4 rounded-xl bg-card border border-border cursor-pointer hover:border-primary/30 hover:bg-accent/20 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
```

**Step 2: Thin out the progress ring stroke**

Replace:

```tsx
              <circle cx="18" cy="18" r="14" fill="none" stroke="hsl(var(--border))" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="14" fill="none"
                stroke={areaColor}
                strokeWidth="3"
```

With:

```tsx
              <circle cx="18" cy="18" r="14" fill="none" stroke="hsl(var(--border))" strokeWidth="2.5" />
              <circle
                cx="18" cy="18" r="14" fill="none"
                stroke={areaColor}
                strokeWidth="2.5"
```

**Step 3: Drop the box shadow on the graph container**

Replace:

```tsx
              <div className="rounded-xl bg-card border border-border overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
```

With:

```tsx
              <div className="rounded-xl bg-card border border-border overflow-hidden">
```

**Step 4: Verify**

Run: `bun run typecheck && bun run lint`
Expected: passes.

Manual: area section headers should look flatter (border instead of drop
shadow), progress ring slightly thinner.

**Step 5: Commit**

```bash
git add components/roadmap/area-section.tsx
git commit -m "style: flatten area section header and progress ring"
```

---

### Task 6: TopicCard — flatten shadow, softer hover

**Files:**
- Modify: `components/roadmap/topic-card.tsx:16-29`

**Step 1: Remove the shadow style, soften hover state and lift**

Replace:

```tsx
    <motion.div
      data-topic-trigger="true"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      className={`p-4 rounded-lg cursor-pointer transition-all border ${
        isCompleted
          ? 'border-green-500/30 bg-green-500/5'
          : 'border-border bg-card hover:border-primary/30'
      }`}
      style={{ boxShadow: 'var(--shadow-sm)' }}
    >
```

With:

```tsx
    <motion.div
      data-topic-trigger="true"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -1 }}
      onClick={onClick}
      className={`p-4 rounded-lg cursor-pointer transition-all border ${
        isCompleted
          ? 'border-green-500/30 bg-green-500/5'
          : 'border-border bg-card hover:border-primary/30 hover:bg-accent/20'
      }`}
    >
```

**Step 2: Verify**

Run: `bun run typecheck && bun run lint`
Expected: passes.

Manual: cards should no longer show a drop shadow at rest; hover shows a
subtle border/background shift with a smaller lift.

**Step 3: Commit**

```bash
git add components/roadmap/topic-card.tsx
git commit -m "style: flatten topic card shadow and soften hover"
```

---

### Task 7: Dependency graph — palette polish

**Files:**
- Modify: `components/roadmap/area-graph.tsx:171-214`

**Step 1: Soften the default (non-completed) node stroke to a hairline**

Replace:

```tsx
              <rect
                x={node?.x ?? 0}
                y={node?.y ?? 0}
                width={nodeW}
                height={nodeH}
                rx={10}
                fill={isCompleted ? 'hsl(142 76% 36% / 0.12)' : 'hsl(var(--card))'}
                stroke={isCompleted ? 'hsl(142 76% 36% / 0.5)' : 'hsl(var(--border))'}
                strokeWidth={isCompleted ? 2 : 1}
                className="hover:stroke-[hsl(var(--primary))] transition-colors"
              />
```

With:

```tsx
              <rect
                x={node?.x ?? 0}
                y={node?.y ?? 0}
                width={nodeW}
                height={nodeH}
                rx={10}
                fill={isCompleted ? 'hsl(142 71% 45% / 0.10)' : 'hsl(var(--card))'}
                stroke={isCompleted ? 'hsl(142 71% 45% / 0.45)' : 'hsl(var(--border))'}
                strokeWidth={isCompleted ? 1.5 : 1}
                strokeOpacity={isCompleted ? 1 : 0.8}
                className="hover:stroke-[hsl(var(--primary))] hover:stroke-opacity-100 transition-colors"
              />
```

**Step 2: Match the completed-state dot/check to the same softened green**

Replace:

```tsx
              {isCompleted && (
                <circle
                  cx={(node?.x ?? 0) + 16}
                  cy={(node?.y ?? 0) + nodeH / 2}
                  r={6}
                  fill="hsl(142 76% 36%)"
                />
              )}
```

With:

```tsx
              {isCompleted && (
                <circle
                  cx={(node?.x ?? 0) + 16}
                  cy={(node?.y ?? 0) + nodeH / 2}
                  r={6}
                  fill="hsl(142 71% 45%)"
                />
              )}
```

And in the completed title-text `fill`, replace `'hsl(142 76% 36%)'` with
`'hsl(142 71% 45%)'` (same line as the circle's original color, used a few
lines below for the `<text>` fill).

**Step 3: Soften the edge/arrowhead opacity**

In the `<defs>` marker polygon, replace `opacity="0.5"` with `opacity="0.4"`.

**Step 4: Verify**

Run: `bun run typecheck && bun run lint`
Expected: passes.

Manual: open an area in graph view — default nodes should read as slightly
lighter/hairline, completed nodes a touch less saturated green, edges a bit
quieter.

**Step 5: Commit**

```bash
git add components/roadmap/area-graph.tsx
git commit -m "style: soften dependency graph node and edge palette"
```

---

### Task 8: SpecializationTrees — align category tab styling

**Files:**
- Modify: `components/roadmap/specialization-trees.tsx:50-101`

**Step 1: Flatten the outer tab strip border/shadow to match Task 5's language**

The tab strip (`className="flex gap-2 overflow-x-auto rounded-xl border border-border bg-card p-2"`)
already uses a hairline border with no shadow — no change needed here.

**Step 2: Soften the active-tab box-shadow**

Replace:

```tsx
              style={{
                borderColor: isActive ? `${color}80` : 'transparent',
                boxShadow: isActive ? `0 8px 26px ${color}18` : 'none',
              }}
```

With:

```tsx
              style={{
                borderColor: isActive ? `${color}80` : 'transparent',
                boxShadow: isActive ? `0 4px 14px ${color}14` : 'none',
              }}
```

**Step 3: Soften the active category panel shadow**

Replace:

```tsx
        style={{
          borderColor: `${activeColor}55`,
          boxShadow: `0 18px 50px ${activeColor}12`,
        }}
```

With:

```tsx
        style={{
          borderColor: `${activeColor}55`,
          boxShadow: `0 8px 24px ${activeColor}0a`,
        }}
```

**Step 4: Verify**

Run: `bun run typecheck && bun run lint`
Expected: passes.

Manual: open Área 3 (Trilhas de Especialização) — the category switcher and
active panel should read flatter, less "glow."

**Step 5: Commit**

```bash
git add components/roadmap/specialization-trees.tsx
git commit -m "style: soften specialization tree shadows"
```

---

### Task 9: Rebuild TopicModal on Radix Dialog

**Files:**
- Modify: `components/roadmap/topic-modal.tsx` (full rewrite)

**Step 1: Replace the entire file**

```tsx
'use client';

import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, ExternalLink, CheckCircle2, Circle, BookOpen, Trophy, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TopicData, CATEGORY_COLORS } from '@/lib/types';

interface TopicModalProps {
  topic: TopicData | null;
  isOpen: boolean;
  onClose: () => void;
  isCompleted: boolean;
  onToggleComplete: (slug: string, completed: boolean) => void;
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)');
    setIsDesktop(mql.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  return isDesktop;
}

export function TopicModal({ topic, isOpen, onClose, isCompleted, onToggleComplete }: TopicModalProps) {
  const isDesktop = useIsDesktop();

  if (!topic) return null;

  const catColor = CATEGORY_COLORS[topic?.category ?? ''] ?? '#06b6d4';

  const panelMotion = isDesktop
    ? {
        initial: { x: '110%', opacity: 0 },
        animate: { x: 0, opacity: 1 },
        exit: { x: '110%', opacity: 0 },
        transition: { type: 'spring' as const, damping: 28, stiffness: 260 },
      }
    : {
        initial: { y: '100%' },
        animate: { y: 0 },
        exit: { y: '100%' },
        transition: { type: 'spring' as const, damping: 32, stiffness: 300 },
      };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              forceMount
              onPointerDownOutside={(e) => {
                const target = e.target as HTMLElement | null;
                if (target?.closest('[data-topic-trigger="true"]')) e.preventDefault();
              }}
              className="fixed z-50 flex flex-col overflow-hidden border border-border bg-card shadow-2xl inset-x-0 bottom-0 max-h-[85vh] rounded-t-2xl md:inset-x-auto md:right-4 md:top-[76px] md:bottom-4 md:left-auto md:w-[440px] md:max-w-[calc(100vw-1.5rem)] md:max-h-none md:rounded-xl"
            >
              <motion.div {...panelMotion} className="flex h-full flex-col">
                {/* Drag handle (mobile only) */}
                <div className="flex justify-center pt-2 pb-0 shrink-0 md:hidden">
                  <div className="h-1 w-10 rounded-full bg-border" />
                </div>

                {/* Cabeçalho */}
                <div className="p-5 border-b border-border shrink-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: `${catColor}20`, color: catColor }}
                        >
                          {topic?.category ?? ''}
                        </span>
                        <span className="text-xs text-muted-foreground">Área {topic?.areaId ?? ''}</span>
                      </div>
                      <Dialog.Title asChild>
                        <h2 className="font-display text-lg font-bold tracking-tight leading-tight">
                          {topic?.title ?? ''}
                        </h2>
                      </Dialog.Title>
                    </div>
                    <Dialog.Close asChild>
                      <button
                        className="p-2 rounded-lg hover:bg-muted transition-colors shrink-0"
                        aria-label="Fechar detalhes"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </Dialog.Close>
                  </div>
                </div>

                {/* Conteúdo */}
                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                  {/* Descrição */}
                  <Dialog.Description asChild>
                    <p className="text-sm text-muted-foreground leading-relaxed">{topic?.description ?? ''}</p>
                  </Dialog.Description>

                  {/* Pré-requisitos */}
                  {(topic?.prerequisites ?? '').length > 0 && (
                    <div className="bg-muted/40 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <ArrowRight className="w-4 h-4 text-primary" />
                        <h3 className="text-sm font-semibold">Pré-requisitos</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">{topic?.prerequisites ?? ''}</p>
                    </div>
                  )}

                  {/* Recursos */}
                  {(topic?.resources?.length ?? 0) > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <BookOpen className="w-4 h-4 text-primary" />
                        <h3 className="text-sm font-semibold">Recursos de Aprendizado</h3>
                      </div>
                      <div className="space-y-2">
                        {(topic?.resources ?? []).map((r: any, i: number) => (
                          <a
                            key={r?.id ?? i}
                            href={r?.url ?? '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors group"
                          >
                            <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                              {i + 1}
                            </span>
                            <span className="text-sm flex-1">{r?.title ?? ''}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Desafio */}
                  {(topic?.challenge ?? '').length > 0 && (
                    <div className="bg-primary/5 border border-primary/10 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Trophy className="w-4 h-4 text-primary" />
                        <h3 className="text-sm font-semibold">Desafio de Conclusão</h3>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{topic?.challenge ?? ''}</p>
                    </div>
                  )}
                </div>

                {/* Rodapé */}
                <div className="p-4 border-t border-border shrink-0">
                  <button
                    onClick={() => onToggleComplete?.(topic?.slug ?? '', !isCompleted)}
                    className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-all ${
                      isCompleted
                        ? 'bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20'
                        : 'bg-primary text-primary-foreground hover:opacity-90'
                    }`}
                  >
                    {isCompleted ? (
                      <><CheckCircle2 className="w-4 h-4" /> Concluído — Clique para Desfazer</>
                    ) : (
                      <><Circle className="w-4 h-4" /> Marcar como Concluído</>
                    )}
                  </button>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
```

Notes on what changed and why:
- `Dialog.Root`/`Portal`/`Overlay`/`Content` replace the manual `pointerdown`
  outside-click listener — Radix gives us backdrop dimming, scroll lock,
  focus trap, and Escape-to-close for free.
- `onPointerDownOutside` preserves the one piece of custom behavior the old
  code had: clicking another `data-topic-trigger` card/node while the panel
  is open switches topics instead of closing-then-reopening.
- `forceMount` + `AnimatePresence` on both `Overlay` and `Content` keeps the
  existing Framer Motion slide animation working with Radix's mount
  lifecycle.
- Mobile (`<md`) is now a bottom sheet (slide up, rounded top corners, capped
  height, drag-handle bar); desktop (`md+`) keeps the original right-side
  panel slide-in.
- `Dialog.Title`/`Dialog.Description` wrap the existing heading/description
  via `asChild` — same DOM output, satisfies Radix's accessibility
  requirement (silences the dev-mode warning about missing title).
- Keyboard access to the *trigger* cards/graph nodes is unchanged (still
  click-only) — out of scope per the approved design doc.

**Step 2: Verify**

Run: `bun run typecheck && bun run lint`
Expected: passes.

Manual, in the dev server:
- Desktop width (≥768px): click a topic card → panel slides in from the
  right with a dimmed backdrop behind it. Press Escape → panel closes.
  Click outside the panel (not on another topic card) → panel closes.
  Click another topic card while the panel is open → panel content switches,
  panel does not flicker closed/reopen.
  Scroll the page behind the panel while it's open → page should not scroll.
- Mobile width (<768px, use browser responsive mode): click a topic card →
  panel slides up from the bottom as a sheet with rounded top corners and a
  drag-handle bar, capped below full height.
- Toggle "Marcar como Concluído" → still works, panel stays open.

**Step 3: Commit**

```bash
git add components/roadmap/topic-modal.tsx
git commit -m "feat: rebuild topic modal on Radix Dialog with mobile bottom sheet"
```

---

### Task 10: Changelog + final validation

**Files:**
- Modify: `CHANGELOG.md`

**Step 1: Add changelog entries**

Under `## Unreleased`, add:

```markdown
- Fixed missing `package.json` scripts (`typecheck`, `test`, `format`,
  `format:check`, `ci`, `db:*`) so `make ci` runs as documented in
  `AGENTS.md`.
- Restyled the roadmap UI toward a flatter, minimal look (hairline borders
  instead of heavy shadows, simplified hero gradient, softened graph
  palette).
- Rebuilt the topic detail panel on `@radix-ui/react-dialog`: real dimmed
  backdrop, background scroll lock, focus trap, Escape-to-close, and a
  mobile bottom-sheet layout (desktop keeps the right-side panel).
```

**Step 2: Run full CI**

Run: `bun run ci`
Expected: lint, typecheck, test, and build all pass.

**Step 3: Manual smoke test checklist**

In the dev server, check:
- [ ] Light theme and dark theme both look correct (header, hero, cards,
      graph, panel)
- [ ] Search with a query that matches nothing shows the empty state
- [ ] Search clear button works
- [ ] All three areas expand/collapse and toggle between graph/list view
- [ ] Graph view horizontal-scrolls on narrow viewports without breaking
      layout
- [ ] Topic panel: open/close, Escape, backdrop click, switching topics
      while open, mark-complete toggle, on both desktop and mobile widths

**Step 4: Commit**

```bash
git add CHANGELOG.md
git commit -m "docs: update changelog for frontend visual refresh"
```

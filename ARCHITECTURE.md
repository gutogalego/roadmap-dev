# 🏗️ Arquitetura do Roadmap Dev

Documentação técnica da arquitetura, design de componentes e decisões arquiteturais.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Stack Tecnológico](#stack-tecnológico)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Fluxo de Dados](#fluxo-de-dados)
- [Componentes](#componentes)
- [Estado & Persistência](#estado--persistência)
- [Performance](#performance)
- [Decisões de Design](#decisões-de-design)

## 📊 Visão Geral

```
┌─────────────────────────────────────────────┐
│          Next.js 14 SSG Static              │
├─────────────────────────────────────────────┤
│  React 18 Components + TypeScript           │
│  Tailwind CSS + Framer Motion               │
├─────────────────────────────────────────────┤
│  localStorage (Browser Progress)            │
│  roadmap.json (Static Data)                 │
└─────────────────────────────────────────────┘
```

### Características Arquiteturais

- **0 Backend** — Tudo é estático e executado no browser
- **0 Database** — Progresso em localStorage
- **0 Auth** — Sem sistema de login/conta
- **SSG** — Gerado em tempo de build
- **Progressive Enhancement** — Funciona sem JS (graceful degradation)

## 🔧 Stack Tecnológico

### Camadas

| Camada | Tecnologia | Versão | Propósito |
|--------|-----------|--------|----------|
| **Framework** | Next.js | 14.2.35 | Routing, SSG, performance |
| **Library** | React | 18.3.1 | Componentes e state |
| **Linguagem** | TypeScript | 5.9.3 | Type safety |
| **Styles** | Tailwind CSS | 3.4.19 | Utility-first CSS |
| **Animações** | Framer Motion | 12.38.0 | Transições suaves |
| **Ícones** | Lucide React | 1.14.0 | SVG icons |
| **Temas** | next-themes | 0.4.6 | Dark/light mode |
| **Toast** | Sonner | 2.0.7 | Notificações |

### Dependências de Dev

- **ESLint** — Linting e qualidade
- **Autoprefixer** — CSS prefixes
- **PostCSS** — Processamento CSS

### Por que essas tecnologias?

- **Next.js** — Build rápido, SSG perfeito para conteúdo estático
- **React** — Ecossistema maduro, comunidade grande
- **TypeScript** — Evita bugs em runtime, melhor DX
- **Tailwind** — Sem CSS customizado, rápido para prototipar
- **Framer Motion** — Animações no React sem baixo nível
- **Sem Backend** — Simplicidade, hosting gratuito (Vercel, Netlify, GitHub Pages)

## 📂 Estrutura de Pastas

```
roadmap-dev/
│
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout + providers
│   ├── page.tsx                  # Página inicial (/)
│   └── globals.css               # Estilos globais
│
├── components/                   # React components
│   ├── roadmap/                  # Core feature components
│   │   ├── roadmap-app.tsx       # Container principal
│   │   ├── header.tsx            # Header com busca/controles
│   │   ├── area-section.tsx      # Seção de uma área
│   │   ├── topic-card.tsx        # Card de tópico (lista)
│   │   ├── topic-modal.tsx       # Sidebar detalhes
│   │   ├── area-graph.tsx        # [FUTURO] Grafo de dependências
│   │   └── specialization-trees.tsx # [FUTURO] Árvore especialização
│   │
│   ├── ui/                       # Base UI components
│   │   └── sonner.tsx            # Toast provider
│   │
│   ├── theme-provider.tsx        # Next-themes wrapper
│   └── chunk-load-error.tsx      # Error boundary
│
├── lib/                          # Utilities & helpers
│   ├── types.ts                  # TypeScript types + colors
│   └── browser-progress.ts       # localStorage API
│
├── data/                         # Static content
│   └── roadmap.json              # Estrutura do roadmap
│
├── public/                       # Static assets
│   ├── favicon.svg
│   └── og-image.png
│
├── docs/                         # Documentação
│   ├── README.md                 # Projeto overview
│   ├── CONTRIBUTING.md           # Guia para contribuidores
│   ├── ARCHITECTURE.md           # Este arquivo
│   └── DATA_SCHEMA.md            # Estrutura de dados
│
└── Config files
    ├── package.json              # Dependências + scripts
    ├── tsconfig.json             # TypeScript config
    ├── next.config.js            # Next.js config
    ├── tailwind.config.ts        # Tailwind config
    ├── postcss.config.js         # PostCSS config
    └── .eslintrc.json            # ESLint config
```

### Convenções de Nomes

- **Componentes** — PascalCase (`TopicCard.tsx`)
- **Arquivos** — kebab-case (`topic-card.tsx`)
- **Funções/Variables** — camelCase (`handleToggleComplete`)
- **Types/Interfaces** — PascalCase (`TopicData`)
- **Constants** — UPPER_SNAKE_CASE (`CATEGORY_COLORS`)

## 🔄 Fluxo de Dados

### Carregamento Inicial

```
1. Next.js renderiza page.tsx
   ↓
2. RoadmapApp carrega roadmap.json
   ↓
3. useEffect carrega progresso de localStorage
   ↓
4. Componentes renderizam com dados + progresso
```

### Interação do Usuário

```
Usuário clica em TopicCard
   ↓
handleTopicClick dispara
   ↓
setSelectedTopic + setIsModalOpen
   ↓
TopicModal renderiza sidebar
   ↓
Usuário marca como concluído
   ↓
handleToggleComplete dispara
   ↓
setProgress + saveBrowserProgress
   ↓
localStorage atualizado
   ↓
Header mostra progresso atualizado
```

### Busca em Tempo Real

```
Usuário digita na search
   ↓
onChange dispara setSearchQuery
   ↓
RoadmapApp filtra áreas/tópicos
   ↓
AreaSection renderiza apenas tópicos que matcham
```

## 🧩 Componentes

### Hierarquia de Componentes

```
<RootLayout>                    # layout.tsx
  └─ <ThemeProvider>
      └─ <RoadmapApp>          # Main container
          ├─ <Header>          # Search + export + theme toggle
          ├─ Hero Section      # Título + stats
          └─ <AreaSection>[] 
              └─ <TopicCard>[] 
                  └─ <TopicModal>  # Sidebar aberta quando clicado
```

### Descrição de Componentes

#### `RoadmapApp` (roadmap-app.tsx)

**Responsabilidade:** Container principal, gerencia estado global

```typescript
// State
const [progress, setProgress] = useState<ProgressMap>({});
const [selectedTopic, setSelectedTopic] = useState<TopicData | null>(null);
const [searchQuery, setSearchQuery] = useState('');

// Handlers
handleTopicClick(topic) // Abre modal
handleToggleComplete(slug, completed) // Marca concluído
```

**O que renderiza:**
- Header com busca
- Hero section com stats
- AreaSection para cada área

#### `Header` (header.tsx)

**Responsabilidade:** Controles de topo (busca, progresso, temas)

**Props:**
- `onSearch` — Callback busca
- `searchQuery` — String de busca atual
- `completedCount` / `totalCount` — Stats
- `areas` / `progress` — Dados para export

**Features:**
- Search input com placeholder
- Progress bar visual
- Botão export progresso
- Theme toggle (light/dark)
- Menu mobile

#### `AreaSection` (area-section.tsx)

**Responsabilidade:** Renderiza tópicos de uma área

**Props:**
- `area` — AreaData
- `progress` — ProgressMap
- `onTopicClick` — Callback
- `searchQuery` — Para filtrar

**Renderiza:**
- Título + descrição da área
- Grid de TopicCards
- Filtra por search query

#### `TopicCard` (topic-card.tsx)

**Responsabilidade:** Card individual clicável

**Props:**
- `topic` — TopicData
- `isCompleted` — boolean
- `onClick` — Callback

**Elementos:**
- Ícone concluído/não concluído
- Badge categoria com cor
- Título + descrição (2 linhas)
- Contador de recursos

#### `TopicModal` (topic-modal.tsx)

**Responsabilidade:** Sidebar lateral com detalhes

**Props:**
- `topic` — TopicData (null = fechado)
- `isOpen` — boolean
- `isCompleted` — boolean
- `onClose` — Callback
- `onToggleComplete` — Callback

**Renderiza:**
- Cabeçalho com categoria + área
- Descrição completa
- Pré-requisitos
- Recursos com links
- Botão completar/desmarcar

**Comportamento:**
- Animação slide-in/out
- Fecha ao clicar fora
- Fecha com ESC (implementar!)
- Modal fixa no lado direito (desktop) ou tela cheia (mobile)

#### `ThemeProvider` (theme-provider.tsx)

**Wrapper de `next-themes`**

- Detecta preferência do SO
- Persiste escolha em localStorage
- Fornece `useTheme()` hook

### Componentes Futuros

#### `AreaGraph` (area-graph.tsx)

**Objetivo:** Visualizar grafo de dependências

**Tecnologia sugerida:** D3.js ou React Flow

```
Tópico A
    ↓
  pré-req
    ↓
Tópico B → Tópico C
```

#### `SpecializationTrees` (specialization-trees.tsx)

**Objetivo:** Visualizar árvore de especialização (Área 3)

---

## 💾 Estado & Persistência

### State Management

Usando apenas **React Hooks** (sem Redux/Zustand):

```typescript
// RoadmapApp.tsx
const [progress, setProgress] = useState<ProgressMap>({});
const [selectedTopic, setSelectedTopic] = useState<TopicData | null>(null);
const [searchQuery, setSearchQuery] = useState('');
```

**Por que?**
- Aplicação simples, state flat
- Não há prop drilling profundo
- Context API se crescer

### localStorage API

**Arquivo:** `lib/browser-progress.ts`

```typescript
// Salvar progresso
saveBrowserProgress(progress: ProgressMap): void

// Carregar progresso
loadBrowserProgress(): ProgressMap

// Limpar tudo
clearBrowserProgress(): void
```

**Implementação:**
```typescript
const STORAGE_KEY = 'se-roadmap-progress';

export function saveBrowserProgress(progress: ProgressMap) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function loadBrowserProgress(): ProgressMap {
  if (typeof window === 'undefined') return {};
  
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    console.error('Falha ao carregar progresso', e);
    return {};
  }
}
```

**Estrutura de Dados:**
```json
{
  "computer-setup": true,
  "command-line": true,
  "git-github": false,
  ...
}
```

### Export de Progresso

**Header.tsx → handleExport()**

Gera JSON com:
- Timestamp do export
- Stats totais (total, completo, %)
- Todos os tópicos com status
- Estrutura das áreas

**Formato:**
```json
{
  "exportedAt": "2024-01-15T10:30:00Z",
  "totalTopics": 75,
  "completedTopics": 23,
  "progressPercentage": 30,
  "areas": [...]
}
```

---

## ⚡ Performance

### Otimizações Implementadas

1. **SSG Estático**
   - Roadmap é built-time, não runtime
   - HTML + JSON são servidos via CDN
   - Tempo de carregamento ~100ms

2. **Next.js Image Optimization**
   - Imagens otimizadas automaticamente
   - Format moderno (AVIF)

3. **Code Splitting**
   - Cada rota é um bundle separado

### Otimizações Possíveis

1. **Lazy Loading de Componentes**
   ```typescript
   const TopicModal = dynamic(() => import('./topic-modal'), {
     loading: () => <div>Carregando...</div>
   });
   ```

2. **Memoização de Componentes**
   ```typescript
   export const TopicCard = React.memo(TopicCardComponent);
   ```

3. **useCallback para Callbacks**
   ```typescript
   const handleToggle = useCallback((slug) => {
     // ...
   }, []);
   ```

### Metrics

**Target:**
- FCP (First Contentful Paint) < 1s
- LCP (Largest Contentful Paint) < 2.5s
- CLS (Cumulative Layout Shift) < 0.1
- TTI (Time to Interactive) < 3s

---

## 🎨 Design System

### Cores

Definidas em `lib/types.ts`:

```typescript
export const CATEGORY_COLORS: Record<string, string> = {
  'Fundamentos': '#06b6d4',   // Cyan
  'Linguagens': '#8b5cf6',    // Purple
  'Ferramentas': '#f59e0b',   // Amber
  'Web': '#ec4899',           // Pink
  'Sistemas': '#ef4444',      // Red
  'Dados': '#10b981',         // Green
  'Qualidade': '#6366f1',     // Indigo
  'Teoria': '#3b82f6',        // Blue
  'Matemática': '#a855f7',    // Violet
  'Backend': '#f97316',       // Orange
  'Frontend': '#06b6d4',      // Cyan
  'Ops': '#22c55e',          // Lime
};
```

**Aplicação:**
```tsx
const catColor = CATEGORY_COLORS[topic.category];
<span style={{ backgroundColor: `${catColor}15`, color: catColor }}>
  {topic.category}
</span>
```

### Tipografia

**Fonts Google:**
- `DM Sans` — Corpo (--font-sans)
- `Plus Jakarta Sans` — Display/titles (--font-display)
- `JetBrains Mono` — Monospace/código (--font-mono)

### Espaciamento

Usa escala Tailwind:
- `p-2` = 0.5rem (8px)
- `p-4` = 1rem (16px)
- `gap-3` = 0.75rem (12px)

### Breakpoints

```
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

---

## 🔑 Decisões de Design

### 1. Por que No Backend?

**Benefícios:**
- ✅ Hosting grátis (Vercel, Netlify, GitHub Pages)
- ✅ Sem gerenciar servidor/database
- ✅ GDPR compliant (sem dados no servidor)
- ✅ Performance máxima (SSG)
- ✅ Escalabilidade infinita

**Tradeoff:**
- ❌ Sem sincronização entre dispositivos
- ❌ Sem suporte a múltiplos navegadores
- ❌ Dados perdidos ao limpar localStorage

**Será mantido porque:**
Simplicidade é o principal valor. Se evoluir, é possível adicionar backend depois com migração de dados.

### 2. Por que SSG em vez de SSR/ISR?

**SSG (Static Site Generation):**
- Build-time: Roadmap é renderizado durante build
- Output: HTML estático + assets
- Serve via CDN
- ⚡ Rápido demais

**SSR (Server-Side Rendering):**
- Request-time: Renderiza a cada request
- Mais complexo, mais caro
- Desnecessário aqui (conteúdo não muda frequentemente)

**Decisão:** SSG é perfeito para roadmap + localStorage.

### 3. Por que React + Tailwind?

**React:**
- Component model
- State management simples
- Comunidade grande
- Bom para interatividade (modal, search, temas)

**Tailwind:**
- Não precisa escrever CSS customizado
- Consistência visual automática
- Prototipagem rápida
- Pequeno bundle (com PurgeCSS)

### 4. Sem i18n por Enquanto?

**Razão:** MVP. Se comunidade cresce, adicionar é direto.

**Como adicionar no futuro:**
1. Adicionar `next-i18next`
2. Extrair strings hardcoded
3. Traduzir conteúdo em `roadmap.json`
4. Adicionar seletor de idioma

---

## 📚 Recursos Externos

- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Framer Motion](https://www.framer.com/motion/)

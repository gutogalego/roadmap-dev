# 🗺️ roadmap-dev

> Uma trilha interativa e completa de **Engenharia de Software** — do zero até especialização — com grafos de dependência, recursos curados e acompanhamento de progresso em tempo real.

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-18.3-blue)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4)](https://tailwindcss.com)
[![License](https://img.shields.io/badge/License-MIT-green)](#licença)

## ✨ Características

- 🎯 **Roadmap Estruturado** — Trilha completa de aprendizado em 3 áreas
- 📊 **Grafo de Dependências** — Visualize pré-requisitos e tópicos desbloqueados
- 💾 **Sem Backend** — Progresso salvo localmente em `localStorage`
- 🎨 **Design Responsivo** — Funciona perfeitamente em mobile, tablet e desktop
- 🌙 **Dark Mode** — Tema claro/escuro com suporte a preferências do SO
- ⚡ **Performático** — Estático, rápido e sem dependências de servidor
- 🔍 **Busca em Tempo Real** — Encontre tópicos instantaneamente
- 📥 **Exportar Progresso** — Baixe seu progresso em JSON

## 📖 Seções do Roadmap

| Área | Descrição | Tópicos |
|------|-----------|---------|
| **Fundamentos Obrigatórios** | Tudo 100% necessário para se tornar dev. Do setup até estar pronto para o mercado | ~15 |
| **Especialização Profunda** | Linguagens, frameworks, ferramentas. Escolha seu caminho | ~40 |
| **Especialistas** | Backend, Frontend, DevOps. Domine sua especialização | ~20+ |

## 🚀 Quick Start

### Requisitos

- **Node.js** 20 ou superior
- **Bun** 1.3.1 ou superior ([Instalar Bun](https://bun.sh))

### Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-username/roadmap-dev.git
cd roadmap-dev

# Instale as dependências
bun install
```

### Desenvolvimento

```bash
# Inicie o servidor de dev
bun run dev
```

Abra [http://localhost:3000](http://localhost:3000) no seu navegador.

### Build & Deploy

```bash
# Build para produção
bun run build

# Inicie o servidor de produção
bun run start

# Rode linter
bun run lint
```

## 📂 Estrutura do Projeto

```
roadmap-dev/
├── app/                      # Next.js app directory
│   ├── layout.tsx            # Layout raiz com providers
│   ├── page.tsx              # Página principal
│   └── globals.css           # Estilos globais
├── components/
│   ├── roadmap/              # Componentes principais
│   │   ├── roadmap-app.tsx   # App container
│   │   ├── header.tsx        # Header com busca e controles
│   │   ├── area-section.tsx  # Seção de uma área
│   │   ├── topic-card.tsx    # Card individual do tópico
│   │   ├── topic-modal.tsx   # Sidebar com detalhes
│   │   ├── area-graph.tsx    # Visualização de grafo (futura)
│   │   └── specialization-trees.tsx # Árvore de especialização
│   ├── ui/                   # Componentes UI base
│   └── theme-provider.tsx    # Provider de tema (dark/light)
├── lib/
│   ├── types.ts              # Tipos TypeScript
│   └── browser-progress.ts   # Funções de localStorage
├── data/
│   └── roadmap.json          # Conteúdo estático do roadmap
├── public/                   # Assets estáticos
├── README.md                 # Este arquivo
├── CONTRIBUTING.md           # Guia para contribuidores
├── ARCHITECTURE.md           # Documentação de arquitetura
└── package.json              # Dependências
```

## 🏗️ Arquitetura

### Stack Tecnológico

| Camada | Tecnologia | Propósito |
|--------|-----------|----------|
| **Framework** | Next.js 14 | SSG estático, routing, performance |
| **UI** | React 18 | Componentes interativos |
| **Linguagem** | TypeScript | Type safety e developer experience |
| **Estilo** | Tailwind CSS | Utility-first CSS |
| **Animações** | Framer Motion | Transições suaves |
| **UI Components** | Lucide React | Ícones consistentes |
| **Temas** | next-themes | Dark/light mode |
| **Notificações** | Sonner | Toast notifications |

### Fluxo de Dados

```
roadmap.json (dados estáticos)
    ↓
RoadmapApp (state: progress, search, modal)
    ↓
├── Header (busca, progresso, export)
└── AreaSection
    └── TopicCard[] (lista de tópicos)
        └── TopicModal (detalhes sidebar)
            
localStorage (sincronizado em tempo real)
```

## 📋 Como Adicionar Novos Tópicos

Veja [CONTRIBUTING.md](CONTRIBUTING.md) para instruções detalhadas sobre como:
- Adicionar um novo tópico
- Estruturar pré-requisitos e dependências
- Validar dados

## 🔍 Para Saber Mais

- [📊 Schema de Dados](DATA_SCHEMA.md) — Estrutura completa do `roadmap.json`
- [🏗️ Arquitetura](ARCHITECTURE.md) — Visão técnica do projeto
- [🤝 Contribuindo](CONTRIBUTING.md) — Guia passo a passo para contribuidores

## 🐛 Reportar Issues

Encontrou um bug? [Abra uma issue](https://github.com/seu-username/roadmap-dev/issues) descrevendo:
1. O que você esperava que acontecesse
2. O que realmente aconteceu
3. Como reproduzir o problema
4. Seu navegador/SO

## 🤝 Contribuindo

Contribuições são bem-vindas! Leia [CONTRIBUTING.md](CONTRIBUTING.md) para:
- Guidelines de código
- Processo de PR
- Configuração de dev
- Checklist antes de submeter

## 📜 Licença

MIT © 2026. Veja [LICENSE](LICENSE) para mais detalhes.

## 🙏 Agradecimentos

- Inspirado em roadmaps da comunidade dev
- Ícones por [Lucide React](https://lucide.dev)
- Animações por [Framer Motion](https://www.framer.com/motion)

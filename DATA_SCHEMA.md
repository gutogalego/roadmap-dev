# 📊 Schema de Dados - roadmap.json

Documentação completa da estrutura de dados do roadmap, tipos, e como estender.

## 📋 Índice

- [Estrutura Geral](#estrutura-geral)
- [Tipos TypeScript](#tipos-typescript)
- [Exemplo Completo](#exemplo-completo)
- [Adicionando Tópicos](#adicionando-tópicos)
- [Validação](#validação)
- [Boas Práticas](#boas-práticas)

## 🏗️ Estrutura Geral

`data/roadmap.json` é um array de **Areas**.

```json
[
  {
    "id": 1,
    "title": "Fundamentos Obrigatórios para Devs",
    "description": "...",
    "sortOrder": 1,
    "topics": [...]
  },
  {
    "id": 2,
    "title": "Especialização Profunda",
    "description": "...",
    "sortOrder": 2,
    "topics": [...]
  },
  {
    "id": 3,
    "title": "Especialistas",
    "description": "...",
    "sortOrder": 3,
    "topics": [...]
  }
]
```

---

## 📝 Tipos TypeScript

Definidos em `lib/types.ts`:

### `AreaData`

```typescript
interface AreaData {
  id: number;                    // 1, 2, 3
  title: string;                 // "Fundamentos Obrigatórios"
  description: string;           // Descrição da área
  sortOrder: number;             // Ordem de exibição
  topics: TopicData[];          // Array de tópicos
}
```

### `TopicData`

```typescript
interface TopicData {
  id: string;                    // UUID único: "cmotvk0eg000106u4hygdce66"
  slug: string;                  // URL-friendly: "computer-setup"
  title: string;                 // "Setup do Computador"
  description: string;           // Descrição detalhada
  category: string;              // "Fundamentos", "Frontend", etc
  areaId: number;               // Qual área (1, 2, 3)
  sortOrder: number;            // Ordem dentro da área
  prerequisites: string;         // Pré-requisitos em texto
  challenge: string;             // Desafio prático
  resources: ResourceData[];    // Links de aprendizado
  dependsOn: DependencyData[];  // Tópicos que precisa antes
  dependedBy: DependencyData[]; // Tópicos que dependem deste
}
```

### `ResourceData`

```typescript
interface ResourceData {
  id: string;                    // "computer-setup-res-0"
  title: string;                 // "MIT Missing Semester"
  url: string;                   // "https://missing.csail.mit.edu/"
  topicId: string;              // ID do tópico (redundante, para referência)
  sortOrder: number;            // Ordem de exibição
}
```

### `DependencyData`

```typescript
interface DependencyData {
  id: string;                    // "command-line--computer-setup"
  dependentId: string;          // ID do tópico dependente
  prerequisiteId: string;        // ID do pré-requisito
}
```

### `ProgressMap`

```typescript
interface ProgressMap {
  [topicSlug: string]: boolean; // "computer-setup": true, "git-github": false
}
```

---

## 📋 Exemplo Completo

### Um Tópico Completo

```json
{
  "id": "cmotvk0eg000106u4hygdce66",
  "slug": "computer-setup",
  "title": "Setup do Computador & Ambiente de Dev",
  "description": "Antes de escrever qualquer código, você precisa de um ambiente de desenvolvimento configurado corretamente: um sistema operacional que você entende, um editor de código e familiaridade com o sistema de arquivos. Este é literalmente o primeiro passo.",
  "category": "Fundamentos",
  "areaId": 1,
  "sortOrder": 1,
  "challenge": "Instale o VS Code (ou seu editor de preferência). Crie uma pasta de projeto. Abra-a no editor. Crie um arquivo chamado hello.txt, salve e localize-o no explorador de arquivos do seu SO.",
  "prerequisites": "Nenhum — ponto de partida absoluto.",
  "resources": [
    {
      "id": "computer-setup-res-0",
      "title": "MIT Missing Semester of Your CS Education",
      "url": "https://missing.csail.mit.edu/",
      "topicId": "cmotvk0eg000106u4hygdce66",
      "sortOrder": 1
    },
    {
      "id": "computer-setup-res-1",
      "title": "Visual Studio Code — Docs Oficiais",
      "url": "https://code.visualstudio.com/docs",
      "topicId": "cmotvk0eg000106u4hygdce66",
      "sortOrder": 2
    }
  ],
  "dependsOn": [],
  "dependedBy": [
    {
      "id": "command-line--computer-setup",
      "dependentId": "cmotvk0el000306u4gzbhr3bp",
      "prerequisiteId": "cmotvk0eg000106u4hygdce66"
    }
  ]
}
```

### Tópico com Dependências

```json
{
  "id": "cmotvk0el000306u4gzbhr3bp",
  "slug": "command-line",
  "title": "Linha de Comando & Terminal",
  "description": "O CLI é uma interface baseada em texto para executar programas, gerenciar arquivos e interagir com o sistema operacional.",
  "category": "Fundamentos",
  "areaId": 1,
  "sortOrder": 2,
  "challenge": "Crie uma estrutura de diretórios aninhados inteiramente pelo terminal (mkdir -p).",
  "prerequisites": "Setup do Computador & Ambiente de Dev",
  "resources": [
    {
      "id": "command-line-res-0",
      "title": "MIT Missing Semester — The Shell",
      "url": "https://missing.csail.mit.edu/2020/course-shell/",
      "topicId": "cmotvk0el000306u4gzbhr3bp",
      "sortOrder": 1
    }
  ],
  "dependsOn": [
    {
      "id": "command-line--computer-setup",
      "dependentId": "cmotvk0el000306u4gzbhr3bp",
      "prerequisiteId": "cmotvk0eg000106u4hygdce66"
    }
  ],
  "dependedBy": [
    {
      "id": "git-github--command-line",
      "dependentId": "cmotvk0en000506u4b9m8cwal",
      "prerequisiteId": "cmotvk0el000306u4gzbhr3bp"
    },
    {
      "id": "programming-fundamentals--command-line",
      "dependentId": "cmotvk0eq000706u4bg7tj8gj",
      "prerequisiteId": "cmotvk0el000306u4gzbhr3bp"
    }
  ]
}
```

---

## 🆕 Adicionando Tópicos

### Checklist

- [ ] Crie um `id` único (pode usar gerador UUID ou pattern)
- [ ] Defina um `slug` em kebab-case (será usado em URLs/localStorage)
- [ ] Escolha `category` existente ou crie uma nova
- [ ] Defina `areaId` correto (1, 2, ou 3)
- [ ] Ordene com `sortOrder` único dentro da área
- [ ] Adicione 2-5 recursos de qualidade
- [ ] Defina `dependsOn` se tem pré-requisitos
- [ ] Valide o JSON
- [ ] Teste localmente

### Geração de ID

Opções:

**1. Usar UUID v4**
```bash
node -e "console.log(require('crypto').randomUUID())"
# Resultado: 550e8400-e29b-41d4-a716-446655440000
```

**2. Padrão Simples (usando cuid)**
```javascript
// Em um script rápido
import { cuid } from 'cuid';
console.log(cuid()); // c1234567890a1234567890a1
```

**3. Pattern Baseado em Slug**
```
computer-setup → cmotvk0eg000106u4hygdce66
// Usando: timestamp + área + slug hash
```

### Slug - Padrão

```
Bom:
- computer-setup
- git-github
- react-fundamentals
- typescript-types
- database-sql

Ruim:
- Computer Setup
- gitHub
- ReactFundamentals
- typescript_types
- db-sql
```

### Categories Existentes

**Área 1 (Fundamentos):**
- Fundamentos
- Linguagens
- Ferramentas
- Web
- Sistemas
- Dados
- Qualidade
- Teoria
- Matemática

**Área 2-3 (Especialização):**
- Backend
- Frontend
- Ops
- (Crie outras conforme necessário)

### Cores de Categoria

Se criar categoria nova, adicione em `lib/types.ts`:

```typescript
export const CATEGORY_COLORS: Record<string, string> = {
  // ... cores existentes
  'MinhaCat': '#06b6d4', // Adicione aqui
};
```

**Cores Disponíveis:**
```
#06b6d4 - Cyan
#8b5cf6 - Purple
#f59e0b - Amber
#ec4899 - Pink
#ef4444 - Red
#10b981 - Green
#6366f1 - Indigo
#3b82f6 - Blue
#a855f7 - Violet
#f97316 - Orange
#22c55e - Lime
```

### Exemplo: Adicionando "React Fundamentals"

```json
{
  "id": "cmuv2d0eg000206u4zxxdce99",
  "slug": "react-fundamentals",
  "title": "React — Fundamentos",
  "description": "React é a biblioteca mais popular para construir interfaces de usuário interativas com JavaScript. Aprenda componentes, hooks, state management e o virtual DOM.",
  "category": "Frontend",
  "areaId": 2,
  "sortOrder": 15,
  "challenge": "Crie um contador usando useState. Crie um componente que lista itens com map(). Implemente um form controlado. Use useEffect para chamar uma API.",
  "prerequisites": "JavaScript Avançado e Programação Orientada a Objetos. Recomendado: HTML5 & CSS3 profundo.",
  "resources": [
    {
      "id": "react-fundamentals-res-0",
      "title": "React Official Docs",
      "url": "https://react.dev/learn",
      "topicId": "cmuv2d0eg000206u4zxxdce99",
      "sortOrder": 1
    },
    {
      "id": "react-fundamentals-res-1",
      "title": "React Tutorial — Tic Tac Toe",
      "url": "https://react.dev/learn/tutorial-tic-tac-toe",
      "topicId": "cmuv2d0eg000206u4zxxdce99",
      "sortOrder": 2
    },
    {
      "id": "react-fundamentals-res-2",
      "title": "The Complete JavaScript Course (Udemy)",
      "url": "https://www.udemy.com/course/the-complete-javascript-course-2024/",
      "topicId": "cmuv2d0eg000206u4zxxdce99",
      "sortOrder": 3
    }
  ],
  "dependsOn": [
    {
      "id": "react-fundamentals--javascript-advanced",
      "dependentId": "cmuv2d0eg000206u4zxxdce99",
      "prerequisiteId": "cmotvk0et000906u4example01"
    },
    {
      "id": "react-fundamentals--html-css",
      "dependentId": "cmuv2d0eg000206u4zxxdce99",
      "prerequisiteId": "cmotvk0eq000706u4example02"
    }
  ],
  "dependedBy": [
    {
      "id": "next-js--react-fundamentals",
      "dependentId": "cmuv2d1eg000306u4yyydce88",
      "prerequisiteId": "cmuv2d0eg000206u4zxxdce99"
    },
    {
      "id": "react-hooks--react-fundamentals",
      "dependentId": "cmuv2d2eg000406u4zzzace77",
      "prerequisiteId": "cmuv2d0eg000206u4zxxdce99"
    }
  ]
}
```

---

## ✅ Validação

### Manual - Verificar Sintaxe JSON

```bash
# macOS/Linux
cat data/roadmap.json | jq . > /dev/null && echo "JSON válido"

# Windows PowerShell
Get-Content data/roadmap.json | ConvertFrom-Json -ErrorAction Stop
```

### Validação Programática (com Zod)

```typescript
import { z } from 'zod';

const ResourceSchema = z.object({
  id: z.string(),
  title: z.string(),
  url: z.string().url(),
  topicId: z.string(),
  sortOrder: z.number().positive(),
});

const DependencySchema = z.object({
  id: z.string(),
  dependentId: z.string(),
  prerequisiteId: z.string(),
});

const TopicSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/), // kebab-case
  title: z.string().min(5),
  description: z.string().min(10),
  category: z.string(),
  areaId: z.number().min(1).max(3),
  sortOrder: z.number().positive(),
  prerequisites: z.string(),
  challenge: z.string(),
  resources: z.array(ResourceSchema),
  dependsOn: z.array(DependencySchema),
  dependedBy: z.array(DependencySchema),
});

const AreaSchema = z.object({
  id: z.number().min(1).max(3),
  title: z.string(),
  description: z.string(),
  sortOrder: z.number().positive(),
  topics: z.array(TopicSchema),
});

const RoadmapSchema = z.array(AreaSchema);

// Usar
try {
  RoadmapSchema.parse(roadmapData);
  console.log('Roadmap válido! ✅');
} catch (error) {
  console.error('Roadmap inválido:', error.errors);
}
```

### Checks de Integridade

```bash
# 1. Verificar slugs únicos
jq '[.[] | .topics[].slug]' data/roadmap.json | jq -s 'group_by(.) | map(select(length > 1))'

# 2. Verificar IDs únicos
jq '[.[] | .topics[].id]' data/roadmap.json | jq -s 'group_by(.) | map(select(length > 1))'

# 3. Verificar dependências circular (difícil em bash, melhor em script)
```

---

## 🎯 Boas Práticas

### ✅ Faça

- ✅ Use slugs descritivos e imutáveis
- ✅ Adicione mínimo 3 recursos por tópico
- ✅ Ordene recursos por qualidade/importância
- ✅ Defina dependências reais (não superestimar)
- ✅ Descreva desafios práticos concretos
- ✅ Use URLs oficiais/confiáveis para recursos
- ✅ Valide JSON antes de commitar
- ✅ Mantenha descrições <200 caracteres

### ❌ Não Faça

- ❌ Usar IDs sequenciais (1, 2, 3)
- ❌ Slugs em CamelCase ou com espaços
- ❌ UUIDs muito longos ou aleatórios
- ❌ Links para Medium/dev.to obscuros
- ❌ Descrições vagas ("aprender frontend")
- ❌ Ciclos de dependência (A → B → A)
- ❌ Recursos duplicados ou mortos
- ❌ Misturar idiomas (PT-BR apenas por enquanto)

### Nomes Descritivos

```
Bom:
- "Fundamentos de OOP — Classes e Herança"
- "Git & GitHub — Versionamento e Colaboração"
- "React Hooks — useState, useEffect, useContext"

Ruim:
- "OOP"
- "Git"
- "React"
```

### Recursos de Qualidade

**Priorizar:**
1. Documentação oficial (React, Node, MDN)
2. Cursos renomados (Coursera, MIT, freeCodeCamp)
3. Livros clássicos (CLRS, K&R)
4. Artigos técnicos de especialistas

**Evitar:**
- ❌ Vídeos aleatórios do YouTube
- ❌ Medium posts desconhecidos
- ❌ Reddit discussions
- ❌ Medium links que exigem login
- ❌ Paywall (exceto livros conhecidos)

### Desafios Práticos

Devem ser:
- Específicos e mensuráveis
- Realizáveis em 2-4 horas
- Sem dependências externas complicadas
- Com senso de progresso claro

```
Bom:
"Crie um TODO list em React com:
1. Adicionar itens
2. Marcar como completo
3. Deletar itens
4. Persistir em localStorage"

Ruim:
"Aprenda React"
```

---

## 📈 Evolução de Dados

### Futuros Campos Possíveis

```typescript
// Tempo estimado de conclusão
estimatedHours?: number;

// Dificuldade (beginner, intermediate, advanced)
difficulty?: 'beginner' | 'intermediate' | 'advanced';

// Tags para filtrar
tags?: string[];

// Autor/contribuidor original
author?: string;

// Data de criação/atualização
createdAt?: string;
updatedAt?: string;

// Conteúdo multimídia
videos?: VideoData[];
exercises?: ExerciseData[];
```

### Como Estender

1. **Adicione campo ao JSON:** `"newField": value`
2. **Atualize Type em TypeScript:** `newField?: Type;`
3. **Use em componentes:** `topic.newField`
4. **Mantenha backward compatibility**

---

## 🔍 Debugging de Dados

### Inspect Roadmap Localmente

```typescript
// No console do navegador
import roadmapData from '@/data/roadmap.json';

// Ver área
roadmapData[0];

// Ver tópico específico
roadmapData[0].topics.find(t => t.slug === 'computer-setup');

// Ver todas as dependências de um tópico
const topic = roadmapData[0].topics[0];
console.log('Dependências:', topic.dependsOn);
console.log('Dependentes:', topic.dependedBy);

// Buscar ciclos (se implementado futuramente)
function findCycles(roadmap) {
  // ... lógica
}
```

### Validar Integridade

```javascript
// Verificar dependências órfãs
function findOrphanDependencies(roadmap) {
  const allSlugs = new Set();
  roadmap.forEach(area => {
    area.topics.forEach(topic => {
      allSlugs.add(topic.id);
    });
  });
  
  const orphans = [];
  roadmap.forEach(area => {
    area.topics.forEach(topic => {
      topic.dependsOn?.forEach(dep => {
        if (!allSlugs.has(dep.prerequisiteId)) {
          orphans.push(dep);
        }
      });
    });
  });
  
  return orphans;
}
```

---

## 📚 Referências

- [JSON Schema Documentation](https://json-schema.org/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Zod Validation Library](https://zod.dev/)
- [jq JSON Query Tool](https://stedolan.github.io/jq/)

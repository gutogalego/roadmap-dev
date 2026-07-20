export interface TopicData {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  areaId: number;
  sortOrder: number;
  prerequisites: string;
  challenge: string;
  resources: ResourceData[];
  dependsOn: DependencyData[];
  dependedBy: DependencyData[];
}

export interface ResourceData {
  id: string;
  title: string;
  url: string;
  sortOrder: number;
}

export interface DependencyData {
  id: string;
  dependentId: string;
  prerequisiteId: string;
}

export interface AreaData {
  id: number;
  title: string;
  description: string;
  sortOrder: number;
  topics: TopicData[];
}

export interface ProgressMap {
  [topicSlug: string]: boolean;
}

export type TopicStatus = 'completed' | 'available' | 'locked';

export function getTopicStatus(
  topic: TopicData,
  progress: ProgressMap,
  topicsById: Map<string, TopicData>
): TopicStatus {
  if (progress?.[topic?.slug ?? '']) return 'completed';
  const deps = topic?.dependsOn ?? [];
  const allPrereqsDone = deps.every((d: DependencyData) => {
    const prereq = topicsById.get(d?.prerequisiteId ?? '');
    if (!prereq) return true;
    return progress?.[prereq?.slug ?? ''] === true;
  });
  return allPrereqsDone ? 'available' : 'locked';
}

export const AREA_COLORS: Record<number, string> = {
  1: '#06b6d4',
  2: '#8b5cf6',
  3: '#f59e0b',
};

export const CATEGORY_COLORS: Record<string, string> = {
  // Area 1 & 2 categories (Portuguese)
  'Fundamentos': '#06b6d4',
  'Linguagens': '#8b5cf6',
  'Ferramentas': '#f59e0b',
  'Web': '#ec4899',
  'Sistemas': '#ef4444',
  'Dados': '#10b981',
  'Qualidade': '#6366f1',
  'Teoria': '#3b82f6',
  'Matemática': '#a855f7',
  // Area 3 specialization categories
  'Backend': '#f97316',
  'Frontend': '#06b6d4',
  'Ops': '#22c55e',
};

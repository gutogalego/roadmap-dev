'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GitBranch, Monitor, Server, TerminalSquare } from 'lucide-react';
import { CATEGORY_COLORS, ProgressMap, TopicData } from '@/lib/types';
import { AreaGraph } from './area-graph';

interface SpecializationTreesProps {
  topics: TopicData[];
  progress: ProgressMap;
  lockedMap?: ProgressMap;
  onTopicClick: (topic: TopicData) => void;
}

const CATEGORY_ICONS: Record<string, any> = {
  Backend: Server,
  Frontend: Monitor,
  Ops: TerminalSquare,
};

export function SpecializationTrees({ topics, progress, lockedMap, onTopicClick }: SpecializationTreesProps) {
  const groups = useMemo(() => {
    const next = new Map<string, TopicData[]>();

    for (const topic of topics ?? []) {
      const category = topic?.category ?? 'Especialização';
      next.set(category, [...(next.get(category) ?? []), topic]);
    }

    return [...next.entries()];
  }, [topics]);

  const [activeCategory, setActiveCategory] = useState(groups[0]?.[0] ?? '');

  useEffect(() => {
    if (groups.length === 0) return;
    if (!groups.some(([category]) => category === activeCategory)) {
      setActiveCategory(groups[0]?.[0] ?? '');
    }
  }, [activeCategory, groups]);

  const activeGroup = groups.find(([category]) => category === activeCategory) ?? groups[0];

  if (!activeGroup) return null;

  const [category, categoryTopics] = activeGroup;
  const activeColor = CATEGORY_COLORS[category] ?? '#06b6d4';
  const activeCompleted = categoryTopics.filter((topic) => progress?.[topic?.slug ?? '']).length;
  const activePct = categoryTopics.length > 0 ? Math.round((activeCompleted / categoryTopics.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {groups.map(([groupCategory, groupTopics]) => {
          const isActive = groupCategory === activeCategory;
          const color = CATEGORY_COLORS[groupCategory] ?? '#06b6d4';
          const Icon = CATEGORY_ICONS[groupCategory] ?? GitBranch;
          const completed = groupTopics.filter((topic) => progress?.[topic?.slug ?? '']).length;
          const pct = groupTopics.length > 0 ? (completed / groupTopics.length) * 100 : 0;

          return (
            <motion.button
              key={groupCategory}
              type="button"
              layout
              onClick={() => setActiveCategory(groupCategory)}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                isActive ? 'bg-card' : 'border-border bg-card/50 hover:bg-card hover:border-border'
              }`}
              style={{
                borderColor: isActive ? `${color}90` : undefined,
                boxShadow: isActive ? `0 10px 30px ${color}22` : 'none',
              }}
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: `${color}1f`, color }}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-semibold">{groupCategory}</span>
                  <span className="font-mono text-xs text-muted-foreground shrink-0">
                    {completed}/{groupTopics.length}
                  </span>
                </span>
                <span className="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>

      <motion.div
        key={category}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="overflow-hidden rounded-xl border bg-card"
        style={{
          borderColor: `${activeColor}55`,
          boxShadow: `0 18px 50px ${activeColor}12`,
        }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <h3 className="font-display text-base font-bold">Trilha {category}</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {activeCompleted}/{categoryTopics.length} concluídos
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-28 sm:w-36 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${activePct}%`,
                  backgroundColor: activeColor,
                }}
              />
            </div>
            <span className="font-mono text-sm font-semibold" style={{ color: activeColor }}>
              {activePct}%
            </span>
          </div>
        </div>
        <AreaGraph
          topics={categoryTopics}
          progress={progress}
          lockedMap={lockedMap}
          onTopicClick={onTopicClick}
          areaId={300 + groups.findIndex(([groupCategory]) => groupCategory === category)}
        />
      </motion.div>
    </div>
  );
}

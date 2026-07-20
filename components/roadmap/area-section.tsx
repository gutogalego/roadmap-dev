'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Layers, BookOpen, GitBranch, Cpu } from 'lucide-react';
import { AreaData, TopicData, ProgressMap, AREA_COLORS, getTopicStatus } from '@/lib/types';
import { AreaGraph } from './area-graph';
import { TopicCard } from './topic-card';
import { SpecializationTrees } from './specialization-trees';

const AREA_ICONS: Record<number, any> = {
  1: BookOpen,
  2: Cpu,
  3: GitBranch,
};

interface AreaSectionProps {
  area: AreaData;
  progress: ProgressMap;
  onTopicClick: (topic: TopicData) => void;
  searchQuery: string;
}

export function AreaSection({ area, progress, onTopicClick, searchQuery }: AreaSectionProps) {
  const [expanded, setExpanded] = useState(true);
  const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');

  const safeTopics = area?.topics ?? [];
  const topicsById = useMemo(() => {
    const m = new Map<string, TopicData>();
    safeTopics.forEach((t: TopicData) => m.set(t?.id ?? '', t));
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area?.topics]);
  const filteredTopics = searchQuery
    ? safeTopics.filter((t: TopicData) =>
        (t?.title ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t?.category ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t?.description ?? '').toLowerCase().includes(searchQuery.toLowerCase())
      )
    : safeTopics;

  const completedInArea = safeTopics.filter((t: TopicData) => progress?.[t?.slug ?? ''] === true).length;
  const areaColor = AREA_COLORS[area?.id ?? 1] ?? '#06b6d4';
  const Icon = AREA_ICONS[area?.id ?? 1] ?? Layers;

  // Agrupar tópicos por categoria na Área 3
  const categories = area?.id === 3
    ? [...new Set(filteredTopics.map((t: TopicData) => t?.category ?? ''))]
    : [];

  if (searchQuery && filteredTopics.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      id={`area-${area?.id ?? ''}`}
      className="mb-6 scroll-mt-24"
    >
      {/* Cabeçalho da seção */}
      <button
        type="button"
        aria-expanded={expanded}
        className="relative overflow-hidden w-full text-left flex items-center justify-between p-4 rounded-xl bg-card border border-border cursor-pointer hover:border-primary/30 hover:bg-accent/20 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px]"
          style={{ background: `linear-gradient(90deg, ${areaColor}, transparent 70%)` }}
        />
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${areaColor}15` }}
          >
            <Icon className="w-5 h-5" style={{ color: areaColor }} />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight">
              Área {area?.id ?? ''}: {area?.title ?? ''}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {completedInArea}/{safeTopics.length} concluídos • {area?.description ?? ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Anel de progresso */}
          <div className="relative w-10 h-10">
            <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="14" fill="none" stroke="hsl(var(--border))" strokeWidth="2.5" />
              <circle
                cx="18" cy="18" r="14" fill="none"
                stroke={areaColor}
                strokeWidth="2.5"
                strokeDasharray={`${safeTopics.length > 0 ? (completedInArea / safeTopics.length) * 88 : 0} 88`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold font-mono">
              {safeTopics.length > 0 ? Math.round((completedInArea / safeTopics.length) * 100) : 0}%
            </span>
          </div>
          {expanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
        </div>
      </button>

      {/* Conteúdo */}
      <AnimatePresence initial={false}>
      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-3 space-y-3 overflow-hidden"
        >
          {/* Alternador de visualização */}
          <div
            role="tablist"
            aria-label="Modo de visualização"
            className="inline-flex items-center gap-1 rounded-lg bg-muted p-1"
          >
            {(['graph', 'list'] as const).map((mode) => (
              <button
                key={mode}
                role="tab"
                aria-selected={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  viewMode === mode ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {viewMode === mode && (
                  <motion.span
                    layoutId={`view-pill-${area?.id ?? ''}`}
                    className="absolute inset-0 rounded-md bg-background border border-border"
                    transition={{ type: 'spring', duration: 0.4, bounce: 0.2 }}
                  />
                )}
                <span className="relative">{mode === 'graph' ? 'Visão em Grafo' : 'Visão em Lista'}</span>
              </button>
            ))}
          </div>

          {viewMode === 'graph' ? (
            area?.id === 3 ? (
              <SpecializationTrees
                topics={filteredTopics}
                progress={progress}
                onTopicClick={onTopicClick}
              />
            ) : (
              <div className="rounded-xl bg-card border border-border overflow-hidden">
                <AreaGraph
                  topics={filteredTopics}
                  progress={progress}
                  onTopicClick={onTopicClick}
                  areaId={area?.id ?? 1}
                />
              </div>
            )
          ) : (
            <div>
              {area?.id === 3 ? (
                categories.map((cat: string) => (
                  <div key={cat} className="mb-6">
                    <h3 className="font-display font-semibold text-sm mb-3 text-muted-foreground uppercase tracking-wider">{cat}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {filteredTopics
                        .filter((t: TopicData) => (t?.category ?? '') === cat)
                        .map((t: TopicData) => (
                          <TopicCard
                            key={t?.id ?? ''}
                            topic={t}
                            status={getTopicStatus(t, progress, topicsById)}
                            onClick={() => onTopicClick(t)}
                          />
                        ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredTopics.map((t: TopicData) => (
                    <TopicCard
                      key={t?.id ?? ''}
                      topic={t}
                      status={getTopicStatus(t, progress, topicsById)}
                      onClick={() => onTopicClick(t)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}
      </AnimatePresence>
    </motion.section>
  );
}

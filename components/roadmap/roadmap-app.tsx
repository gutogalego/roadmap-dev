'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Rocket, GraduationCap, Target } from 'lucide-react';
import { Header } from './header';
import { AreaSection } from './area-section';
import { TopicModal } from './topic-modal';
import { AreaData, TopicData, ProgressMap } from '@/lib/types';
import { loadBrowserProgress, saveBrowserProgress } from '@/lib/browser-progress';
import roadmapAreas from '@/data/roadmap.json';

export function RoadmapApp() {
  const [areas] = useState<AreaData[]>(roadmapAreas as AreaData[]);
  const [progress, setProgress] = useState<ProgressMap>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<TopicData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isSidebarOpen = Boolean(isModalOpen && selectedTopic);

  useEffect(() => {
    setProgress(loadBrowserProgress());
  }, []);

  const topicById = useMemo(() => {
    const map = new Map<string, TopicData>();
    (areas ?? []).forEach((a: AreaData) =>
      (a?.topics ?? []).forEach((t: TopicData) => map.set(t?.id ?? '', t))
    );
    return map;
  }, [areas]);

  // Tópicos bloqueados: pelo menos um pré-requisito ainda não concluído
  const lockedMap = useMemo(() => {
    const locked: ProgressMap = {};
    (areas ?? []).forEach((a: AreaData) =>
      (a?.topics ?? []).forEach((t: TopicData) => {
        const prereqs = (t?.dependsOn ?? [])
          .map((d: any) => topicById.get(d?.prerequisiteId ?? ''))
          .filter(Boolean) as TopicData[];
        locked[t?.slug ?? ''] = prereqs.some((p: TopicData) => !progress?.[p?.slug ?? '']);
      })
    );
    return locked;
  }, [areas, topicById, progress]);

  const selectedPrereqs = useMemo(() => {
    if (!selectedTopic) return [];
    return (selectedTopic?.dependsOn ?? [])
      .map((d: any) => topicById.get(d?.prerequisiteId ?? ''))
      .filter(Boolean) as TopicData[];
  }, [selectedTopic, topicById]);

  const totalTopics = (areas ?? []).reduce((sum: number, a: AreaData) => sum + (a?.topics?.length ?? 0), 0);
  const completedCount = Object.values(progress ?? {}).filter(Boolean).length;
  const pct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  const handleTopicClick = useCallback((topic: TopicData) => {
    setSelectedTopic(topic);
    setIsModalOpen(true);
  }, []);

  const handleToggleComplete = useCallback(async (slug: string, completed: boolean) => {
    setProgress((prev: ProgressMap) => {
      const nextProgress = { ...(prev ?? {}), [slug]: completed };
      saveBrowserProgress(nextProgress);
      return nextProgress;
    });

  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
        completedCount={completedCount}
        totalCount={totalTopics}
        areas={areas}
        progress={progress}
      />

      {/* Hero */}
      <section className="hero-gradient pt-10 pb-8 md:pt-12 md:pb-10">
        <div className="max-w-[1280px] mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-5">
              <Rocket className="w-4 h-4" />
              Trilha de Aprendizado Interativa
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Engenharia de Software <span className="text-primary">Roadmap</span>
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed max-w-xl mx-auto">
              Um caminho completo dos fundamentos à especialização.
              Acompanhe seu progresso com grafos de dependência e recursos selecionados.
            </p>

            {/* Estatísticas */}
            <div className="mt-7 max-w-lg mx-auto">
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border">
                  <GraduationCap className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold">{totalTopics} Tópicos</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border">
                  <Target className="w-4 h-4 text-green-500" />
                  <span className="text-sm font-semibold">{completedCount} Concluídos</span>
                </div>
                <div className="px-4 py-2 rounded-full bg-card border border-border text-sm font-mono font-semibold text-primary">
                  {pct}% completo
                </div>
              </div>
              <div className="mt-4 h-2.5 w-full rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-green-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Áreas */}
      <main
        className={`px-4 py-6 md:py-8 transition-all duration-300 ${
          isSidebarOpen
            ? 'mx-0 max-w-none xl:mr-[504px] xl:ml-6'
            : 'mx-auto max-w-[1280px]'
        }`}
      >
        {(areas ?? []).map((area: AreaData) => (
          <AreaSection
            key={area?.id ?? ''}
            area={area}
            progress={progress}
            lockedMap={lockedMap}
            onTopicClick={handleTopicClick}
            searchQuery={searchQuery}
          />
        ))}

        {searchQuery && (areas ?? []).every((a: AreaData) => {
          const safeTopics = a?.topics ?? [];
          return safeTopics.filter((t: TopicData) =>
            (t?.title ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (t?.category ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (t?.description ?? '').toLowerCase().includes(searchQuery.toLowerCase())
          ).length === 0;
        }) && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhum tópico encontrado para &quot;{searchQuery}&quot;</p>
          </div>
        )}
      </main>

      {/* Rodapé */}
      <footer className="border-t border-border py-6">
        <div className="max-w-[1280px] mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">
            Roadmap de Engenharia de Software • Acompanhe sua jornada de aprendizado
          </p>
        </div>
      </footer>

      {/* Modal de Tópico */}
      <TopicModal
        topic={selectedTopic}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isCompleted={progress?.[selectedTopic?.slug ?? ''] ?? false}
        onToggleComplete={handleToggleComplete}
        prerequisiteTopics={selectedPrereqs}
        progress={progress}
        onSelectTopic={handleTopicClick}
      />
    </div>
  );
}

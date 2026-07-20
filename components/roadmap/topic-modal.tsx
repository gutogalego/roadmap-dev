'use client';

import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, ExternalLink, CheckCircle2, Circle, BookOpen, Trophy, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TopicData, ProgressMap, CATEGORY_COLORS } from '@/lib/types';

interface TopicModalProps {
  topic: TopicData | null;
  isOpen: boolean;
  onClose: () => void;
  isCompleted: boolean;
  onToggleComplete: (slug: string, completed: boolean) => void;
  topicsById: Map<string, TopicData>;
  progress: ProgressMap;
  onOpenTopic: (topic: TopicData) => void;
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

export function TopicModal({ topic, isOpen, onClose, isCompleted, onToggleComplete, topicsById, progress, onOpenTopic }: TopicModalProps) {
  const isDesktop = useIsDesktop();

  if (!topic) return null;

  const catColor = CATEGORY_COLORS[topic?.category ?? ''] ?? '#06b6d4';
  const prereqTopics = (topic?.dependsOn ?? [])
    .map((d) => topicsById?.get(d?.prerequisiteId ?? ''))
    .filter((t): t is TopicData => Boolean(t));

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
                  {((topic?.prerequisites ?? '').length > 0 || prereqTopics.length > 0) && (
                    <div className="bg-muted/40 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <ArrowRight className="w-4 h-4 text-primary" />
                        <h3 className="text-sm font-semibold">Pré-requisitos</h3>
                      </div>
                      {(topic?.prerequisites ?? '').length > 0 && (
                        <p className="text-sm text-muted-foreground">{topic?.prerequisites ?? ''}</p>
                      )}
                      {prereqTopics.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {prereqTopics.map((p) => {
                            const done = progress?.[p?.slug ?? ''] === true;
                            return (
                              <button
                                key={p?.id ?? ''}
                                type="button"
                                onClick={() => onOpenTopic?.(p)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-colors ${
                                  done
                                    ? 'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20'
                                    : 'border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent/30'
                                }`}
                              >
                                {done ? <CheckCircle2 className="w-3 h-3" /> : <Circle className="w-3 h-3 text-muted-foreground" />}
                                {p?.title ?? ''}
                              </button>
                            );
                          })}
                        </div>
                      )}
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

'use client';

import { useEffect, useRef } from 'react';
import { X, ExternalLink, CheckCircle2, Circle, BookOpen, Trophy, ArrowRight, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TopicData, CATEGORY_COLORS, ProgressMap } from '@/lib/types';

interface TopicModalProps {
  topic: TopicData | null;
  isOpen: boolean;
  onClose: () => void;
  isCompleted: boolean;
  onToggleComplete: (slug: string, completed: boolean) => void;
  prerequisiteTopics?: TopicData[];
  progress?: ProgressMap;
  onSelectTopic?: (topic: TopicData) => void;
}

export function TopicModal({
  topic,
  isOpen,
  onClose,
  isCompleted,
  onToggleComplete,
  prerequisiteTopics,
  progress,
  onSelectTopic,
}: TopicModalProps) {
  const sidebarRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (sidebarRef.current?.contains(target)) return;
      if (target.closest('[data-topic-trigger="true"]')) return;
      onClose();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen, onClose]);

  if (!topic) return null;

  const catColor = CATEGORY_COLORS[topic?.category ?? ''] ?? '#06b6d4';
  const prereqs = prerequisiteTopics ?? [];
  const pendingPrereqs = prereqs.filter((p: TopicData) => !(progress?.[p?.slug ?? ''] ?? false));
  const isLocked = !isCompleted && pendingPrereqs.length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          ref={sidebarRef}
          initial={{ x: '110%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '110%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          className="fixed right-3 top-[76px] bottom-3 z-40 w-[calc(100vw-1.5rem)] max-w-[480px] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl md:right-4 md:bottom-4"
        >
          <div className="flex h-full flex-col">
            {/* Cabeçalho */}
            <div className="p-6 border-b border-border shrink-0">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2.5 flex-wrap">
                    <span
                      className="text-xs font-semibold px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: `${catColor}22`, color: catColor }}
                    >
                      {topic?.category ?? ''}
                    </span>
                    <span className="text-xs font-medium text-muted-foreground px-2.5 py-1 rounded-full bg-muted/60">
                      Área {topic?.areaId ?? ''}
                    </span>
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-500 px-2.5 py-1 rounded-full bg-green-500/10">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Concluído
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-xl font-bold tracking-tight leading-snug">{topic?.title ?? ''}</h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-muted transition-colors shrink-0"
                  aria-label="Fechar detalhes"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Conteúdo */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Aviso de bloqueio */}
              {isLocked && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <Lock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-600 dark:text-amber-400 leading-relaxed">
                    Este tópico está bloqueado. Conclua{' '}
                    {pendingPrereqs.length === 1 ? 'o pré-requisito abaixo' : `os ${pendingPrereqs.length} pré-requisitos abaixo`}{' '}
                    para liberá-lo.
                  </p>
                </div>
              )}

              {/* Descrição */}
              <div>
                <p className="text-[15px] text-foreground/80 leading-relaxed">{topic?.description ?? ''}</p>
              </div>

              {/* Pré-requisitos */}
              {prereqs.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <ArrowRight className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-semibold uppercase tracking-wider">Pré-requisitos</h3>
                  </div>
                  <div className="space-y-2">
                    {prereqs.map((p: TopicData) => {
                      const prereqDone = progress?.[p?.slug ?? ''] ?? false;
                      const prereqColor = CATEGORY_COLORS[p?.category ?? ''] ?? '#06b6d4';
                      return (
                        <button
                          key={p?.id ?? p?.slug ?? ''}
                          type="button"
                          onClick={() => onSelectTopic?.(p)}
                          className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/40 border border-border hover:border-primary/40 hover:bg-muted/70 transition-colors text-left group"
                        >
                          {prereqDone ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-muted-foreground shrink-0" />
                          )}
                          <span className="flex-1 min-w-0">
                            <span className={`block text-sm font-medium truncate ${prereqDone ? 'text-muted-foreground line-through' : ''}`}>
                              {p?.title ?? ''}
                            </span>
                            <span className="block text-xs mt-0.5" style={{ color: prereqColor }}>
                              {p?.category ?? ''}
                            </span>
                          </span>
                          <span className="text-xs text-muted-foreground group-hover:text-primary transition-colors shrink-0">
                            Abrir →
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {(topic?.prerequisites ?? '').length > 0 && (
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{topic?.prerequisites ?? ''}</p>
                  )}
                </div>
              )}

              {/* Recursos */}
              {(topic?.resources?.length ?? 0) > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-semibold uppercase tracking-wider">Recursos de Aprendizado</h3>
                  </div>
                  <div className="space-y-2">
                    {(topic?.resources ?? []).map((r: any, i: number) => (
                      <a
                        key={r?.id ?? i}
                        href={r?.url ?? '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3.5 rounded-lg bg-muted/40 border border-border hover:border-primary/40 hover:bg-muted/70 transition-colors group"
                      >
                        <span className="w-7 h-7 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                          {i + 1}
                        </span>
                        <span className="text-sm font-medium flex-1">{r?.title ?? ''}</span>
                        <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Desafio */}
              {(topic?.challenge ?? '').length > 0 && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-semibold uppercase tracking-wider">Desafio de Conclusão</h3>
                  </div>
                  <p className="text-sm text-foreground/75 leading-relaxed">{topic?.challenge ?? ''}</p>
                </div>
              )}
            </div>

            {/* Rodapé */}
            <div className="p-5 border-t border-border shrink-0">
              <button
                onClick={() => onToggleComplete?.(topic?.slug ?? '', !isCompleted)}
                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-semibold transition-all ${
                  isCompleted
                    ? 'bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/30 hover:bg-green-500/20'
                    : 'bg-primary text-primary-foreground hover:opacity-90 shadow-lg'
                }`}
              >
                {isCompleted ? (
                  <><CheckCircle2 className="w-5 h-5" /> Concluído — Clique para Desfazer</>
                ) : (
                  <><Circle className="w-5 h-5" /> Marcar como Concluído</>
                )}
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

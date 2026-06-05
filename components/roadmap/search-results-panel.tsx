'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, AlertCircle } from 'lucide-react';
import { useMemo, useEffect } from 'react';
import { AreaData, TopicData, ProgressMap } from '@/lib/types';
import { searchTopics } from '@/lib/search-utils';
import { SearchResultsHighlight } from './search-results-highlight';

interface SearchResultsPanelProps {
  searchQuery: string;
  areas: AreaData[];
  progress: ProgressMap;
  onTopicClick: (topic: TopicData) => void;
  onClose: () => void;
  isOpen: boolean;
}

export function SearchResultsPanel({
  searchQuery,
  areas,
  progress,
  onTopicClick,
  onClose,
  isOpen,
}: SearchResultsPanelProps) {
  const results = useMemo(() => searchTopics(areas, searchQuery), [areas, searchQuery]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && searchQuery.trim() && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="fixed inset-0 top-[72px] z-40 bg-background/80 backdrop-blur-sm overflow-hidden flex flex-col"
        >
          <div className="max-w-[1200px] mx-auto px-4 py-4 w-full flex-1 overflow-auto">
            <div className="flex items-center justify-between mb-4 sticky top-0 bg-background pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold" role="status" aria-live="polite">
                  {results.length === 0 ? (
                    <>
                      Nenhum resultado para &quot;<strong>{searchQuery}</strong>&quot;
                    </>
                  ) : (
                    <>
                      {results.length} resultado{results.length > 1 ? 's' : ''} encontrado{results.length > 1 ? 's' : ''}
                    </>
                  )}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
                aria-label="Fechar resultados"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {results.length > 0 ? (
              <div className="space-y-2">
                {results.map((result, i) => (
                  <div key={`${result.slug}-${i}`}>
                    {i === 0 ||
                    result.areaTitle !== results[i - 1]?.areaTitle ? (
                      <div className="px-4 py-2 mt-4 mb-2 first:mt-0">
                        <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wide">
                          {result.areaTitle}
                        </h4>
                      </div>
                    ) : null}
                    <SearchResultsHighlight
                      topic={result}
                      searchQuery={searchQuery}
                      onTopicClick={(topic) => {
                        onTopicClick(topic);
                        onClose();
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <p className="text-center text-muted-foreground">
                  Nenhum tópico encontrado para{' '}
                  <strong className="text-foreground">&quot;{searchQuery}&quot;</strong>
                </p>
                <p className="text-center text-xs text-muted-foreground mt-2">
                  Tente outras palavras-chave ou verifique a ortografia
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

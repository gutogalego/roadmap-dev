'use client';

import { Search, X, Zap, Clock, Trash2 } from 'lucide-react';
import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaData, TopicData, ProgressMap } from '@/lib/types';
import { countSearchResults } from '@/lib/search-utils';

interface SearchBoxProps {
  onSearch: (query: string) => void;
  searchQuery: string;
  areas: AreaData[];
  progress: ProgressMap;
}

export function SearchBox({ onSearch, searchQuery, areas, progress }: SearchBoxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<'all' | number>('all');
  const [showResults, setShowResults] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const recent = localStorage.getItem('recentSearches');
    if (recent) {
      setRecentSearches(JSON.parse(recent).slice(0, 5));
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(!isOpen);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSearch = (query: string) => {
    onSearch(query);
    if (query.trim()) {
      const updated = [query, ...recentSearches.filter((s) => s !== query)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('recentSearches', JSON.stringify(updated));
    }
  };

  const clearSearch = () => {
    onSearch('');
    inputRef.current?.focus();
  };

  const handleRecentClick = (query: string) => {
    handleSearch(query);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  const results = useMemo(
    () => countSearchResults(areas, searchQuery, selectedFilter),
    [areas, searchQuery, selectedFilter]
  );

  return (
    <div className="relative flex-1 max-w-md">
      <div
        className={`relative rounded-lg border transition-all duration-200 ${
          isOpen || showResults
            ? 'border-primary/50 ring-2 ring-primary/10'
            : 'border-border'
        }`}
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Buscar tópicos..."
          aria-label="Buscar tópicos do roadmap"
          value={searchQuery}
          onChange={(e) => {
            handleSearch(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => {
            setIsOpen(true);
            setShowResults(true);
          }}
          onBlur={() => setTimeout(() => setShowResults(false), 200)}
          className="w-full pl-9 pr-10 py-2 text-sm bg-muted/50 rounded-lg border-0 focus:outline-none transition-all"
        />

        <AnimatePresence>
          {searchQuery && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-muted rounded transition-colors"
              aria-label="Limpar busca"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </motion.button>
          )}
        </AnimatePresence>

        {!searchQuery && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground bg-muted px-2 py-1 rounded hidden sm:block">
            ⌘K
          </div>
        )}
      </div>

      <AnimatePresence>
        {showResults && isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden"
          >
            {searchQuery ? (
              <>
                <div className="px-4 py-3 border-b border-border/50 bg-muted/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-primary" />
                    <span className="text-xs font-medium text-muted-foreground">
                      {results === 0 ? 'Nenhum resultado' : `${results} tópico${results > 1 ? 's' : ''} encontrado`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setSelectedFilter('all')}
                      className={`px-2 py-1 text-xs rounded transition-colors ${
                        selectedFilter === 'all'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                      }`}
                    >
                      Todos
                    </button>
                    {areas.map((area) => (
                      <button
                        key={area.id}
                        onClick={() => setSelectedFilter(area.id)}
                        className={`px-2 py-1 text-xs rounded transition-colors ${
                          selectedFilter === area.id
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                        }`}
                        title={area.title}
                      >
                        Área {area.id}
                      </button>
                    ))}
                  </div>
                </div>

                {results === 0 && (
                  <div className="px-4 py-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      Nenhum tópico encontrado para <strong>&quot;{searchQuery}&quot;</strong>
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Tente outras palavras-chave ou verifique a ortografia
                    </p>
                  </div>
                )}
              </>
            ) : (
              <>
                {recentSearches.length > 0 && (
                  <div className="px-4 py-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-xs font-medium text-muted-foreground">Buscas recentes</span>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={clearRecentSearches}
                        className="p-1 hover:bg-muted rounded transition-colors text-muted-foreground hover:text-foreground"
                        title="Limpar buscas recentes"
                        aria-label="Limpar buscas recentes"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map((query) => (
                        <motion.button
                          key={query}
                          whileHover={{ scale: 1.05 }}
                          onClick={() => handleRecentClick(query)}
                          className="px-3 py-1 text-sm bg-muted hover:bg-primary/10 text-muted-foreground hover:text-primary rounded transition-colors"
                        >
                          {query}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {recentSearches.length === 0 && (
                  <div className="px-4 py-6 text-center">
                    <p className="text-sm text-muted-foreground">
                      Digite para buscar tópicos por nome, categoria ou descrição
                    </p>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

'use client';

import { motion } from 'framer-motion';
import { TopicData } from '@/lib/types';

interface SearchResultsHighlightProps {
  topic: TopicData;
  searchQuery: string;
  onTopicClick: (topic: TopicData) => void;
}

function highlightText(text: string, query: string) {
  if (!query.trim()) return text;

  const regex = new RegExp(`(${query})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-primary/30 text-primary font-semibold">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function SearchResultsHighlight({
  topic,
  searchQuery,
  onTopicClick,
}: SearchResultsHighlightProps) {
  const query = searchQuery.toLowerCase();

  const foundIn = [];
  if ((topic?.title ?? '').toLowerCase().includes(query)) foundIn.push('título');
  if ((topic?.category ?? '').toLowerCase().includes(query))
    foundIn.push('categoria');
  if ((topic?.description ?? '').toLowerCase().includes(query))
    foundIn.push('descrição');

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
      whileHover={{ x: 4 }}
      onClick={() => onTopicClick?.(topic)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTopicClick?.(topic);
        }
      }}
      aria-label={`${topic?.title ?? ''} - ${topic?.category ?? ''}`}
      className="px-4 py-3 cursor-pointer rounded-lg hover:bg-muted/50 transition-colors border-l-2 border-primary/30 hover:border-primary"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-foreground mb-1 line-clamp-1">
            {highlightText(topic?.title ?? '', query)}
          </h4>
          <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
            {highlightText(topic?.description ?? '', query)}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded">
              {topic?.category}
            </span>
            <span className="text-xs text-muted-foreground">
              Encontrado em: {foundIn.join(', ')}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

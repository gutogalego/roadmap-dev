'use client';

import { CheckCircle2, Circle, Lock, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { TopicData, TopicStatus, CATEGORY_COLORS } from '@/lib/types';

interface TopicCardProps {
  topic: TopicData;
  status: TopicStatus;
  onClick: () => void;
}

export function TopicCard({ topic, status, onClick }: TopicCardProps) {
  const catColor = CATEGORY_COLORS[topic?.category ?? ''] ?? '#06b6d4';
  const isCompleted = status === 'completed';
  const isAvailable = status === 'available';

  return (
    <motion.button
      type="button"
      data-topic-trigger="true"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -1 }}
      onClick={onClick}
      className={`w-full text-left p-4 rounded-lg cursor-pointer transition-all border border-l-4 ${
        isCompleted
          ? 'border-green-500/30 bg-green-500/5'
          : isAvailable
            ? 'border-primary/40 bg-card hover:border-primary/60 hover:bg-accent/20'
            : 'border-border bg-card hover:border-primary/30 hover:bg-accent/20 opacity-80'
      }`}
      style={{ borderLeftColor: catColor }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
            ) : isAvailable ? (
              <Circle className="w-4 h-4 text-primary shrink-0" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            )}
            <span
              className="text-[10px] font-medium px-1.5 py-0.5 rounded"
              style={{ backgroundColor: `${catColor}15`, color: catColor }}
            >
              {topic?.category ?? ''}
            </span>
            {isAvailable && (
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                Disponível
              </span>
            )}
          </div>
          <h4 className="text-[15px] font-semibold truncate">{topic?.title ?? ''}</h4>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{topic?.description ?? ''}</p>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
            <span>{topic?.resources?.length ?? 0} recursos</span>
            {(topic?.dependsOn?.length ?? 0) > 0 && (
              <>
                <span aria-hidden="true">•</span>
                <span>{topic?.dependsOn?.length} pré-requisito{(topic?.dependsOn?.length ?? 0) > 1 ? 's' : ''}</span>
              </>
            )}
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
      </div>
    </motion.button>
  );
}

'use client';

import { CheckCircle2, Circle, ChevronRight, Lock, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { TopicData, CATEGORY_COLORS } from '@/lib/types';

interface TopicCardProps {
  topic: TopicData;
  isCompleted: boolean;
  isLocked?: boolean;
  onClick: () => void;
}

export function TopicCard({ topic, isCompleted, isLocked, onClick }: TopicCardProps) {
  const catColor = CATEGORY_COLORS[topic?.category ?? ''] ?? '#06b6d4';

  return (
    <motion.div
      data-topic-trigger="true"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      onClick={onClick}
      className={`p-5 rounded-xl cursor-pointer transition-all border ${
        isCompleted
          ? 'border-green-500/40 bg-green-500/5'
          : 'border-border bg-card hover:border-primary/40'
      } ${isLocked ? 'opacity-60' : ''}`}
      style={{ boxShadow: 'var(--shadow-sm)', borderLeft: `4px solid ${isCompleted ? 'hsl(142 76% 36%)' : catColor}` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
            ) : isLocked ? (
              <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
            ) : (
              <Circle className="w-5 h-5 text-muted-foreground shrink-0" />
            )}
            <span
              className="text-[11px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide"
              style={{ backgroundColor: `${catColor}1c`, color: catColor }}
            >
              {topic?.category ?? ''}
            </span>
          </div>
          <h4 className="text-base font-semibold leading-snug">{topic?.title ?? ''}</h4>
          <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">{topic?.description ?? ''}</p>
          <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground">
            <BookOpen className="w-3.5 h-3.5" />
            <span>{topic?.resources?.length ?? 0} recursos</span>
            {isLocked && <span className="ml-1">• pré-requisitos pendentes</span>}
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-1" />
      </div>
    </motion.div>
  );
}

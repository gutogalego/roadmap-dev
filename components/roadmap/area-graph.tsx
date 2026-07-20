'use client';

import { useMemo, useRef, useEffect, useState } from 'react';
import { TopicData, CATEGORY_COLORS, ProgressMap, getTopicStatus } from '@/lib/types';

interface AreaGraphProps {
  topics: TopicData[];
  progress: ProgressMap;
  onTopicClick: (topic: TopicData) => void;
  areaId: number;
}

interface NodePosition {
  id: string;
  x: number;
  y: number;
  topic: TopicData;
}

export function AreaGraph({ topics, progress, onTopicClick, areaId }: AreaGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const topicsById = useMemo(() => {
    const m = new Map<string, TopicData>();
    (topics ?? []).forEach((t: TopicData) => m.set(t?.id ?? '', t));
    return m;
  }, [topics]);

  useEffect(() => {
    const el = containerRef?.current;
    if (!el) return;
    const observer = new ResizeObserver((entries: any) => {
      const entry = entries?.[0];
      if (entry) setContainerWidth(entry?.contentRect?.width ?? 800);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { nodePositions, edges, svgHeight } = useMemo(() => {
    const safeTopics = topics ?? [];
    const topicMap = new Map<string, TopicData>();
    safeTopics.forEach((t: TopicData) => topicMap.set(t?.id ?? '', t));

    // Compute levels via topological sort
    const inDegree: Record<string, number> = {};
    const adjList: Record<string, string[]> = {};
    safeTopics.forEach((t: TopicData) => {
      const tid = t?.id ?? '';
      inDegree[tid] = 0;
      adjList[tid] = [];
    });

    const edgeList: Array<{ source: string; target: string }> = [];
    safeTopics.forEach((t: TopicData) => {
      const tid = t?.id ?? '';
      (t?.dependsOn ?? []).forEach((d: any) => {
        const preId = d?.prerequisiteId ?? '';
        if (topicMap.has(preId)) {
          edgeList.push({ source: preId, target: tid });
          inDegree[tid] = (inDegree[tid] ?? 0) + 1;
          if (adjList[preId]) adjList[preId].push(tid);
        }
      });
    });

    const levels: string[][] = [];
    const visited = new Set<string>();
    let currentLevel = Object.keys(inDegree).filter((k: string) => (inDegree[k] ?? 0) === 0);

    while (currentLevel.length > 0) {
      levels.push(currentLevel);
      const nextLevel: string[] = [];
      currentLevel.forEach((id: string) => {
        visited.add(id);
        (adjList[id] ?? []).forEach((child: string) => {
          inDegree[child] = (inDegree[child] ?? 1) - 1;
          if ((inDegree[child] ?? 0) <= 0 && !visited.has(child) && !nextLevel.includes(child)) {
            nextLevel.push(child);
          }
        });
      });
      currentLevel = nextLevel;
    }

    safeTopics.forEach((t: TopicData) => {
      if (!visited.has(t?.id ?? '')) {
        levels.push([t?.id ?? '']);
        visited.add(t?.id ?? '');
      }
    });

    const nodeWidth = 220;
    const nodeHeight = 56;
    const xGap = 24;
    const ySpacing = 104;
    const paddingTop = 30;
    const paddingBottom = 30;

    const positions: NodePosition[] = [];
    const posMap = new Map<string, { x: number; y: number }>();

    levels.forEach((level: string[], levelIdx: number) => {
      const totalWidth = level.length * nodeWidth + (level.length - 1) * xGap;
      const startX = Math.max((containerWidth - totalWidth) / 2, 10);
      level.forEach((id: string, colIdx: number) => {
        const t = topicMap.get(id);
        if (!t) return;
        const x = startX + colIdx * (nodeWidth + xGap);
        const y = paddingTop + levelIdx * ySpacing;
        positions.push({ id, x, y, topic: t });
        posMap.set(id, { x: x + nodeWidth / 2, y: y + nodeHeight / 2 });
      });
    });

    const graphEdges = edgeList.map((e: any) => {
      const from = posMap.get(e?.source ?? '');
      const to = posMap.get(e?.target ?? '');
      if (!from || !to) return null;
      return {
        source: e?.source ?? '',
        target: e?.target ?? '',
        x1: from.x,
        y1: from.y + nodeHeight / 2,
        x2: to.x,
        y2: to.y - nodeHeight / 2,
      };
    }).filter(Boolean);

    const height = paddingTop + (levels.length) * ySpacing + paddingBottom;

    return { nodePositions: positions, edges: graphEdges, svgHeight: height };
  }, [topics, containerWidth]);

  return (
    <div className="w-full">
      {/* Legenda */}
      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 px-4 pt-3 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="w-2 h-2 rounded-full bg-green-500" /> Concluído
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="w-2 h-2 rounded-full border-[1.5px] border-primary" /> Disponível
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="w-2 h-2 rounded-full border border-muted-foreground/50" /> Bloqueado
        </span>
      </div>
      <div ref={containerRef} className="w-full overflow-x-auto">
      <svg width={containerWidth} height={svgHeight} className="min-w-full">
        <defs>
          <marker id={`arrowhead-${areaId}`} markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="hsl(var(--muted-foreground))" opacity="0.4" />
          </marker>
        </defs>

        {/* Edges */}
        {(edges ?? []).map((e: any, i: number) => {
          if (!e) return null;
          const midY = ((e?.y1 ?? 0) + (e?.y2 ?? 0)) / 2;
          const isHighlighted = hoveredId !== null && e?.target === hoveredId;
          return (
            <path
              key={i}
              d={`M ${e?.x1 ?? 0} ${e?.y1 ?? 0} C ${e?.x1 ?? 0} ${midY}, ${e?.x2 ?? 0} ${midY}, ${e?.x2 ?? 0} ${e?.y2 ?? 0}`}
              fill="none"
              stroke={isHighlighted ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground) / 0.35)'}
              strokeWidth={isHighlighted ? 2 : 1.5}
              opacity={hoveredId !== null && !isHighlighted ? 0.5 : 1}
              markerEnd={`url(#arrowhead-${areaId})`}
              className="transition-all"
            />
          );
        })}

        {/* Nodes */}
        {(nodePositions ?? []).map((node: NodePosition) => {
          const t = node?.topic;
          if (!t) return null;
          const catColor = CATEGORY_COLORS[t?.category ?? ''] ?? '#06b6d4';
          const status = getTopicStatus(t, progress, topicsById);
          const isCompleted = status === 'completed';
          const isAvailable = status === 'available';
          const nodeW = 220;
          const nodeH = 56;
          const nx = node?.x ?? 0;
          const ny = node?.y ?? 0;
          const statusLabel = isCompleted ? 'concluído' : isAvailable ? 'disponível' : 'bloqueado';

          return (
            <g
              key={node?.id ?? ''}
              data-topic-trigger="true"
              role="button"
              tabIndex={0}
              aria-label={`${t?.title ?? ''} — ${statusLabel}`}
              onClick={() => onTopicClick?.(t)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onTopicClick?.(t);
                }
              }}
              onMouseEnter={() => setHoveredId(node?.id ?? null)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(node?.id ?? null)}
              onBlur={() => setHoveredId(null)}
              className="cursor-pointer"
            >
              <rect
                x={nx}
                y={ny}
                width={nodeW}
                height={nodeH}
                rx={10}
                fill={isCompleted ? 'hsl(142 71% 45% / 0.10)' : 'hsl(var(--card))'}
                stroke={
                  isCompleted
                    ? 'hsl(142 71% 45% / 0.45)'
                    : isAvailable
                      ? 'hsl(var(--primary) / 0.7)'
                      : 'hsl(var(--border))'
                }
                strokeWidth={isCompleted || isAvailable ? 1.5 : 1}
                strokeOpacity={isCompleted || isAvailable ? 1 : 0.8}
                className="hover:stroke-[hsl(var(--primary))] hover:stroke-opacity-100 transition-colors"
              />
              {/* Barra de categoria */}
              <rect
                x={nx + 6}
                y={ny + 8}
                width={4}
                height={nodeH - 16}
                rx={2}
                fill={catColor}
                opacity={status === 'locked' ? 0.5 : 1}
              />
              {isCompleted && (
                <>
                  <circle cx={nx + 24} cy={ny + nodeH / 2} r={7} fill="hsl(142 71% 45%)" />
                  <text
                    x={nx + 24}
                    y={ny + nodeH / 2 + 1}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="white"
                    fontSize="9"
                    fontWeight="bold"
                  >
                    ✓
                  </text>
                </>
              )}
              <text
                x={nx + (isCompleted ? 38 : 20)}
                y={ny + nodeH / 2}
                textAnchor="start"
                dominantBaseline="middle"
                fill="hsl(var(--foreground))"
                opacity={status === 'locked' ? 0.65 : 1}
                fontSize="13"
                fontWeight="600"
                className="pointer-events-none"
              >
                {(t?.title ?? '').length > 25 ? (t?.title ?? '').substring(0, 25) + '...' : (t?.title ?? '')}
              </text>
            </g>
          );
        })}
      </svg>
      </div>
    </div>
  );
}

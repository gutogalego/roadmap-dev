'use client';

import { useMemo, useRef, useEffect, useState } from 'react';
import { TopicData, CATEGORY_COLORS, ProgressMap } from '@/lib/types';
import { CheckCircle2, Lock, CircleDashed } from 'lucide-react';

interface AreaGraphProps {
  topics: TopicData[];
  progress: ProgressMap;
  lockedMap?: ProgressMap;
  onTopicClick: (topic: TopicData) => void;
  areaId: number;
}

interface NodePosition {
  id: string;
  x: number;
  y: number;
  topic: TopicData;
}

const NODE_MAX_W = 232;
const NODE_MIN_W = 200;
const NODE_H = 64;
const X_GAP = 26;
const Y_GAP = 40;
const PAD_X = 24;
const PAD_Y = 28;

// Quebra o título em até 2 linhas para caber no nó
function wrapTitle(title: string, maxChars: number): string[] {
  if (title.length <= maxChars) return [title];
  const words = title.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
    }
    if (lines.length === 2) break;
  }
  if (lines.length < 2 && current) lines.push(current);
  if (lines.length > 2) lines.length = 2;
  // Se sobrou texto fora das 2 linhas, adiciona reticências
  const used = lines.join(' ');
  if (used.length < title.length) {
    lines[lines.length - 1] = (lines[lines.length - 1] ?? '').replace(/[\s.,;&-]+$/, '') + '…';
  }
  return lines;
}

export function AreaGraph({ topics, progress, lockedMap, onTopicClick, areaId }: AreaGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1200);

  useEffect(() => {
    const el = containerRef?.current;
    if (!el) return;
    const observer = new ResizeObserver((entries: any) => {
      const entry = entries?.[0];
      if (entry) setContainerWidth(entry?.contentRect?.width ?? 1200);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { nodePositions, edges, svgWidth, svgHeight, nodeWidth } = useMemo(() => {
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

    // Largura do nó adaptada ao nível mais largo (sem scroll no desktop)
    const maxLevelSize = Math.max(1, ...levels.map((l: string[]) => l.length));
    const fitWidth = Math.floor(
      (containerWidth - PAD_X * 2 - (maxLevelSize - 1) * X_GAP) / maxLevelSize
    );
    const nodeW = Math.max(NODE_MIN_W, Math.min(NODE_MAX_W, fitWidth));
    const graphWidth = Math.max(containerWidth, maxLevelSize * nodeW + (maxLevelSize - 1) * X_GAP + PAD_X * 2);

    const positions: NodePosition[] = [];
    const posMap = new Map<string, { x: number; y: number }>();

    levels.forEach((level: string[], levelIdx: number) => {
      const totalWidth = level.length * nodeW + (level.length - 1) * X_GAP;
      const startX = Math.max((graphWidth - totalWidth) / 2, PAD_X);
      level.forEach((id: string, colIdx: number) => {
        const t = topicMap.get(id);
        if (!t) return;
        const x = startX + colIdx * (nodeW + X_GAP);
        const y = PAD_Y + levelIdx * (NODE_H + Y_GAP);
        positions.push({ id, x, y, topic: t });
        posMap.set(id, { x: x + nodeW / 2, y: y + NODE_H / 2 });
      });
    });

    const graphEdges = edgeList.map((e: any) => {
      const from = posMap.get(e?.source ?? '');
      const to = posMap.get(e?.target ?? '');
      if (!from || !to) return null;
      return {
        x1: from.x,
        y1: from.y + NODE_H / 2,
        x2: to.x,
        y2: to.y - NODE_H / 2,
      };
    }).filter(Boolean);

    const height = PAD_Y * 2 + levels.length * NODE_H + Math.max(0, levels.length - 1) * Y_GAP;

    return { nodePositions: positions, edges: graphEdges, svgWidth: graphWidth, svgHeight: height, nodeWidth: nodeW };
  }, [topics, containerWidth]);

  const maxCharsPerLine = Math.max(16, Math.floor((nodeWidth - 56) / 6.8));

  return (
    <div ref={containerRef} className="w-full">
      {/* Legenda */}
      <div className="flex items-center gap-4 px-4 pt-3 pb-1 text-[11px] text-muted-foreground flex-wrap">
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> Concluído
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CircleDashed className="w-3.5 h-3.5 text-primary" /> Disponível
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" /> Bloqueado (pré-requisitos pendentes)
        </span>
      </div>
      <div className="overflow-x-auto">
        <svg width={svgWidth} height={svgHeight} className="min-w-full" role="list">
          <defs>
            <marker id={`arrowhead-${areaId}`} markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
              <polygon points="0 0, 9 3.5, 0 7" fill="hsl(var(--graph-edge))" />
            </marker>
          </defs>

          {/* Edges */}
          {(edges ?? []).map((e: any, i: number) => {
            if (!e) return null;
            const midY = ((e?.y1 ?? 0) + (e?.y2 ?? 0)) / 2;
            return (
              <path
                key={i}
                d={`M ${e?.x1 ?? 0} ${e?.y1 ?? 0} C ${e?.x1 ?? 0} ${midY}, ${e?.x2 ?? 0} ${midY}, ${e?.x2 ?? 0} ${e?.y2 ?? 0}`}
                fill="none"
                stroke="hsl(var(--graph-edge))"
                strokeWidth="2"
                markerEnd={`url(#arrowhead-${areaId})`}
              />
            );
          })}

          {/* Nodes */}
          {(nodePositions ?? []).map((node: NodePosition) => {
            const t = node?.topic;
            if (!t) return null;
            const catColor = CATEGORY_COLORS[t?.category ?? ''] ?? '#06b6d4';
            const isCompleted = progress?.[t?.slug ?? ''] ?? false;
            const isLocked = !isCompleted && (lockedMap?.[t?.slug ?? ''] ?? false);
            const titleLines = wrapTitle(t?.title ?? '', maxCharsPerLine);
            const titleStartY = (node?.y ?? 0) + (titleLines.length > 1 ? 33 : 39);

            return (
              <g
                key={node?.id ?? ''}
                data-topic-trigger="true"
                onClick={() => onTopicClick?.(t)}
                className="cursor-pointer group"
                opacity={isLocked ? 0.65 : 1}
                role="listitem"
                aria-label={t?.title ?? ''}
              >
                <rect
                  x={node?.x ?? 0}
                  y={node?.y ?? 0}
                  width={nodeWidth}
                  height={NODE_H}
                  rx={12}
                  fill={isCompleted ? 'hsl(142 76% 36% / 0.12)' : 'hsl(var(--card))'}
                  stroke={isCompleted ? 'hsl(142 76% 36% / 0.6)' : 'hsl(var(--border))'}
                  strokeWidth={isCompleted ? 2 : 1.5}
                  strokeDasharray={isLocked ? '5 4' : undefined}
                  className="transition-all duration-150 group-hover:stroke-[hsl(var(--primary))] group-hover:stroke-2"
                />
                {/* Acento de categoria */}
                <rect
                  x={(node?.x ?? 0) + 1.5}
                  y={(node?.y ?? 0) + 10}
                  width={4}
                  height={NODE_H - 20}
                  rx={2}
                  fill={isCompleted ? 'hsl(142 76% 36%)' : catColor}
                />
                {/* Rótulo da categoria */}
                <text
                  x={(node?.x ?? 0) + 16}
                  y={(node?.y ?? 0) + 18}
                  fill={isCompleted ? 'hsl(142 76% 45%)' : catColor}
                  fontSize="10"
                  fontWeight="700"
                  letterSpacing="0.06em"
                  className="pointer-events-none uppercase"
                >
                  {(t?.category ?? '').toUpperCase()}
                </text>
                {/* Título (até 2 linhas) */}
                <text
                  x={(node?.x ?? 0) + 16}
                  y={titleStartY}
                  fill={isCompleted ? 'hsl(142 76% 60%)' : 'hsl(var(--foreground))'}
                  fontSize="13"
                  fontWeight="600"
                  className="pointer-events-none"
                >
                  {titleLines.map((line: string, li: number) => (
                    <tspan key={li} x={(node?.x ?? 0) + 16} dy={li === 0 ? 0 : 15}>
                      {line}
                    </tspan>
                  ))}
                </text>
                {/* Status */}
                {isCompleted && (
                  <g transform={`translate(${(node?.x ?? 0) + nodeWidth - 16}, ${(node?.y ?? 0) + 14})`}>
                    <circle r={8} fill="hsl(142 76% 36%)" />
                    <path d="M -3.5 0 L -1 2.5 L 3.5 -2.5" stroke="white" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                )}
                {isLocked && (
                  <g transform={`translate(${(node?.x ?? 0) + nodeWidth - 16}, ${(node?.y ?? 0) + 14})`} opacity="0.9">
                    <rect x={-5} y={-1.5} width={10} height={8} rx={1.5} fill="hsl(var(--muted-foreground))" />
                    <path d="M -3 -1.5 v-1.75 a3 3 0 0 1 6 0 v1.75" stroke="hsl(var(--muted-foreground))" strokeWidth="1.6" fill="none" />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

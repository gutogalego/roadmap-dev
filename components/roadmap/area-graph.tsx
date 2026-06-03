'use client';

import { useMemo, useRef, useEffect, useState } from 'react';
import { TopicData, CATEGORY_COLORS, ProgressMap } from '@/lib/types';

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
  h: number;
  lines: string[];
  topic: TopicData;
}

interface GraphEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  source: string;
  target: string;
}

function wrapTitle(title: string, maxChars: number): string[] {
  const words = (title ?? '').split(' ');
  const lines: string[] = [];
  let current = '';
  words.forEach((word: string) => {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  });
  if (current) lines.push(current);
  return lines;
}

export function AreaGraph({ topics, progress, onTopicClick }: AreaGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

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

    const nodeWidth = 200;
    const maxLineChars = 26;
    const xGap = 28;
    const yGap = 46;
    const paddingTop = 30;
    const paddingBottom = 30;

    const heightForLines = (count: number) => (count <= 1 ? 44 : count === 2 ? 56 : 70);

    const positions: NodePosition[] = [];
    const posMap = new Map<string, { x: number; y: number; halfH: number }>();
    let currentY = paddingTop;

    levels.forEach((level: string[]) => {
      const totalWidth = level.length * nodeWidth + (level.length - 1) * xGap;
      const startX = Math.max((containerWidth - totalWidth) / 2, 10);

      const levelNodes = level
        .map((id: string) => {
          const t = topicMap.get(id);
          if (!t) return null;
          const lines = wrapTitle(t?.title ?? '', maxLineChars);
          return { id, t, lines, h: heightForLines(lines.length) };
        })
        .filter(Boolean) as Array<{ id: string; t: TopicData; lines: string[]; h: number }>;

      const levelMaxH = Math.max(...levelNodes.map((n) => n.h), 44);

      levelNodes.forEach((n, colIdx: number) => {
        const x = startX + colIdx * (nodeWidth + xGap);
        const y = currentY + (levelMaxH - n.h) / 2;
        positions.push({ id: n.id, x, y, h: n.h, lines: n.lines, topic: n.t });
        posMap.set(n.id, { x: x + nodeWidth / 2, y: y + n.h / 2, halfH: n.h / 2 });
      });

      currentY += levelMaxH + yGap;
    });

    const graphEdges = edgeList
      .map((e: any) => {
        const from = posMap.get(e?.source ?? '');
        const to = posMap.get(e?.target ?? '');
        if (!from || !to) return null;
        return {
          x1: from.x,
          y1: from.y + from.halfH,
          x2: to.x,
          y2: to.y - to.halfH,
          source: e?.source ?? '',
          target: e?.target ?? '',
        };
      })
      .filter(Boolean) as GraphEdge[];

    const height = currentY - yGap + paddingBottom;

    return { nodePositions: positions, edges: graphEdges, svgHeight: height };
  }, [topics, containerWidth]);

  const hoveredTopic = hoveredId
    ? (nodePositions ?? []).find((n: NodePosition) => n?.id === hoveredId)?.topic
    : null;
  const hoveredColor = CATEGORY_COLORS[hoveredTopic?.category ?? ''] ?? '#06b6d4';

  // A linha termina na base da seta; a ponta da seta encosta no topo da caixa.
  // O offset dos pontos de controle tem um minimo pra garantir entrada vertical na seta.
  const edgePath = (e: GraphEdge, arrowH: number) => {
    const x1 = e?.x1 ?? 0;
    const y1 = e?.y1 ?? 0;
    const x2 = e?.x2 ?? 0;
    const endY = (e?.y2 ?? 0) - arrowH;
    const ctrlOffset = Math.max((endY - y1) / 2, 24);
    return `M ${x1} ${y1} C ${x1} ${y1 + ctrlOffset}, ${x2} ${endY - ctrlOffset}, ${x2} ${endY}`;
  };

  const arrowPoints = (e: GraphEdge, w: number, h: number) => {
    const x = e?.x2 ?? 0;
    const y = e?.y2 ?? 0;
    return `${x - w / 2},${y - h} ${x + w / 2},${y - h} ${x},${y}`;
  };

  const isHighlighted = (e: GraphEdge) =>
    hoveredId !== null && (e?.source === hoveredId || e?.target === hoveredId);

  return (
    <div ref={containerRef} className="w-full overflow-x-auto">
      <svg width={containerWidth} height={svgHeight} className="min-w-full">
        {/* Edges */}
        {(edges ?? []).map((e: GraphEdge, i: number) => {
          if (!e || isHighlighted(e)) return null;
          return (
            <g key={i} opacity={hoveredId ? 0.25 : 1} style={{ transition: 'opacity 0.15s' }}>
              <path
                d={edgePath(e, 7)}
                fill="none"
                stroke="hsl(var(--border))"
                strokeWidth="1.5"
              />
              <polygon points={arrowPoints(e, 8, 7)} fill="hsl(var(--muted-foreground))" opacity="0.5" />
            </g>
          );
        })}

        {/* Highlighted edges (on top) */}
        {(edges ?? []).map((e: GraphEdge, i: number) => {
          if (!e || !isHighlighted(e)) return null;
          return (
            <g key={`hl-${i}`}>
              <path
                d={edgePath(e, 9)}
                fill="none"
                stroke={hoveredColor}
                strokeWidth="2.5"
              />
              <polygon points={arrowPoints(e, 11, 10)} fill={hoveredColor} />
            </g>
          );
        })}

        {/* Nodes */}
        {(nodePositions ?? []).map((node: NodePosition) => {
          const t = node?.topic;
          if (!t) return null;
          const catColor = CATEGORY_COLORS[t?.category ?? ''] ?? '#06b6d4';
          const isCompleted = progress?.[t?.slug ?? ''] ?? false;
          const isHovered = hoveredId === node?.id;
          const nodeW = 200;
          const nodeH = node?.h ?? 44;
          const lines = node?.lines ?? [];
          const lineHeight = 14;
          const centerY = (node?.y ?? 0) + nodeH / 2;

          return (
            <g
              key={node?.id ?? ''}
              data-topic-trigger="true"
              onClick={() => onTopicClick?.(t)}
              onMouseEnter={() => setHoveredId(node?.id ?? null)}
              onMouseLeave={() => setHoveredId(null)}
              className="cursor-pointer"
              style={{ transition: 'transform 0.15s' }}
            >
              <rect
                x={node?.x ?? 0}
                y={node?.y ?? 0}
                width={nodeW}
                height={nodeH}
                rx={10}
                fill={isCompleted ? 'hsl(142 76% 36% / 0.12)' : 'hsl(var(--card))'}
                stroke={isHovered ? catColor : isCompleted ? 'hsl(142 76% 36% / 0.5)' : 'hsl(var(--border))'}
                strokeWidth={isHovered || isCompleted ? 2 : 1}
                className="transition-colors"
              />
              {isCompleted && (
                <circle
                  cx={(node?.x ?? 0) + 16}
                  cy={centerY}
                  r={6}
                  fill="hsl(142 76% 36%)"
                />
              )}
              {isCompleted && (
                <text
                  x={(node?.x ?? 0) + 16}
                  y={centerY + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="white"
                  fontSize="8"
                  fontWeight="bold"
                >
                  ✓
                </text>
              )}
              <text
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isCompleted ? 'hsl(142 76% 36%)' : catColor}
                fontSize="11"
                fontWeight="600"
                className="pointer-events-none"
              >
                {lines.map((line: string, i: number) => (
                  <tspan
                    key={i}
                    x={(node?.x ?? 0) + nodeW / 2 + (isCompleted ? 8 : 0)}
                    y={centerY + (i - (lines.length - 1) / 2) * lineHeight}
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

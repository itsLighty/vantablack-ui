'use client';

import React, { useState, useMemo, useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Box, Database, Globe, Monitor, Server } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

export interface TraceNode {
  id: string;
  label: string;
  type?: 'service' | 'database' | 'api' | 'client';
  x?: number;
  y?: number;
}

export interface TraceConnection {
  from: string;
  to: string;
  label?: string;
  type?: string;
}

export interface DependencyTraceProps {
  /** Nodes in the dependency graph. */
  nodes: TraceNode[];
  /** Connection links between nodes. */
  connections: TraceConnection[];
  /** Selected node handler. */
  onNodeSelect?: (id: string) => void;
  /** Hovered node handler. */
  onNodeHover?: (id: string | null) => void;
  /** Size of the node tile in pixels (Ore selectable minimum 54). Default is 54. */
  nodeSize?: number;
  /** Custom CSS class names. */
  className?: string;
}

/* Ore UI port
   - Nodes are Ore selectable icon tiles (dark Ore button, 27×27 units) holding
     a 2px-grid pixel icon, with a 30px dark Ore tag label under them. The
     active node is the current (green, sunk) tile; its label turns to the
     pastel green tag.
   - Wires are rasterised onto the 2px grid (Bresenham), dashed grey when idle
     and solid Ore green when traced. The graph is laid out in a 400×280 design
     space and mapped to real pixels so every pixel stays square and text 16px.
   - Surface = Ore popup body (#373a39) with a #585959 action strip as status bar. */

const VIEW_W = 400;
const VIEW_H = 280;
const snap2 = (v: number) => Math.round(v / 2) * 2;

const TYPE_ICON = {
  service: Server,
  database: Database,
  api: Globe,
  client: Monitor,
} as const;

/** Quadratic curve → points → 2px cells → one path of 2×2 squares (optionally dashed). */
function pixelWire(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, dashed: boolean): string {
  const steps = 16;
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    pts.push([Math.round(x / 2), Math.round(y / 2)]);
  }
  const seen = new Set<string>();
  let d = '';
  let n = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    let [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const dx = Math.abs(bx - ax), dy = -Math.abs(by - ay);
    const sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      const k = `${ax},${ay}`;
      if (!seen.has(k)) {
        seen.add(k);
        if (!dashed || n % 4 < 2) d += `M${ax * 2} ${ay * 2}h2v2h-2z`;
        n++;
      }
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  }
  return d;
}

export const DependencyTrace: React.FC<DependencyTraceProps> = ({
  nodes,
  connections,
  onNodeSelect,
  onNodeHover,
  nodeSize = 54,
  className,
}) => {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ w: VIEW_W, h: VIEW_H });

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setStage({ w: snap2(el.clientWidth) || VIEW_W, h: snap2(el.clientHeight) || VIEW_H });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Position nodes nicely on SVG canvas (hierarchical / circular layout)
  const positionedNodes = useMemo(() => {
    return nodes.map((node, i) => {
      if (node.x !== undefined && node.y !== undefined) return node;
      // Default radial positioning
      const total = nodes.length;
      if (total === 1) return { ...node, x: 200, y: 150 };
      const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
      const radiusX = 140;
      const radiusY = 80;
      return {
        ...node,
        x: 200 + radiusX * Math.cos(angle),
        y: 140 + radiusY * Math.sin(angle),
      };
    });
  }, [nodes]);

  // Design space → real pixels (positions stretch to fill; nodes and text keep
  // their native size), snapped to the GUI grid.
  const sx = stage.w / VIEW_W;
  const sy = stage.h / VIEW_H;
  const toPx = (x: number, y: number): [number, number] => [snap2(x * sx), snap2(y * sy)];
  const slot = Math.max(54, snap2(nodeSize));
  // Tag labels may not run into a neighbour on the same row (or past the
  // popup's 20px margin): each gets its own max width, at most 200px; longer
  // labels truncate.
  const labelMax = (id: string, x: number, y: number) => {
    const [px, py] = toPx(x, y);
    let room = 2 * (Math.min(px, stage.w - px) + 20);
    for (const other of positionedNodes) {
      if (other.id === id || other.x === undefined || other.y === undefined) continue;
      const [ox, oy] = toPx(other.x, other.y);
      if (Math.abs(oy - py) < slot) room = Math.min(room, Math.abs(ox - px) - 8);
    }
    // a multiple of 4px, so the centred box sits on whole pixels
    return Math.max(slot, Math.min(200, Math.floor(room / 4) * 4));
  };

  const activeId = hoveredNodeId || selectedNodeId;

  // Set of node IDs connected to the currently active node
  const connectedNodeIds = useMemo(() => {
    if (!activeId) return new Set<string>();
    const ids = new Set<string>([activeId]);
    connections.forEach((conn) => {
      if (conn.from === activeId) ids.add(conn.to);
      if (conn.to === activeId) ids.add(conn.from);
    });
    return ids;
  }, [activeId, connections]);

  const handleHover = (id: string | null) => {
    setHoveredNodeId(id);
    if (onNodeHover) onNodeHover(id);
  };

  const handleSelect = (id: string) => {
    setSelectedNodeId(id === selectedNodeId ? null : id);
    if (onNodeSelect) onNodeSelect(id);
  };

  return (
    <div
      role="region"
      aria-label="Dependency Relationship Graph"
      className={cn(
        'relative flex h-[420px] w-full flex-col overflow-hidden mc-popup-frame select-none',
        className
      )}
    >
      <div ref={stageRef} className="relative m-[20px] mb-[28px] min-h-0 flex-1">
        <svg className="absolute inset-0" width={stage.w} height={stage.h} viewBox={`0 0 ${stage.w} ${stage.h}`} shapeRendering="crispEdges" aria-hidden>
          {/* Draw Connection Lines */}
          {connections.map((conn, idx) => {
            const fromNode = positionedNodes.find((n) => n.id === conn.from);
            const toNode = positionedNodes.find((n) => n.id === conn.to);
            if (!fromNode || !toNode || fromNode.x === undefined || fromNode.y === undefined || toNode.x === undefined || toNode.y === undefined) {
              return null;
            }

            const isConnected = activeId && (conn.from === activeId || conn.to === activeId);
            const isDimmed = activeId && !isConnected;

            // Same gentle curve as before, now rasterised to GUI pixels
            const [fx, fy] = toPx(fromNode.x, fromNode.y);
            const [tx, ty] = toPx(toNode.x, toNode.y);
            const [mx, my] = toPx((fromNode.x + toNode.x) / 2, (fromNode.y + toNode.y) / 2 - 15);

            return (
              <g key={`${conn.from}-${conn.to}-${idx}`}>
                {/* Main wire */}
                <motion.path
                  d={pixelWire(fx, fy, mx, my, tx, ty, !isConnected)}
                  fill={isConnected ? '#9ddf77' : '#8c8d90'}
                  animate={{
                    opacity: isDimmed ? 0.25 : 1,
                  }}
                  transition={motionTransitions.springSnappy}
                />
              </g>
            );
          })}
        </svg>

        {/* Draw Nodes */}
        {positionedNodes.map((node) => {
          if (node.x === undefined || node.y === undefined) return null;
          const isCurrentActive = activeId === node.id;
          const isConnected = connectedNodeIds.has(node.id);
          const isDimmed = activeId !== null && !isConnected;
          const [px, py] = toPx(node.x, node.y);
          const labelW = labelMax(node.id, node.x, node.y);
          const Icon = node.type ? TYPE_ICON[node.type] : Box;

          return (
            <div
              key={node.id}
              className="absolute"
              style={{ left: px - slot / 2, top: py - slot / 2, width: slot, height: slot }}
            >
              <motion.button
                type="button"
                aria-label={node.label}
                aria-pressed={selectedNodeId === node.id}
                onClick={() => handleSelect(node.id)}
                onMouseEnter={() => handleHover(node.id)}
                onMouseLeave={() => handleHover(null)}
                onFocus={() => handleHover(node.id)}
                onBlur={() => handleHover(null)}
                className={cn(
                  'mc-button mc-selectable relative grid size-full place-items-center',
                  isCurrentActive ? 'mc-button-current' : 'mc-button-general'
                )}
                animate={{
                  opacity: isDimmed ? 0.35 : 1,
                }}
                transition={motionTransitions.springSnappy}
              >
                <Icon className="size-6" />
              </motion.button>

              {/* Node label: Ore tag (30px), dark when idle, pastel green
                  when traced. Centred by flex (no -50% transform) so the
                  pixel text stays on whole pixels. */}
              <div
                className="pointer-events-none absolute top-full mt-[6px] flex justify-center"
                style={{ left: -(labelW - slot) / 2, width: labelW }}
              >
                <motion.span
                  className={cn(
                    'mc-tag block max-w-full overflow-hidden text-ellipsis text-base whitespace-nowrap',
                    isCurrentActive ? 'mc-tag-green' : 'mc-tag-dark'
                  )}
                  animate={{ opacity: isDimmed ? 0.35 : 1 }}
                >
                  {node.label}
                </motion.span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Status bar */}
      <div className="mc-popup-actions pointer-events-none flex min-h-[44px] items-center justify-between gap-3 px-[12px] text-base text-[#e3e3e5]">
        <span className={cn('min-w-0 truncate', activeId && 'text-[#ffffff]')}>
          {activeId ? `Selected: ${activeId}` : 'Hover node to trace dependencies'}
        </span>
        <span className="shrink-0">
          {connections.length}
          <span className="hidden sm:inline"> connections</span>
          <span className="sm:hidden"> links</span>
        </span>
      </div>
    </div>
  );
};

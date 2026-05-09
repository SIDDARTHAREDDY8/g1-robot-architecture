// =============================================================
// ArchDiagram.tsx — Interactive SVG Architecture Diagram
// Design: Industrial Cyberpunk / Technical Blueprint
// =============================================================

import { useState, useRef } from "react";
import { nodes, edges, LAYER_COLORS, LAYER_LABELS, type ArchNode, type ArchEdge, type LayerType } from "@/lib/architectureData";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  onNodeSelect: (node: ArchNode | null) => void;
  selectedNodeId: string | null;
}

const EDGE_COLORS: Record<ArchEdge["type"], string> = {
  data: "#00e5ff",
  control: "#ffb300",
  safety: "#ff4444",
  fallback: "#a78bfa",
};

const LAYER_ORDER: LayerType[] = ["hardware", "ai", "ros2", "server"];
const LAYER_Y: Record<LayerType, number> = {
  hardware: 20,
  ai: 20,
  ros2: 20,
  server: 20,
};

// SVG viewport
const SVG_W = 1280;
const SVG_H = 520;

function getNodeCenter(node: ArchNode) {
  return { x: node.x + node.width / 2, y: node.y + node.height / 2 };
}

function getEdgePath(from: ArchNode, to: ArchNode): string {
  const f = getNodeCenter(from);
  const t = getNodeCenter(to);
  const dx = t.x - f.x;
  const cx1 = f.x + dx * 0.45;
  const cx2 = t.x - dx * 0.45;
  return `M ${f.x} ${f.y} C ${cx1} ${f.y}, ${cx2} ${t.y}, ${t.x} ${t.y}`;
}

export default function ArchDiagram({ onNodeSelect, selectedNodeId }: Props) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null);

  const activeId = selectedNodeId || hoveredNode;

  // Determine which edges are connected to the active node
  const connectedEdgeIds = new Set<string>();
  const connectedNodeIds = new Set<string>();
  if (activeId) {
    edges.forEach((e) => {
      if (e.from === activeId || e.to === activeId) {
        connectedEdgeIds.add(e.id);
        connectedNodeIds.add(e.from);
        connectedNodeIds.add(e.to);
      }
    });
  }

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  // Group nodes by layer for background panels
  const layerGroups: Record<LayerType, ArchNode[]> = {
    hardware: [], ai: [], ros2: [], server: [],
  };
  nodes.forEach((n) => layerGroups[n.layer].push(n));

  function getLayerBounds(layerNodes: ArchNode[]) {
    if (!layerNodes.length) return null;
    const pad = 18;
    const minX = Math.min(...layerNodes.map((n) => n.x)) - pad;
    const minY = Math.min(...layerNodes.map((n) => n.y)) - 36;
    const maxX = Math.max(...layerNodes.map((n) => n.x + n.width)) + pad;
    const maxY = Math.max(...layerNodes.map((n) => n.y + n.height)) + pad;
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="w-full"
        style={{ minWidth: 760, background: "transparent" }}
      >
        <defs>
          {/* Arrow markers */}
          {(["data", "control", "safety", "fallback"] as const).map((type) => (
            <marker
              key={type}
              id={`arrow-${type}`}
              markerWidth="8" markerHeight="8"
              refX="6" refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L8,3 z" fill={EDGE_COLORS[type]} opacity="0.85" />
            </marker>
          ))}
          {/* Glow filters */}
          <filter id="glow-cyan" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-amber" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="glow-node" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          {/* Animated dash pattern for data flows */}
          <style>{`
            .flow-anim { stroke-dasharray: 7 4; animation: flowDash 0.7s linear infinite; }
            @keyframes flowDash { to { stroke-dashoffset: -11; } }
            .node-hover { transition: filter 0.15s; }
          `}</style>
        </defs>

        {/* Layer background panels */}
        {LAYER_ORDER.map((layer) => {
          const bounds = getLayerBounds(layerGroups[layer]);
          if (!bounds) return null;
          const c = LAYER_COLORS[layer];
          return (
            <g key={layer}>
              <rect
                x={bounds.x} y={bounds.y} width={bounds.w} height={bounds.h}
                rx={8}
                fill={c.bg}
                stroke={c.border}
                strokeWidth={1}
                opacity={0.85}
              />
              <text
                x={bounds.x + 10} y={bounds.y + 20}
                fill={c.text}
                fontSize={10}
                fontFamily="'JetBrains Mono', monospace"
                fontWeight={600}
                opacity={0.9}
              >
                {LAYER_LABELS[layer].toUpperCase()}
              </text>
            </g>
          );
        })}

        {/* Edges */}
        {edges.map((edge) => {
          const fromNode = nodeMap[edge.from];
          const toNode = nodeMap[edge.to];
          if (!fromNode || !toNode) return null;
          const path = getEdgePath(fromNode, toNode);
          const color = EDGE_COLORS[edge.type];
          const isActive = activeId
            ? connectedEdgeIds.has(edge.id)
            : true;
          const isHovered = hoveredEdge === edge.id;
          const opacity = activeId ? (isActive ? 1 : 0.08) : 0.55;

          return (
            <g key={edge.id}>
              {/* Invisible thick hit area */}
              <path
                d={path}
                fill="none"
                stroke="transparent"
                strokeWidth={12}
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHoveredEdge(edge.id)}
                onMouseLeave={() => setHoveredEdge(null)}
              />
              <path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth={isHovered ? 2.5 : 1.5}
                opacity={opacity}
                markerEnd={`url(#arrow-${edge.type})`}
                className={edge.animated && isActive ? "flow-anim" : ""}
                style={{ transition: "opacity 0.2s, stroke-width 0.15s" }}
              />
              {/* Edge label on hover */}
              {isHovered && (() => {
                const f = getNodeCenter(fromNode);
                const t = getNodeCenter(toNode);
                const mx = (f.x + t.x) / 2;
                const my = (f.y + t.y) / 2;
                return (
                  <g>
                    <rect x={mx - 50} y={my - 11} width={100} height={18} rx={3}
                      fill="#0d1117" stroke={color} strokeWidth={0.8} opacity={0.95} />
                    <text x={mx} y={my + 3} textAnchor="middle"
                      fill={color} fontSize={9} fontFamily="'JetBrains Mono', monospace">
                      {edge.label}
                    </text>
                  </g>
                );
              })()}
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const c = LAYER_COLORS[node.layer];
          const isSelected = selectedNodeId === node.id;
          const isHovered = hoveredNode === node.id;
          const isConnected = connectedNodeIds.has(node.id);
          const isActive = !activeId || isSelected || isConnected || (hoveredNode === node.id);
          const opacity = activeId ? (isActive ? 1 : 0.15) : 1;
          const glowFilter = (isSelected || isHovered) ? "url(#glow-node)" : undefined;

          return (
            <g
              key={node.id}
              style={{ cursor: "pointer", opacity, transition: "opacity 0.2s" }}
              onClick={() => onNodeSelect(isSelected ? null : node)}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              filter={glowFilter}
            >
              {/* Node background */}
              <rect
                x={node.x} y={node.y}
                width={node.width} height={node.height}
                rx={5}
                fill={c.bg}
                stroke={isSelected ? "#ffffff" : isHovered ? c.text : c.border}
                strokeWidth={isSelected ? 2 : isHovered ? 1.8 : 1}
              />
              {/* Left accent bar */}
              <rect
                x={node.x} y={node.y}
                width={3} height={node.height}
                rx={2}
                fill={c.border}
                opacity={isSelected || isHovered ? 1 : 0.7}
              />
              {/* Node label */}
              <text
                x={node.x + 14} y={node.y + (node.sublabel ? 20 : 28)}
                fill={isSelected || isHovered ? "#ffffff" : c.text}
                fontSize={11}
                fontFamily="'Space Grotesk', sans-serif"
                fontWeight={600}
              >
                {node.label}
              </text>
              {node.sublabel && (
                <text
                  x={node.x + 14} y={node.y + 36}
                  fill={c.text}
                  fontSize={9}
                  fontFamily="'JetBrains Mono', monospace"
                  opacity={0.7}
                >
                  {node.sublabel}
                </text>
              )}
              {/* Selected indicator dot */}
              {isSelected && (
                <circle cx={node.x + node.width - 10} cy={node.y + 10} r={4} fill={c.text} />
              )}
            </g>
          );
        })}

        {/* Legend */}
        <g transform={`translate(10, ${SVG_H - 60})`}>
          {(["data", "control", "safety", "fallback"] as const).map((type, i) => (
            <g key={type} transform={`translate(${i * 140}, 0)`}>
              <line x1={0} y1={8} x2={28} y2={8}
                stroke={EDGE_COLORS[type]} strokeWidth={1.5}
                strokeDasharray={type === "data" ? "6 3" : "none"}
                markerEnd={`url(#arrow-${type})`} />
              <text x={34} y={12}
                fill="#94a3b8" fontSize={9}
                fontFamily="'JetBrains Mono', monospace">
                {type.charAt(0).toUpperCase() + type.slice(1)} Flow
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

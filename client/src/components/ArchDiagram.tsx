// Plain engineer-style SVG diagram — white background, gray/blue boxes, black arrows
// Looks like a draw.io or Lucidchart diagram, not a product UI

import { useState } from "react";
import { nodes, edges, type ArchNode, type ArchEdge, type LayerType } from "@/lib/architectureData";

interface Props {
  onNodeSelect: (node: ArchNode | null) => void;
  selectedNodeId: string | null;
}

// Plain, muted colors per layer — like draw.io defaults
const LAYER_STYLE: Record<LayerType, { bg: string; border: string; text: string; groupBg: string; groupBorder: string }> = {
  hardware: { bg: "#f5f5f5", border: "#666", text: "#111", groupBg: "#fafafa", groupBorder: "#aaa" },
  ai:       { bg: "#dbeafe", border: "#3b82f6", text: "#1e3a5f", groupBg: "#eff6ff", groupBorder: "#93c5fd" },
  ros2:     { bg: "#fef9c3", border: "#ca8a04", text: "#713f12", groupBg: "#fefce8", groupBorder: "#fde047" },
  server:   { bg: "#dcfce7", border: "#16a34a", text: "#14532d", groupBg: "#f0fdf4", groupBorder: "#86efac" },
};

const EDGE_STYLE: Record<ArchEdge["type"], { stroke: string; dash?: string; label: string }> = {
  data:     { stroke: "#333",   label: "" },
  control:  { stroke: "#b45309", label: "" },
  safety:   { stroke: "#dc2626", dash: "none", label: "" },
  fallback: { stroke: "#7c3aed", dash: "5,4",  label: "" },
};

const SVG_W = 1240;
const SVG_H = 500;

function getNodeCenter(n: ArchNode) {
  return { x: n.x + n.width / 2, y: n.y + n.height / 2 };
}

function getEdgePath(from: ArchNode, to: ArchNode): string {
  const f = getNodeCenter(from);
  const t = getNodeCenter(to);
  const dx = t.x - f.x;
  const cx1 = f.x + dx * 0.5;
  const cx2 = t.x - dx * 0.5;
  return `M ${f.x} ${f.y} C ${cx1} ${f.y}, ${cx2} ${t.y}, ${t.x} ${t.y}`;
}

export default function ArchDiagram({ onNodeSelect, selectedNodeId }: Props) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null);

  const activeId = selectedNodeId || hoveredNode;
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

  // Group bounds
  const layerGroups: Record<LayerType, ArchNode[]> = { hardware: [], ai: [], ros2: [], server: [] };
  nodes.forEach((n) => layerGroups[n.layer].push(n));

  function getLayerBounds(layerNodes: ArchNode[]) {
    if (!layerNodes.length) return null;
    const pad = 16;
    const minX = Math.min(...layerNodes.map((n) => n.x)) - pad;
    const minY = Math.min(...layerNodes.map((n) => n.y)) - 32;
    const maxX = Math.max(...layerNodes.map((n) => n.x + n.width)) + pad;
    const maxY = Math.max(...layerNodes.map((n) => n.y + n.height)) + pad;
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        style={{ width: "100%", minWidth: 720, background: "#fff" }}
      >
        <defs>
          {(["data", "control", "safety", "fallback"] as const).map((type) => (
            <marker key={type} id={`arr-${type}`} markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill={EDGE_STYLE[type].stroke} />
            </marker>
          ))}
        </defs>

        {/* Layer group backgrounds */}
        {(["hardware", "ai", "ros2", "server"] as const).map((layer) => {
          const bounds = getLayerBounds(layerGroups[layer]);
          if (!bounds) return null;
          const s = LAYER_STYLE[layer];
          return (
            <g key={layer}>
              <rect x={bounds.x} y={bounds.y} width={bounds.w} height={bounds.h}
                rx={4} fill={s.groupBg} stroke={s.groupBorder} strokeWidth={1} strokeDasharray="4,3" />
              <text x={bounds.x + 8} y={bounds.y + 18}
                fill={s.border} fontSize={10} fontFamily="system-ui, sans-serif" fontWeight={600}>
                {layer === "hardware" ? "Hardware" :
                 layer === "ai" ? "Jetson Orin NX — AI Compute" :
                 layer === "ros2" ? "ROS2 Middleware" : "Local Server"}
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
          const s = EDGE_STYLE[edge.type];
          const isActive = activeId ? connectedEdgeIds.has(edge.id) : true;
          const isHovered = hoveredEdge === edge.id;
          const opacity = activeId ? (isActive ? 1 : 0.1) : 0.65;

          return (
            <g key={edge.id}>
              <path d={path} fill="none" stroke="transparent" strokeWidth={10}
                style={{ cursor: "default" }}
                onMouseEnter={() => setHoveredEdge(edge.id)}
                onMouseLeave={() => setHoveredEdge(null)} />
              <path d={path} fill="none"
                stroke={s.stroke}
                strokeWidth={isHovered ? 2 : 1.2}
                strokeDasharray={s.dash}
                opacity={opacity}
                markerEnd={`url(#arr-${edge.type})`} />
              {/* Edge label on hover */}
              {isHovered && (() => {
                const f = getNodeCenter(fromNode);
                const t = getNodeCenter(toNode);
                const mx = (f.x + t.x) / 2;
                const my = (f.y + t.y) / 2 - 2;
                return (
                  <g>
                    <rect x={mx - 48} y={my - 10} width={96} height={16} rx={2}
                      fill="#fff" stroke={s.stroke} strokeWidth={0.8} />
                    <text x={mx} y={my + 3} textAnchor="middle"
                      fill={s.stroke} fontSize={9} fontFamily="monospace">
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
          const s = LAYER_STYLE[node.layer];
          const isSelected = selectedNodeId === node.id;
          const isHovered = hoveredNode === node.id;
          const isConnected = connectedNodeIds.has(node.id);
          const isActive = !activeId || isSelected || isConnected || isHovered;
          const opacity = activeId ? (isActive ? 1 : 0.2) : 1;

          return (
            <g key={node.id}
              style={{ cursor: "pointer", opacity }}
              onClick={() => onNodeSelect(isSelected ? null : node)}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
            >
              <rect x={node.x} y={node.y} width={node.width} height={node.height}
                rx={3}
                fill={s.bg}
                stroke={isSelected ? "#111" : isHovered ? s.border : s.border}
                strokeWidth={isSelected ? 2 : 1} />
              <text x={node.x + node.width / 2} y={node.y + (node.sublabel ? 19 : 26)}
                textAnchor="middle"
                fill={s.text}
                fontSize={10.5}
                fontFamily="system-ui, sans-serif"
                fontWeight={600}>
                {node.label}
              </text>
              {node.sublabel && (
                <text x={node.x + node.width / 2} y={node.y + 33}
                  textAnchor="middle"
                  fill={s.text}
                  fontSize={9}
                  fontFamily="monospace"
                  opacity={0.75}>
                  {node.sublabel}
                </text>
              )}
            </g>
          );
        })}

        {/* Legend */}
        <g transform={`translate(8, ${SVG_H - 52})`}>
          <text x={0} y={0} fontSize={9} fill="#888" fontFamily="system-ui, sans-serif">Legend:</text>
          {(["data", "control", "safety", "fallback"] as const).map((type, i) => {
            const s = EDGE_STYLE[type];
            const labels = { data: "Data flow", control: "Control / ROS2", safety: "Safety (E-Stop)", fallback: "Fallback path" };
            return (
              <g key={type} transform={`translate(${i * 130}, 12)`}>
                <line x1={0} y1={6} x2={24} y2={6}
                  stroke={s.stroke} strokeWidth={1.5}
                  strokeDasharray={s.dash}
                  markerEnd={`url(#arr-${type})`} />
                <text x={28} y={10} fontSize={9} fill="#555" fontFamily="system-ui, sans-serif">
                  {labels[type]}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

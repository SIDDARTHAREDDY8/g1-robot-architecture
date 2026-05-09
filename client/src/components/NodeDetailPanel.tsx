// Plain engineer-style detail panel — white bg, simple borders, no glow

import { type ArchNode } from "@/lib/architectureData";
import { X } from "lucide-react";

interface Props {
  node: ArchNode | null;
  onClose: () => void;
}

const LAYER_LABEL: Record<string, string> = {
  hardware: "Hardware",
  ai: "AI / Jetson",
  ros2: "ROS2",
  server: "Server",
};

const LAYER_COLOR: Record<string, string> = {
  hardware: "#555",
  ai: "#2563eb",
  ros2: "#b45309",
  server: "#16a34a",
};

export default function NodeDetailPanel({ node, onClose }: Props) {
  if (!node) return null;

  const color = LAYER_COLOR[node.layer] || "#333";

  return (
    <div style={{ padding: "14px 16px", background: "#fff", height: "100%", overflowY: "auto" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div>
          <span style={{ fontSize: 10, fontFamily: "monospace", background: "#f0f0f0", border: "1px solid #ddd", borderRadius: 2, padding: "1px 6px", color: "#555" }}>
            {LAYER_LABEL[node.layer]}
          </span>
          <h3 style={{ fontSize: 13, fontWeight: 700, margin: "6px 0 0", color: "#111", fontFamily: "system-ui, sans-serif" }}>
            {node.label}
          </h3>
          {node.sublabel && (
            <p style={{ fontSize: 11, fontFamily: "monospace", color, margin: "2px 0 0" }}>{node.sublabel}</p>
          )}
        </div>
        <button onClick={onClose}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#888", padding: 2 }}>
          <X size={14} />
        </button>
      </div>

      {/* Tech */}
      {node.tech && (
        <div style={{ marginBottom: 10, fontSize: 12, fontFamily: "monospace", color, background: "#f8f8f8", border: "1px solid #e5e5e5", borderRadius: 2, padding: "4px 8px" }}>
          {node.tech}
        </div>
      )}

      {/* Latency */}
      {node.latency && (
        <div style={{ marginBottom: 10, fontSize: 12, color: "#555" }}>
          <span style={{ fontWeight: 600 }}>Latency:</span> {node.latency}
        </div>
      )}

      {/* Description */}
      <p style={{ fontSize: 12.5, lineHeight: 1.65, color: "#333", marginBottom: 12, fontFamily: "system-ui, sans-serif" }}>
        {node.description}
      </p>

      {/* Details */}
      <div>
        <p style={{ fontSize: 11, fontFamily: "monospace", color: "#888", marginBottom: 6 }}>// notes</p>
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          {node.details.map((d, i) => (
            <li key={i} style={{ fontSize: 12, lineHeight: 1.6, color: "#444", marginBottom: 3, fontFamily: "system-ui, sans-serif" }}>
              {d}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

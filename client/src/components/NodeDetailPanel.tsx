// =============================================================
// NodeDetailPanel.tsx — Slide-in detail panel for selected node
// Design: Industrial Cyberpunk / Technical Blueprint
// =============================================================

import { motion, AnimatePresence } from "framer-motion";
import { X, Cpu, Clock, ChevronRight } from "lucide-react";
import { type ArchNode, LAYER_COLORS, LAYER_LABELS } from "@/lib/architectureData";

interface Props {
  node: ArchNode | null;
  onClose: () => void;
}

export default function NodeDetailPanel({ node, onClose }: Props) {
  return (
    <AnimatePresence>
      {node && (
        <motion.div
          key={node.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="flex flex-col h-full"
          style={{
            background: "oklch(0.10 0.009 240)",
            borderLeft: `2px solid ${LAYER_COLORS[node.layer].border}`,
          }}
        >
          {/* Header */}
          <div className="flex items-start justify-between p-4 pb-3"
            style={{ borderBottom: "1px solid oklch(0.20 0.01 240)" }}>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="text-xs font-mono px-2 py-0.5 rounded border"
                  style={{
                    color: LAYER_COLORS[node.layer].text,
                    borderColor: LAYER_COLORS[node.layer].border,
                    background: LAYER_COLORS[node.layer].bg,
                  }}
                >
                  {LAYER_LABELS[node.layer].split(" ")[0].toUpperCase()}
                </span>
              </div>
              <h3 className="text-base font-bold leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#f1f5f9" }}>
                {node.label}
              </h3>
              {node.sublabel && (
                <p className="text-xs font-mono mt-0.5" style={{ color: LAYER_COLORS[node.layer].text }}>
                  {node.sublabel}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="ml-2 p-1 rounded hover:bg-white/10 transition-colors"
              style={{ color: "#64748b" }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Tech badge */}
            {node.tech && (
              <div className="flex items-center gap-2">
                <Cpu size={13} style={{ color: LAYER_COLORS[node.layer].text }} />
                <span className="text-xs font-mono" style={{ color: LAYER_COLORS[node.layer].text }}>
                  {node.tech}
                </span>
              </div>
            )}

            {/* Latency */}
            {node.latency && (
              <div className="flex items-center gap-2">
                <Clock size={13} style={{ color: "#94a3b8" }} />
                <span className="text-xs font-mono text-slate-400">
                  Latency: <span style={{ color: "#00e5ff" }}>{node.latency}</span>
                </span>
              </div>
            )}

            {/* Description */}
            <p className="text-sm leading-relaxed" style={{ color: "#cbd5e1", fontFamily: "'Inter', sans-serif" }}>
              {node.description}
            </p>

            {/* Details list */}
            <div>
              <p className="text-xs font-mono mb-2" style={{ color: "#64748b" }}>// IMPLEMENTATION NOTES</p>
              <ul className="space-y-2">
                {node.details.map((detail, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs" style={{ color: "#94a3b8", fontFamily: "'Inter', sans-serif" }}>
                    <ChevronRight size={12} className="mt-0.5 flex-shrink-0" style={{ color: LAYER_COLORS[node.layer].text }} />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

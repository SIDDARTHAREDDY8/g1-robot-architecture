// =============================================================
// LatencyTable.tsx — Latency budget breakdown with visual bars
// Design: Industrial Cyberpunk / Technical Blueprint
// =============================================================

import { latencyBudget } from "@/lib/architectureData";
import { motion } from "framer-motion";

const MAX_MS = 1600;

const STAGE_COLORS = [
  "#00e5ff", "#00c8e0", "#00aacc", "#0090b8",
  "#0078a4", "#0060a0", "#1a4a8a",
];

export default function LatencyTable() {
  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-1 h-5 rounded" style={{ background: "#00e5ff" }} />
        <h2 className="text-base font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#f1f5f9" }}>
          End-to-End Latency Budget
        </h2>
        <span className="text-xs font-mono px-2 py-0.5 rounded border border-cyan-800 text-cyan-400 bg-cyan-950/40">
          Wake Word → First Spoken Word
        </span>
      </div>

      <div className="space-y-2">
        {latencyBudget.map((row, i) => {
          const isTotal = row.stage.includes("Total");
          const barWidth = (row.typical / MAX_MS) * 100;
          const color = isTotal ? "#ffb300" : STAGE_COLORS[i % STAGE_COLORS.length];

          return (
            <div
              key={row.stage}
              className="rounded p-3"
              style={{
                background: isTotal ? "rgba(255,179,0,0.06)" : "oklch(0.12 0.009 240)",
                border: `1px solid ${isTotal ? "rgba(255,179,0,0.3)" : "oklch(0.20 0.01 240)"}`,
              }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="text-xs font-semibold truncate"
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      color: isTotal ? "#ffb300" : "#e2e8f0",
                    }}
                  >
                    {row.stage}
                  </span>
                  <span className="text-xs font-mono hidden sm:inline" style={{ color: "#475569" }}>
                    {row.tech}
                  </span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                  <span className="text-xs font-mono" style={{ color: "#64748b" }}>
                    {row.min}–{row.max} ms
                  </span>
                  <span
                    className="text-sm font-bold font-mono w-16 text-right"
                    style={{ color }}
                  >
                    ~{row.typical} ms
                  </span>
                </div>
              </div>

              {/* Bar */}
              <div className="h-1.5 rounded-full" style={{ background: "oklch(0.18 0.01 240)" }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: color, opacity: isTotal ? 1 : 0.8 }}
                  initial={{ width: 0 }}
                  animate={{ width: `${barWidth}%` }}
                  transition={{ duration: 0.8, delay: i * 0.07, ease: "easeOut" }}
                />
              </div>

              {/* Note */}
              <p className="text-xs mt-1.5" style={{ color: "#475569", fontFamily: "'Inter', sans-serif" }}>
                {row.note}
              </p>
            </div>
          );
        })}
      </div>

      <p className="text-xs mt-3 font-mono" style={{ color: "#334155" }}>
        * Measured on Jetson Orin NX 16GB. Streaming TTS reduces perceived latency by ~40%.
      </p>
    </div>
  );
}

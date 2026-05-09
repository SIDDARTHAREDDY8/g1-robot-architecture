// =============================================================
// Home.tsx — Main page for G1 Robot Architecture Explorer
// Design: Industrial Cyberpunk / Technical Blueprint
// Colors: #0d1117 bg, #00e5ff AI/cyan, #ffb300 ROS2/amber, #00ff88 server/green
// Fonts: Space Grotesk (headings), JetBrains Mono (code), Inter (body)
// =============================================================

import { useState } from "react";
import { motion } from "framer-motion";
import ArchDiagram from "@/components/ArchDiagram";
import NodeDetailPanel from "@/components/NodeDetailPanel";
import LatencyTable from "@/components/LatencyTable";
import CodeSnippets from "@/components/CodeSnippets";
import { type ArchNode, LAYER_COLORS, LAYER_LABELS } from "@/lib/architectureData";
import { Bot, Layers, Clock, Code2, ChevronDown, ExternalLink } from "lucide-react";

const NAV_ITEMS = [
  { id: "diagram", label: "Architecture", icon: Layers },
  { id: "latency", label: "Latency Budget", icon: Clock },
  { id: "code", label: "Code Snippets", icon: Code2 },
];

const LAYER_LEGEND = (["hardware", "ai", "ros2", "server"] as const).map((l) => ({
  layer: l,
  label: LAYER_LABELS[l],
  color: LAYER_COLORS[l].border,
}));

export default function Home() {
  const [selectedNode, setSelectedNode] = useState<ArchNode | null>(null);
  const [activeSection, setActiveSection] = useState("diagram");

  function scrollTo(id: string) {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "oklch(0.09 0.008 240)" }}>

      {/* ── Top Nav ──────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-5 py-3"
        style={{
          background: "oklch(0.10 0.009 240)",
          borderBottom: "1px solid oklch(0.18 0.01 240)",
          backdropFilter: "blur(8px)",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded" style={{ background: "rgba(0,229,255,0.1)", border: "1px solid rgba(0,229,255,0.3)" }}>
            <Bot size={18} style={{ color: "#00e5ff" }} />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-none" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#f1f5f9" }}>
              Unitree G1 AI Interaction Stack
            </h1>
            <p className="text-xs font-mono mt-0.5" style={{ color: "#475569" }}>
              Stokes Robotics — 2026 Summer Intern Assessment
            </p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded transition-all"
              style={{
                color: activeSection === id ? "#00e5ff" : "#64748b",
                background: activeSection === id ? "rgba(0,229,255,0.08)" : "transparent",
              }}
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-2 py-1 rounded" style={{ background: "rgba(0,255,136,0.08)", color: "#00ff88", border: "1px solid rgba(0,255,136,0.2)" }}>
            ● LIVE
          </span>
          <span className="text-xs font-mono hidden sm:inline" style={{ color: "#334155" }}>
            Siddartha Reddy Chinthala
          </span>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="px-5 pt-8 pb-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-mono px-2 py-0.5 rounded" style={{ background: "rgba(0,229,255,0.08)", color: "#00e5ff", border: "1px solid rgba(0,229,255,0.2)" }}>
                SYSTEM DESIGN
              </span>
              <span className="text-xs font-mono" style={{ color: "#334155" }}>// office + factory deployment</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-2 leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#f1f5f9" }}>
              AI Interaction Stack for the{" "}
              <span style={{ color: "#00e5ff" }} className="text-glow-cyan">Unitree G1</span>{" "}
              Humanoid Robot
            </h2>
            <p className="text-sm max-w-2xl" style={{ color: "#94a3b8", fontFamily: "'Inter', sans-serif", lineHeight: 1.7 }}>
              A complete end-to-end architecture covering wake word detection, speech-to-text, local LLM inference with RAG, text-to-speech, ROS2 navigation, and safety-critical emergency stop — all running on the onboard NVIDIA Jetson Orin NX with no cloud dependency.
            </p>
          </motion.div>

          {/* Layer legend */}
          <div className="flex flex-wrap gap-2 mt-4">
            {LAYER_LEGEND.map(({ layer, label, color }) => (
              <div key={layer} className="flex items-center gap-1.5 text-xs font-mono px-2 py-1 rounded"
                style={{ background: LAYER_COLORS[layer].bg, border: `1px solid ${color}`, color }}>
                <div className="w-2 h-2 rounded-sm" style={{ background: color }} />
                {label.split(" (")[0]}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Main Content ─────────────────────────────────────── */}
      <main className="flex-1 px-5 pb-12">
        <div className="max-w-5xl mx-auto space-y-10">

          {/* ── Architecture Diagram ── */}
          <section id="diagram">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-1 h-5 rounded" style={{ background: "#00e5ff" }} />
              <h2 className="text-base font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#f1f5f9" }}>
                System Architecture
              </h2>
              <span className="text-xs font-mono" style={{ color: "#334155" }}>
                // click any node to inspect
              </span>
            </div>

            <div
              className="rounded-lg overflow-hidden"
              style={{ background: "oklch(0.105 0.009 240)", border: "1px solid oklch(0.20 0.01 240)" }}
            >
              <div className={`flex ${selectedNode ? "divide-x" : ""}`} style={{ borderColor: "oklch(0.20 0.01 240)" }}>
                {/* Diagram */}
                <div className={`${selectedNode ? "w-2/3" : "w-full"} p-4 transition-all duration-300`}>
                  <ArchDiagram
                    onNodeSelect={setSelectedNode}
                    selectedNodeId={selectedNode?.id ?? null}
                  />
                </div>

                {/* Detail panel */}
                {selectedNode && (
                  <div className="w-1/3" style={{ minWidth: 260 }}>
                    <NodeDetailPanel node={selectedNode} onClose={() => setSelectedNode(null)} />
                  </div>
                )}
              </div>

              {/* Hint */}
              {!selectedNode && (
                <div className="px-4 pb-3 flex items-center gap-2">
                  <ChevronDown size={12} style={{ color: "#334155" }} />
                  <span className="text-xs font-mono" style={{ color: "#334155" }}>
                    Hover over edges to see data labels · Click a node to inspect its implementation details
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* ── Written Explanation ── */}
          <section>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-1 h-5 rounded" style={{ background: "#a78bfa" }} />
              <h2 className="text-base font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#f1f5f9" }}>
                Design Rationale
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-3">
              {[
                {
                  title: "Audio → LLM Pipeline",
                  color: "#00e5ff",
                  body: "The pipeline is designed as a cascade of increasingly heavy models. Porcupine (wake word) runs on CPU at <5% load, acting as a gate. Only after a wake word is detected does the heavier Silero VAD and then Whisper STT activate. This prevents the GPU from being monopolized by audio processing. Whisper small.en (int8 quantized via CTranslate2) achieves ~4x realtime on the Jetson Orin, keeping STT latency under 700ms for typical utterances. The LLM output streams token-by-token directly into Piper TTS, so the robot begins speaking before the full response is generated — reducing perceived latency by ~40%.",
                },
                {
                  title: "Navigation & ROS2 Integration",
                  color: "#ffb300",
                  body: "Navigation requests are resolved by the RAG agent, which maps natural language (\"take me to the break room\") to a named waypoint stored on the local server. The waypoint is sent as a ROS2 NavigateToPose action goal to Nav2. Nav2 uses SLAM Toolbox for live mapping and a DWB local planner for dynamic obstacle avoidance. The Unitree SDK2 bridges ROS2 to the G1's proprietary locomotion controller via CycloneDDS. This keeps the AI stack decoupled from the hardware — the RAG agent only speaks ROS2, not Unitree SDK directly.",
                },
                {
                  title: "Safety & Failure Handling",
                  color: "#ff4444",
                  body: "Safety is a first-class concern. A dedicated Emergency Stop ROS2 node monitors the LiDAR point cloud at 10 Hz and publishes an E-Stop signal if any obstacle enters a 0.5m radius. This signal bypasses Nav2 entirely and goes directly to the locomotion controller — ensuring the robot halts within one LiDAR cycle (~100ms). The system also fails gracefully at the AI level: if the RAG agent cannot find relevant information or the LLM produces a low-confidence response, it routes to a predefined fallback TTS response rather than hallucinating. Nav2 failures similarly trigger verbal alerts.",
                },
              ].map(({ title, color, body }) => (
                <div key={title} className="rounded-lg p-4"
                  style={{ background: "oklch(0.12 0.009 240)", border: "1px solid oklch(0.20 0.01 240)", borderTop: `2px solid ${color}` }}>
                  <h3 className="text-sm font-bold mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif", color }}>
                    {title}
                  </h3>
                  <p className="text-xs leading-relaxed" style={{ color: "#94a3b8", fontFamily: "'Inter', sans-serif" }}>
                    {body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ── Latency Budget ── */}
          <section id="latency"
            className="rounded-lg p-5"
            style={{ background: "oklch(0.105 0.009 240)", border: "1px solid oklch(0.20 0.01 240)" }}>
            <LatencyTable />
          </section>

          {/* ── Code Snippets ── */}
          <section id="code"
            className="rounded-lg p-5"
            style={{ background: "oklch(0.105 0.009 240)", border: "1px solid oklch(0.20 0.01 240)" }}>
            <CodeSnippets />
          </section>

          {/* ── Bonus: Local LLM + ROS2 Details ── */}
          <section>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-1 h-5 rounded" style={{ background: "#00ff88" }} />
              <h2 className="text-base font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#f1f5f9" }}>
                Bonus: Engineering Depth
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              {[
                {
                  title: "Local LLM Deployment & GPU/CUDA Inference",
                  color: "#00e5ff",
                  items: [
                    "Llama 3.1 8B with Q4_K_M quantization via llama.cpp — fits in 6.5 GB VRAM",
                    "CUDA acceleration on Jetson Orin NX (157 TOPS, 16 GB unified memory)",
                    "n_gpu_layers=35 offloads most transformer layers to GPU; CPU handles embeddings",
                    "System prompt enforces: robot persona, brevity (<2 sentences), safety refusals",
                    "Fallback: if LLM load >85% for >5s, route to pre-cached FAQ responses",
                  ],
                },
                {
                  title: "ROS2 Messaging Architecture",
                  color: "#ffb300",
                  items: [
                    "Unitree SDK2 uses CycloneDDS — same DDS as ROS2 Humble, enabling direct topic bridging",
                    "High-frequency sensor data uses ROS2 Topics (fire-and-forget, no acknowledgment)",
                    "Long-running tasks (navigation) use ROS2 Actions (goal → feedback → result)",
                    "Safety signals use ROS2 Topics with QoS: BEST_EFFORT + VOLATILE for minimum latency",
                    "AI ↔ ROS2 bridge runs as a ROS2 node in the same DDS domain (domain_id=0)",
                  ],
                },
                {
                  title: "Latency Optimization Strategies",
                  color: "#a78bfa",
                  items: [
                    "Streaming LLM → TTS: Piper begins synthesis on first sentence boundary (~50ms)",
                    "Whisper small.en chosen over medium/large for 3x speed gain with minimal accuracy loss",
                    "Qdrant vector search: HNSW index with ef=64 gives <50ms retrieval at 10k chunks",
                    "Wake word runs on CPU — GPU stays idle until STT is triggered (saves ~300ms warmup)",
                    "Nav2 pre-loads known floor map on startup — no SLAM cold-start delay",
                  ],
                },
                {
                  title: "Why No Cloud?",
                  color: "#00ff88",
                  items: [
                    "Factory/office environments often have restricted or unreliable internet",
                    "Cloud STT/LLM adds 200–800ms network round-trip latency",
                    "Data privacy: conversations and floor maps stay on-device",
                    "Offline resilience: robot continues operating during network outages",
                    "Cost: no per-query API fees for a continuously operating robot",
                  ],
                },
              ].map(({ title, color, items }) => (
                <div key={title} className="rounded-lg p-4"
                  style={{ background: "oklch(0.12 0.009 240)", border: "1px solid oklch(0.20 0.01 240)" }}>
                  <h3 className="text-sm font-bold mb-3 flex items-center gap-2"
                    style={{ fontFamily: "'Space Grotesk', sans-serif", color }}>
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
                    {title}
                  </h3>
                  <ul className="space-y-1.5">
                    {items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs"
                        style={{ color: "#94a3b8", fontFamily: "'Inter', sans-serif" }}>
                        <span className="font-mono flex-shrink-0 mt-0.5" style={{ color }}>›</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

        </div>
      </main>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer
        className="px-5 py-4 flex items-center justify-between"
        style={{ borderTop: "1px solid oklch(0.16 0.01 240)" }}
      >
        <span className="text-xs font-mono" style={{ color: "#334155" }}>
          Siddartha Reddy Chinthala · Stokes Robotics 2026 Summer Intern Assessment
        </span>
        <span className="text-xs font-mono" style={{ color: "#334155" }}>
          Unitree G1 EDU · Jetson Orin NX · ROS2 Humble
        </span>
      </footer>
    </div>
  );
}

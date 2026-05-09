// Plain engineer-style page — white background, system fonts, no glow effects
// Looks like something you'd put on a personal GitHub Pages site

import { useState } from "react";
import { type ArchNode } from "@/lib/architectureData";
import ArchDiagram from "@/components/ArchDiagram";
import NodeDetailPanel from "@/components/NodeDetailPanel";
import LatencyTable from "@/components/LatencyTable";
import CodeSnippets from "@/components/CodeSnippets";

export default function Home() {
  const [selectedNode, setSelectedNode] = useState<ArchNode | null>(null);

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "32px 24px", fontFamily: "system-ui, -apple-system, sans-serif", color: "#111", background: "#fff" }}>

      {/* Header */}
      <div style={{ borderBottom: "2px solid #111", paddingBottom: 16, marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, letterSpacing: "-0.3px" }}>
          Unitree G1 — AI Interaction Stack
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: 14, color: "#555" }}>
          Stokes Robotics 2026 Summer Intern Assessment &nbsp;·&nbsp; Siddartha Reddy Chinthala
        </p>
      </div>

      {/* Overview */}
      <section style={{ marginBottom: 36 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 10, borderLeft: "3px solid #333", paddingLeft: 10 }}>
          Overview
        </h2>
        <p style={{ fontSize: 14, lineHeight: 1.7, color: "#333", maxWidth: 760 }}>
          This page walks through the system design for a Unitree G1 humanoid robot operating in an office or factory.
          The robot needs to respond to a wake word, answer questions from a knowledge base, guide users to locations,
          and handle basic safety workflows. Everything runs locally on the onboard Jetson Orin NX — no cloud dependency.
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.7, color: "#333", maxWidth: 760, marginTop: 8 }}>
          Click any node in the diagram below to see the specific technology, implementation notes, and estimated latency for that component.
        </p>
      </section>

      {/* Architecture Diagram */}
      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, borderLeft: "3px solid #333", paddingLeft: 10 }}>
          System Architecture
        </h2>

        <div style={{ border: "1px solid #ddd", borderRadius: 4, background: "#fafafa", padding: "12px 8px" }}>
          <div style={{ display: "flex", gap: 0 }}>
            <div style={{ flex: selectedNode ? "0 0 62%" : "1 1 100%", transition: "flex 0.2s" }}>
              <ArchDiagram onNodeSelect={setSelectedNode} selectedNodeId={selectedNode?.id ?? null} />
            </div>
            {selectedNode && (
              <div style={{ flex: "0 0 38%", borderLeft: "1px solid #ddd" }}>
                <NodeDetailPanel node={selectedNode} onClose={() => setSelectedNode(null)} />
              </div>
            )}
          </div>
          {!selectedNode && (
            <p style={{ fontSize: 12, color: "#888", margin: "8px 0 0 8px" }}>
              ↑ Click any node to inspect implementation details
            </p>
          )}
        </div>
      </section>

      {/* Written explanation */}
      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14, borderLeft: "3px solid #333", paddingLeft: 10 }}>
          How It Works
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {[
            {
              title: "Wake word → STT",
              body: `Porcupine listens always-on on CPU (<5% load) for "Hey G1." Once triggered, Silero VAD segments the speech and drops silence before passing the audio to faster-whisper (small.en, int8 quantized). On the Jetson Orin NX this runs at ~4x realtime — a 3-second sentence transcribes in under a second. I chose small.en over medium deliberately: only ~3–5% WER difference for clear speech, but 3x faster.`
            },
            {
              title: "LLM + RAG",
              body: `The transcript goes to a LangChain ReAct agent that classifies intent (Q&A vs navigation vs unknown). For Q&A it retrieves the top-3 relevant chunks from a local Qdrant vector DB (all-MiniLM-L6-v2 embeddings), then passes context + query to Llama 3.1 8B (Q4_K_M via llama.cpp, 35 layers on GPU, ~6.5 GB VRAM). Tokens stream directly into Piper TTS so the robot starts speaking before the full response is generated.`
            },
            {
              title: "Navigation",
              body: `Navigation requests get resolved to a named waypoint from the local server, then sent as a ROS2 NavigateToPose action to Nav2. Nav2 uses SLAM Toolbox for live mapping and DWB for local obstacle avoidance, publishing /cmd_vel to the Unitree SDK2 locomotion controller. The AI layer never touches the SDK directly — it only speaks ROS2 actions, which keeps the two layers decoupled.`
            },
            {
              title: "Safety & Failure Handling",
              body: `A dedicated Emergency Stop node subscribes to /lidar/points at 10 Hz and publishes directly to the locomotion controller if anything enters 0.5m — bypassing Nav2 entirely for faster response. On the AI side, if the RAG agent's retrieval confidence is below threshold it falls back to a canned response rather than hallucinating. Nav2 path failures also route to TTS so the user is told verbally.`
            },
          ].map(({ title, body }) => (
            <div key={title} style={{ borderTop: "2px solid #e0e0e0", paddingTop: 12 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: "#111" }}>{title}</h3>
              <p style={{ fontSize: 13, lineHeight: 1.7, color: "#444", margin: 0 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Latency table */}
      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, borderLeft: "3px solid #333", paddingLeft: 10 }}>
          Latency Budget
        </h2>
        <LatencyTable />
      </section>

      {/* Code snippets */}
      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, borderLeft: "3px solid #333", paddingLeft: 10 }}>
          Key Code Snippets
        </h2>
        <p style={{ fontSize: 13, color: "#555", marginBottom: 14, lineHeight: 1.6 }}>
          Three of the most critical pieces of the system — the safety node, the RAG router, and the voice bridge.
          These are the parts I'd want to prototype first on real hardware.
        </p>
        <CodeSnippets />
      </section>

      {/* Bonus notes */}
      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, borderLeft: "3px solid #333", paddingLeft: 10 }}>
          Additional Notes
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {[
            {
              title: "Why local-only?",
              points: [
                "Factory/office networks are often restricted or unreliable",
                "Cloud APIs add 200–500ms network latency on top of inference",
                "Privacy: conversations about internal procedures shouldn't leave the building",
                "Cost: 200+ interactions/day adds up fast with per-query pricing",
                "Offline resilience: robot keeps working if the network goes down",
              ]
            },
            {
              title: "ROS2 messaging decisions",
              points: [
                "Unitree SDK2 uses CycloneDDS — same as ROS2 Humble, so no bridge needed",
                "Sensor topics use BEST_EFFORT QoS (dropping a frame is fine)",
                "E-stop uses BEST_EFFORT + VOLATILE to avoid delivering stale stop commands",
                "Navigation uses ROS2 Actions for cancellation and feedback support",
                "AI pipeline runs as a ROS2 node in domain_id=0 — same domain as base controller",
              ]
            },
            {
              title: "LLM deployment details",
              points: [
                "Llama 3.1 8B Q4_K_M: ~6.5 GB VRAM, fits on Jetson Orin NX 16GB",
                "n_gpu_layers=35 offloads transformer layers; CPU handles embeddings",
                "System prompt enforces: short answers, safety refusals, robot persona",
                "If GPU load >85% for >5s, fall back to pre-cached FAQ responses",
                "~15–25 tokens/sec on Jetson Orin NX — acceptable for TTS streaming",
              ]
            },
            {
              title: "What I'd test first",
              points: [
                "Wake word false-accept rate in actual factory noise conditions",
                "STT accuracy with non-native English speakers (common in factories)",
                "Nav2 performance with the G1's specific footprint and gait",
                "LLM response quality on domain-specific Q&A before deploying KB",
                "E-stop latency under real LiDAR load (not just synthetic tests)",
              ]
            },
          ].map(({ title, points }) => (
            <div key={title} style={{ borderTop: "2px solid #e0e0e0", paddingTop: 12 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: "#111" }}>{title}</h3>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {points.map((p, i) => (
                  <li key={i} style={{ fontSize: 13, lineHeight: 1.65, color: "#444", marginBottom: 3 }}>{p}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Tools I've used */}
      <section style={{ marginBottom: 40 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 14, borderLeft: "3px solid #333", paddingLeft: 10 }}>
          Tools I've actually used that are relevant here
        </h2>
        <p style={{ fontSize: 13, color: "#444", marginBottom: 14, lineHeight: 1.7, maxWidth: 760 }}>
          The assessment asked to reference technologies I've actually worked with, so here's where my prior experience directly informed the design choices above.
        </p>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, fontFamily: "system-ui, sans-serif" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #333" }}>
              <th style={{ textAlign: "left", padding: "6px 12px", fontWeight: 700, color: "#111", width: "22%" }}>Tool / Technology</th>
              <th style={{ textAlign: "left", padding: "6px 12px", fontWeight: 700, color: "#111" }}>How I've used it — and how it connects to this design</th>
            </tr>
          </thead>
          <tbody>
            {[
              [
                "ROS2 (Humble)",
                "Used in robotics coursework — ran Nav2 on TurtleBot3 in Gazebo and on hardware. That's where I learned the Nav2 action server interface, lifecycle nodes, and how much costmap tuning matters in practice."
              ],
              [
                "Python",
                "Primary language for all my robotics and ML work. All the ROS2 nodes in this design (E-stop, voice bridge, RAG router) would be written in Python."
              ],
              [
                "Whisper / faster-whisper",
                "Used for a personal transcription project. Hit the same GPU latency issue that motivated switching to CTranslate2 — the standard Whisper package is noticeably slower even on the same hardware."
              ],
              [
                "LangChain + FAISS",
                "Built a RAG Q&A system over PDFs in a class project. The architecture here is the same pattern — retriever + LLM + prompt template — just with Qdrant instead of FAISS and a local model instead of OpenAI."
              ],
              [
                "PyTorch",
                "Used for training a small CNN for gesture classification. Also tried INT8 quantization to run inference on a Raspberry Pi 4, which gave me a practical feel for the memory/speed tradeoffs that come up with the Jetson LLM deployment."
              ],
              [
                "OpenCV",
                "Used for camera calibration and basic object detection in a lab. Relevant to the depth camera pipeline here."
              ],
              [
                "Gazebo",
                "Used for simulating TurtleBot3 with Nav2 before testing on hardware. Good for validating costmap configs without risking the physical robot."
              ],
              [
                "FastAPI",
                "Used for a small REST API side project. Would use it for the local server here — lightweight, fast to set up, and easy to add endpoints for knowledge base sync and fleet status."
              ],
            ].map(([tool, desc], i) => (
              <tr key={tool} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa", borderBottom: "1px solid #e5e5e5" }}>
                <td style={{ padding: "8px 12px", fontFamily: "monospace", fontSize: 12, color: "#333", verticalAlign: "top", whiteSpace: "nowrap" }}>{tool}</td>
                <td style={{ padding: "8px 12px", color: "#444", lineHeight: 1.65 }}>{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Footer */}
      <div style={{ borderTop: "1px solid #ddd", paddingTop: 16, fontSize: 12, color: "#888" }}>
        Siddartha Reddy Chinthala &nbsp;·&nbsp; Stokes Robotics 2026 Summer Intern Assessment &nbsp;·&nbsp; Unitree G1 EDU · ROS2 Humble · Jetson Orin NX
      </div>

    </div>
  );
}

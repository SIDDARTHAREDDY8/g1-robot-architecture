// =============================================================
// Architecture Data for Unitree G1 AI Interaction Stack
// Design: Industrial Cyberpunk / Technical Blueprint
// =============================================================

export type LayerType = "hardware" | "ai" | "ros2" | "server";

export interface ArchNode {
  id: string;
  label: string;
  sublabel?: string;
  layer: LayerType;
  x: number;
  y: number;
  width: number;
  height: number;
  tech?: string;
  description: string;
  details: string[];
  latency?: string;
}

export interface ArchEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  type: "data" | "control" | "safety" | "fallback";
  animated?: boolean;
}

export const LAYER_COLORS: Record<LayerType, { bg: string; border: string; text: string; badge: string }> = {
  hardware: {
    bg: "#0f1e33",
    border: "#1e6fa8",
    text: "#60b4f0",
    badge: "bg-blue-900/60 text-blue-300 border-blue-700",
  },
  ai: {
    bg: "#0d0d2e",
    border: "#00e5ff",
    text: "#00e5ff",
    badge: "bg-cyan-900/60 text-cyan-300 border-cyan-700",
  },
  ros2: {
    bg: "#1e1200",
    border: "#ffb300",
    text: "#ffb300",
    badge: "bg-amber-900/60 text-amber-300 border-amber-700",
  },
  server: {
    bg: "#0d1e0d",
    border: "#00ff88",
    text: "#00ff88",
    badge: "bg-green-900/60 text-green-300 border-green-700",
  },
};

export const LAYER_LABELS: Record<LayerType, string> = {
  hardware: "Hardware Layer",
  ai: "AI / Edge Compute (Jetson Orin NX)",
  ros2: "ROS2 Middleware (Base Compute)",
  server: "Local Server",
};

export const nodes: ArchNode[] = [
  // ── Hardware Layer ──────────────────────────────────────────
  {
    id: "mic",
    label: "Microphone Array",
    layer: "hardware",
    x: 60, y: 40, width: 160, height: 56,
    tech: "USB / I2C Array",
    description: "Captures raw audio from the environment at 16kHz, 16-bit mono.",
    details: [
      "Continuous audio capture at 16 kHz, 16-bit PCM",
      "Beamforming to suppress background noise in factory/office",
      "Feeds directly into the Wake Word Detection module",
      "Low-power always-on mode to minimize battery drain",
    ],
    latency: "~0 ms (streaming)",
  },
  {
    id: "lidar",
    label: "3D LiDAR",
    sublabel: "Unitree 4D L1",
    layer: "hardware",
    x: 60, y: 130, width: 160, height: 56,
    tech: "Unitree 4D LiDAR L1",
    description: "360° 3D point cloud for SLAM, obstacle detection, and safety proximity checks.",
    details: [
      "Unitree 4D LiDAR L1 — 360° horizontal, ±15° vertical",
      "Publishes /lidar/points (sensor_msgs/PointCloud2) at 10 Hz",
      "Used by both SLAM Toolbox (mapping) and Emergency Stop Node (safety)",
      "Range: 0.1m – 30m, accuracy ±2cm",
    ],
    latency: "~100 ms (10 Hz)",
  },
  {
    id: "camera",
    label: "Depth Camera",
    layer: "hardware",
    x: 60, y: 220, width: 160, height: 56,
    tech: "Intel RealSense D435i",
    description: "RGB-D camera providing depth maps for Nav2 costmap and object detection.",
    details: [
      "Intel RealSense D435i or equivalent RGB-D sensor",
      "Publishes /camera/depth/image_rect_raw at 30 Hz",
      "Used by Nav2 for local costmap obstacle inflation",
      "IMU data used for visual-inertial odometry",
    ],
    latency: "~33 ms (30 Hz)",
  },
  {
    id: "speaker",
    label: "Speaker",
    layer: "hardware",
    x: 60, y: 310, width: 160, height: 56,
    tech: "Onboard Audio Out",
    description: "Plays synthesized speech responses to the user.",
    details: [
      "Onboard audio amplifier + speaker",
      "Receives PCM audio stream from TTS engine",
      "Volume auto-adjusted based on ambient noise level",
    ],
    latency: "~0 ms (streaming playback)",
  },

  // ── AI Layer ─────────────────────────────────────────────────
  {
    id: "wakeword",
    label: "Wake Word Detection",
    layer: "ai",
    x: 300, y: 40, width: 180, height: 56,
    tech: "Porcupine (Picovoice)",
    description: "Always-on, ultra-low-power keyword spotter. Triggers on 'Hey G1' with <1% CPU.",
    details: [
      "Picovoice Porcupine — runs on CPU, <5% load",
      "Custom wake word: 'Hey G1' trained via Picovoice Console",
      "False-accept rate: <1 per 10 hours of background audio",
      "Triggers VAD module on detection",
    ],
    latency: "~50 ms",
  },
  {
    id: "vad",
    label: "Voice Activity Detection",
    sublabel: "VAD",
    layer: "ai",
    x: 300, y: 130, width: 180, height: 56,
    tech: "Silero VAD",
    description: "Segments speech from silence to extract clean audio for STT.",
    details: [
      "Silero VAD — lightweight PyTorch model, runs on CPU",
      "Detects speech start/end with 30ms frame resolution",
      "Prevents STT from processing silence (saves ~40% STT compute)",
      "Buffers audio until end-of-speech detected",
    ],
    latency: "~30 ms",
  },
  {
    id: "stt",
    label: "Speech-to-Text",
    sublabel: "STT",
    layer: "ai",
    x: 300, y: 220, width: 180, height: 56,
    tech: "faster-whisper (CTranslate2)",
    description: "Transcribes buffered speech to text using a quantized Whisper model on the Jetson GPU.",
    details: [
      "faster-whisper with Whisper-small.en (int8 quantized)",
      "Runs on Jetson Orin CUDA cores via CTranslate2",
      "Achieves ~4x realtime on Jetson Orin NX",
      "Outputs plain text transcript to the RAG Agent",
    ],
    latency: "~400–700 ms",
  },
  {
    id: "rag",
    label: "RAG Agent",
    layer: "ai",
    x: 560, y: 100, width: 180, height: 56,
    tech: "LangChain + LlamaIndex",
    description: "Intent classifier + retrieval orchestrator. Routes queries to KB, navigation, or fallback.",
    details: [
      "LangChain ReAct agent with custom tools: kb_search, navigate, fallback",
      "Classifies intent: Q&A, navigation, safety, or unknown",
      "Retrieves top-3 context chunks from Vector DB for Q&A queries",
      "Sends navigation intent as ROS2 Action goal to Nav2",
      "Triggers fallback TTS if confidence < threshold",
    ],
    latency: "~50–100 ms (routing)",
  },
  {
    id: "vectordb",
    label: "Vector Database",
    layer: "ai",
    x: 560, y: 200, width: 180, height: 56,
    tech: "Qdrant (local)",
    description: "Stores embedded knowledge base chunks for semantic retrieval.",
    details: [
      "Qdrant running locally on Jetson Orin",
      "Knowledge base: office/factory maps, FAQs, procedures, personnel",
      "Embeddings: all-MiniLM-L6-v2 (sentence-transformers)",
      "Top-k=3 retrieval with cosine similarity",
      "Syncs with Local Server knowledge base on startup",
    ],
    latency: "~20–50 ms",
  },
  {
    id: "llm",
    label: "Local LLM",
    layer: "ai",
    x: 560, y: 300, width: 180, height: 56,
    tech: "Llama 3.1 8B (llama.cpp / vLLM)",
    description: "Generates natural language responses from prompt + retrieved context on Jetson GPU.",
    details: [
      "Meta Llama 3.1 8B — Q4_K_M quantized via llama.cpp",
      "Runs on Jetson Orin NX GPU (16 GB unified memory)",
      "~15–25 tokens/sec on Jetson Orin NX",
      "System prompt enforces robot persona, safety constraints, and brevity",
      "Streaming output piped directly to TTS for low perceived latency",
    ],
    latency: "~1,500–3,000 ms (first token ~300 ms)",
  },
  {
    id: "tts",
    label: "Text-to-Speech",
    sublabel: "TTS",
    layer: "ai",
    x: 560, y: 400, width: 180, height: 56,
    tech: "Piper TTS",
    description: "Synthesizes LLM output to speech in real-time, streaming audio to speaker.",
    details: [
      "Piper TTS — runs fully on CPU, <10% load",
      "Voice: en_US-lessac-medium (natural, clear voice)",
      "Streaming synthesis: begins speaking before LLM finishes",
      "~50 ms first-audio latency after first token received",
    ],
    latency: "~50 ms (first audio)",
  },

  // ── ROS2 Layer ───────────────────────────────────────────────
  {
    id: "nav2",
    label: "Nav2",
    sublabel: "Navigation Stack",
    layer: "ros2",
    x: 820, y: 80, width: 180, height: 56,
    tech: "ROS2 Nav2 + SLAM Toolbox",
    description: "Path planning and execution for navigation requests. Maintains occupancy grid map.",
    details: [
      "ROS2 Humble Nav2 with SLAM Toolbox for live mapping",
      "Receives goal pose via /navigate_to_pose Action from RAG Agent",
      "DWB local planner for dynamic obstacle avoidance",
      "Publishes /cmd_vel to locomotion controller",
      "On failure: publishes /nav_failure topic → TTS fallback",
    ],
    latency: "~200 ms (path plan)",
  },
  {
    id: "slam",
    label: "SLAM Toolbox",
    layer: "ros2",
    x: 820, y: 170, width: 180, height: 56,
    tech: "slam_toolbox (ROS2)",
    description: "Builds and maintains a 2D occupancy grid map of the environment using LiDAR.",
    details: [
      "slam_toolbox in lifelong mapping mode",
      "Subscribes to /lidar/points, publishes /map (nav_msgs/OccupancyGrid)",
      "Map saved to disk and loaded on startup for known environments",
      "Supports loop closure for large factory floors",
    ],
    latency: "~100 ms (map update)",
  },
  {
    id: "estop",
    label: "Emergency Stop Node",
    layer: "ros2",
    x: 820, y: 260, width: 180, height: 56,
    tech: "Custom ROS2 Node (Python)",
    description: "Monitors LiDAR for proximity threats. Issues immediate E-Stop override bypassing Nav2.",
    details: [
      "Custom Python ROS2 node subscribing to /lidar/points at 10 Hz",
      "Triggers E-Stop if any point within 0.5m radius (configurable)",
      "Publishes /emergency_stop (std_msgs/Bool) → locomotion controller",
      "Bypasses Nav2 entirely — highest priority signal",
      "Also publishes /safety_alert → TTS for verbal warning",
    ],
    latency: "~100 ms (1 LiDAR cycle)",
  },
  {
    id: "locomotion",
    label: "Locomotion Controller",
    sublabel: "Unitree SDK2",
    layer: "ros2",
    x: 820, y: 360, width: 180, height: 56,
    tech: "Unitree SDK2 + CycloneDDS",
    description: "Low-level motion controller. Receives cmd_vel from Nav2 and E-Stop from safety node.",
    details: [
      "Unitree SDK2 with CycloneDDS ROS2 bridge",
      "Subscribes to /cmd_vel (geometry_msgs/Twist) from Nav2",
      "Subscribes to /emergency_stop — overrides all motion commands",
      "Handles balance, gait, and joint control internally",
      "Publishes /odom for Nav2 localization",
    ],
    latency: "~10 ms (control loop)",
  },

  // ── Server Layer ─────────────────────────────────────────────
  {
    id: "server",
    label: "Local Server",
    layer: "server",
    x: 1060, y: 180, width: 180, height: 56,
    tech: "FastAPI + PostgreSQL",
    description: "Hosts the knowledge base, floor maps, and fleet management dashboard.",
    details: [
      "FastAPI server on local network (no cloud dependency)",
      "PostgreSQL database for structured knowledge (personnel, procedures)",
      "Markdown + PDF documents indexed into Qdrant on the Jetson",
      "Floor maps served as JSON waypoint lists for Nav2 goal poses",
      "Fleet management: tracks robot state, battery, task queue",
    ],
    latency: "~5–20 ms (LAN)",
  },
];

export const edges: ArchEdge[] = [
  // Audio pipeline
  { id: "e1", from: "mic", to: "wakeword", label: "16kHz PCM stream", type: "data", animated: true },
  { id: "e2", from: "wakeword", to: "vad", label: "trigger", type: "control" },
  { id: "e3", from: "vad", to: "stt", label: "speech segment", type: "data", animated: true },
  { id: "e4", from: "stt", to: "rag", label: "text transcript", type: "data", animated: true },

  // AI pipeline
  { id: "e5", from: "rag", to: "vectordb", label: "embed query", type: "data", animated: true },
  { id: "e6", from: "vectordb", to: "rag", label: "top-k chunks", type: "data", animated: true },
  { id: "e7", from: "rag", to: "llm", label: "prompt + context", type: "data", animated: true },
  { id: "e8", from: "llm", to: "tts", label: "streaming tokens", type: "data", animated: true },
  { id: "e9", from: "tts", to: "speaker", label: "PCM audio", type: "data", animated: true },

  // Navigation
  { id: "e10", from: "rag", to: "nav2", label: "goal pose (ROS2 Action)", type: "control" },
  { id: "e11", from: "nav2", to: "locomotion", label: "/cmd_vel", type: "control" },
  { id: "e12", from: "lidar", to: "slam", label: "PointCloud2", type: "data" },
  { id: "e13", from: "lidar", to: "estop", label: "PointCloud2", type: "data" },
  { id: "e14", from: "camera", to: "nav2", label: "depth map", type: "data" },
  { id: "e15", from: "slam", to: "nav2", label: "/map", type: "data" },

  // Safety
  { id: "e16", from: "estop", to: "locomotion", label: "E-Stop override", type: "safety" },
  { id: "e17", from: "estop", to: "tts", label: "safety alert", type: "safety" },

  // Fallback
  { id: "e18", from: "rag", to: "tts", label: "fallback response", type: "fallback" },
  { id: "e19", from: "nav2", to: "tts", label: "nav failure alert", type: "fallback" },

  // Server sync
  { id: "e20", from: "server", to: "vectordb", label: "KB sync (startup)", type: "data" },
];

export const latencyBudget = [
  { stage: "Wake Word Detection", tech: "Porcupine", min: 30, max: 80, typical: 50, note: "CPU-only, always-on" },
  { stage: "Voice Activity Detection", tech: "Silero VAD", min: 20, max: 50, typical: 30, note: "Segments speech end" },
  { stage: "Speech-to-Text", tech: "faster-whisper (small.en)", min: 300, max: 800, typical: 500, note: "GPU, depends on utterance length" },
  { stage: "RAG Retrieval", tech: "Qdrant + MiniLM", min: 20, max: 80, typical: 40, note: "Local vector search" },
  { stage: "LLM Inference (first token)", tech: "Llama 3.1 8B Q4", min: 200, max: 500, typical: 300, note: "CUDA on Jetson Orin NX" },
  { stage: "TTS First Audio", tech: "Piper TTS", min: 40, max: 80, typical: 50, note: "Streaming, CPU-only" },
  { stage: "Total (Wake → First Word)", tech: "Full pipeline", min: 610, max: 1590, typical: 970, note: "End-to-end perceived latency" },
];

export const codeSnippets = [
  {
    id: "safety",
    title: "Emergency Stop Node (ROS2 Python)",
    language: "python",
    description: "A minimal ROS2 node that subscribes to LiDAR point clouds and publishes an emergency stop signal if any point falls within the safety radius.",
    code: `import rclpy
from rclpy.node import Node
from sensor_msgs.msg import PointCloud2
from std_msgs.msg import Bool
import sensor_msgs_py.point_cloud2 as pc2
import numpy as np

SAFETY_RADIUS_M = 0.5  # meters — configurable

class EmergencyStopNode(Node):
    def __init__(self):
        super().__init__('emergency_stop_node')
        self.sub = self.create_subscription(
            PointCloud2, '/lidar/points',
            self.lidar_callback, 10)
        self.pub = self.create_publisher(Bool, '/emergency_stop', 1)
        self.get_logger().info('Emergency Stop Node active.')

    def lidar_callback(self, msg: PointCloud2):
        points = np.array([
            [p[0], p[1], p[2]]
            for p in pc2.read_points(msg, skip_nans=True)
        ])
        if len(points) == 0:
            return
        # Horizontal distance only (ignore height)
        dists = np.sqrt(points[:, 0]**2 + points[:, 1]**2)
        triggered = bool(np.any(dists < SAFETY_RADIUS_M))
        self.pub.publish(Bool(data=triggered))

def main():
    rclpy.init()
    rclpy.spin(EmergencyStopNode())
    rclpy.shutdown()`,
  },
  {
    id: "rag",
    title: "RAG Intent Router (Python)",
    language: "python",
    description: "The RAG agent classifies the user's intent and routes it to the appropriate handler: knowledge base Q&A, navigation, or fallback.",
    code: `from langchain.agents import AgentExecutor, create_react_agent
from langchain_community.llms import LlamaCpp
from langchain.tools import tool
from qdrant_client import QdrantClient
from sentence_transformers import SentenceTransformer
import rclpy
from nav2_msgs.action import NavigateToPose

encoder = SentenceTransformer('all-MiniLM-L6-v2')
qdrant = QdrantClient(host='localhost', port=6333)

@tool
def search_knowledge_base(query: str) -> str:
    """Search the robot's knowledge base for an answer."""
    vec = encoder.encode(query).tolist()
    hits = qdrant.search('knowledge', vec, limit=3)
    return "\\n".join(h.payload['text'] for h in hits)

@tool
def navigate_to_location(location_name: str) -> str:
    """Send the robot to a named location (e.g. 'conference room 3')."""
    # Resolve location name → goal pose from server
    goal = resolve_location(location_name)
    if goal is None:
        return f"Unknown location: {location_name}"
    send_nav2_goal(goal)  # ROS2 Action client
    return f"Navigating to {location_name}..."

llm = LlamaCpp(
    model_path="/models/llama-3.1-8b-q4_k_m.gguf",
    n_gpu_layers=35, n_ctx=2048, temperature=0.1
)
agent = create_react_agent(llm, [search_knowledge_base, navigate_to_location])
executor = AgentExecutor(agent=agent, tools=[...], verbose=False)

def handle_query(transcript: str) -> str:
    result = executor.invoke({"input": transcript})
    return result["output"]`,
  },
  {
    id: "ros2bridge",
    title: "STT → ROS2 Bridge (Python)",
    language: "python",
    description: "Bridges the AI pipeline (running as a Python service) to the ROS2 ecosystem by publishing transcripts and subscribing to navigation feedback.",
    code: `import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionClient
import faster_whisper
import pyaudio, numpy as np

SAMPLE_RATE = 16000
model = faster_whisper.WhisperModel(
    "small.en", device="cuda", compute_type="int8"
)

class G1VoiceBridge(Node):
    def __init__(self):
        super().__init__('g1_voice_bridge')
        self.tts_pub = self.create_publisher(String, '/g1/tts_text', 10)
        self.nav_client = ActionClient(
            self, NavigateToPose, 'navigate_to_pose')
        self.get_logger().info('G1 Voice Bridge ready.')

    def transcribe_and_respond(self, audio_np: np.ndarray):
        segments, _ = model.transcribe(audio_np, language='en')
        transcript = " ".join(s.text for s in segments).strip()
        self.get_logger().info(f'Heard: {transcript}')

        # Route to RAG agent (runs in same process)
        response = handle_query(transcript)
        self.tts_pub.publish(String(data=response))`,
  },
];

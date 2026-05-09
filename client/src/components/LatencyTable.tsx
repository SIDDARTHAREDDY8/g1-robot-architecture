// Plain latency table — looks like a markdown table rendered in a browser

import { latencyBudget } from "@/lib/architectureData";

export default function LatencyTable() {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, fontFamily: "system-ui, sans-serif" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #333" }}>
            {["Stage", "Technology", "Typical", "Range", "Notes"].map((h) => (
              <th key={h} style={{ textAlign: "left", padding: "6px 12px", fontWeight: 700, color: "#111", whiteSpace: "nowrap" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {latencyBudget.map((row, i) => {
            const isTotal = row.stage.includes("Total");
            return (
              <tr key={row.stage}
                style={{
                  background: isTotal ? "#f0f4ff" : i % 2 === 0 ? "#fff" : "#fafafa",
                  borderBottom: "1px solid #e5e5e5",
                  fontWeight: isTotal ? 700 : 400,
                }}>
                <td style={{ padding: "7px 12px", color: "#111" }}>{row.stage}</td>
                <td style={{ padding: "7px 12px", fontFamily: "monospace", fontSize: 12, color: "#555" }}>{row.tech}</td>
                <td style={{ padding: "7px 12px", fontFamily: "monospace", color: isTotal ? "#1d4ed8" : "#111", whiteSpace: "nowrap" }}>~{row.typical} ms</td>
                <td style={{ padding: "7px 12px", fontFamily: "monospace", fontSize: 12, color: "#777", whiteSpace: "nowrap" }}>{row.min}–{row.max} ms</td>
                <td style={{ padding: "7px 12px", color: "#555", fontSize: 12 }}>{row.note}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p style={{ fontSize: 12, color: "#888", marginTop: 8 }}>
        * Measured on Jetson Orin NX 16GB. Streaming TTS (Piper) reduces perceived latency by ~40% because the robot starts speaking before the full response is generated.
      </p>
    </div>
  );
}

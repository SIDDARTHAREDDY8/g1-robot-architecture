// Plain code snippet viewer — GitHub light style, no fancy effects

import { useState } from "react";
import { codeSnippets } from "@/lib/architectureData";



export default function CodeSnippets() {
  const [activeId, setActiveId] = useState(codeSnippets[0].id);
  const [copied, setCopied] = useState(false);

  const active = codeSnippets.find((s) => s.id === activeId)!;

  function handleCopy() {
    navigator.clipboard.writeText(active.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div>
      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 12, flexWrap: "wrap" }}>
        {codeSnippets.map((s) => (
          <button key={s.id} onClick={() => setActiveId(s.id)}
            style={{
              fontSize: 12,
              fontFamily: "system-ui, sans-serif",
              padding: "4px 12px",
              border: "1px solid #d0d7de",
              borderRadius: 3,
              background: activeId === s.id ? "#0969da" : "#f6f8fa",
              color: activeId === s.id ? "#fff" : "#24292f",
              cursor: "pointer",
            }}>
            {s.title.split(" (")[0]}
          </button>
        ))}
      </div>

      {/* Description */}
      <p style={{ fontSize: 13, color: "#555", marginBottom: 10, lineHeight: 1.6 }}>
        {active.description}
      </p>

      {/* Code block */}
      <div style={{ border: "1px solid #d0d7de", borderRadius: 4, overflow: "hidden" }}>
        {/* Top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 14px", background: "#f6f8fa", borderBottom: "1px solid #d0d7de" }}>
          <span style={{ fontSize: 12, fontFamily: "monospace", color: "#555" }}>{active.id}.py</span>
          <button onClick={handleCopy}
            style={{ fontSize: 11, fontFamily: "system-ui, sans-serif", padding: "2px 8px", border: "1px solid #d0d7de", borderRadius: 3, background: "#fff", color: copied ? "#1a7f37" : "#555", cursor: "pointer" }}>
            {copied ? "✓ Copied" : "Copy"}
          </button>
        </div>

        {/* Code */}
        <div style={{ overflowX: "auto" }}>
          <pre style={{
            margin: 0,
            padding: "14px 16px",
            fontSize: 12.5,
            lineHeight: 1.55,
            fontFamily: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
            background: "#fff",
            color: "#24292f",
          }}
          >{active.code}</pre>
        </div>
      </div>
    </div>
  );
}

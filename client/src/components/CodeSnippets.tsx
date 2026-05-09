// =============================================================
// CodeSnippets.tsx — Tabbed code snippet viewer
// Design: Industrial Cyberpunk / Technical Blueprint
// =============================================================

import { useState } from "react";
import { codeSnippets } from "@/lib/architectureData";
import { Copy, Check } from "lucide-react";

function highlight(code: string): string {
  // Very lightweight keyword highlighting via HTML
  return code
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    // Keywords
    .replace(/\b(import|from|def|class|return|if|else|elif|for|in|not|and|or|True|False|None|async|await|with|as|pass|raise|try|except|finally|yield|lambda|global|nonlocal|del|assert)\b/g,
      '<span style="color:#c792ea">$1</span>')
    // Built-ins / types
    .replace(/\b(str|int|float|bool|list|dict|set|tuple|None|self|super|print|len|range|type|isinstance|hasattr|getattr|setattr)\b/g,
      '<span style="color:#82aaff">$1</span>')
    // Strings (single/double quoted, simple)
    .replace(/(&#39;[^&#39;]*&#39;|&quot;[^&quot;]*&quot;|'[^']*'|"[^"]*")/g,
      '<span style="color:#c3e88d">$1</span>')
    // Numbers
    .replace(/\b(\d+\.?\d*)\b/g, '<span style="color:#f78c6c">$1</span>')
    // Comments
    .replace(/(#[^\n]*)/g, '<span style="color:#546e7a;font-style:italic">$1</span>')
    // Decorators
    .replace(/(@\w+)/g, '<span style="color:#ffcb6b">$1</span>')
    // Function/class names after def/class
    .replace(/\b(def|class)\s+(\w+)/g, '<span style="color:#c792ea">$1</span> <span style="color:#82aaff">$2</span>');
}

export default function CodeSnippets() {
  const [activeId, setActiveId] = useState(codeSnippets[0].id);
  const [copied, setCopied] = useState(false);

  const active = codeSnippets.find((s) => s.id === activeId)!;

  function handleCopy() {
    navigator.clipboard.writeText(active.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-1 h-5 rounded" style={{ background: "#ffb300" }} />
        <h2 className="text-base font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#f1f5f9" }}>
          Implementation Snippets
        </h2>
        <span className="text-xs font-mono px-2 py-0.5 rounded border border-amber-800 text-amber-400 bg-amber-950/40">
          Python / ROS2
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-3 flex-wrap">
        {codeSnippets.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveId(s.id)}
            className="text-xs font-mono px-3 py-1.5 rounded transition-all"
            style={{
              background: activeId === s.id ? "rgba(0,229,255,0.12)" : "oklch(0.13 0.009 240)",
              color: activeId === s.id ? "#00e5ff" : "#64748b",
              border: `1px solid ${activeId === s.id ? "#00e5ff" : "oklch(0.20 0.01 240)"}`,
            }}
          >
            {s.title.split(" (")[0]}
          </button>
        ))}
      </div>

      {/* Description */}
      <p className="text-sm mb-3" style={{ color: "#94a3b8", fontFamily: "'Inter', sans-serif" }}>
        {active.description}
      </p>

      {/* Code block */}
      <div className="relative rounded" style={{ background: "oklch(0.07 0.005 240)", border: "1px solid oklch(0.20 0.01 240)", borderLeft: "3px solid #00e5ff" }}>
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2" style={{ borderBottom: "1px solid oklch(0.15 0.008 240)" }}>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
            <span className="text-xs font-mono ml-2" style={{ color: "#475569" }}>
              {active.id}.py
            </span>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 text-xs font-mono px-2 py-1 rounded transition-all hover:bg-white/5"
            style={{ color: copied ? "#00ff88" : "#475569" }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "copied" : "copy"}
          </button>
        </div>

        {/* Code */}
        <div className="overflow-x-auto">
          <pre
            className="p-4 text-xs leading-relaxed"
            style={{ fontFamily: "'JetBrains Mono', monospace", color: "#cdd9e5", margin: 0 }}
            dangerouslySetInnerHTML={{ __html: highlight(active.code) }}
          />
        </div>
      </div>
    </div>
  );
}

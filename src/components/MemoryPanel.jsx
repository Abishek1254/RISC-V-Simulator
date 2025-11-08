// src/components/MemoryPanel.jsx
import React from "react";

/**
 * Props:
 * - memory: Uint8Array or number[]     // The memory buffer from CPU
 * - highlight: number | null           // Address to highlight (PC or last access)
 */
export default function MemoryPanel({ memory, highlight }) {
  if (!memory) return <div className="panel" style={{ padding: 12 }}>No memory allocated.</div>;

  const rows = [];
  const bytesPerRow = 16;

  for (let i = 0; i < memory.length; i += bytesPerRow) {
    const slice = memory.slice(i, i + bytesPerRow);
    const hexBytes = Array.from(slice).map((b, index) => {
      const addr = i + index;
      const isHL = highlight === addr;

      return (
        <span
          key={index}
          style={{
            padding: "0 4px",
            background: isHL ? "rgba(34,197,94,0.35)" : "transparent",
            borderRadius: "3px",
            fontWeight: isHL ? "bold" : "normal",
          }}
        >
          {b.toString(16).padStart(2, "0")}
        </span>
      );
    });

    rows.push(
      <div key={i} style={{ fontFamily: "monospace", fontSize: 15, lineHeight: "20px" }}>
        <span style={{ opacity: 0.5, paddingRight: 8 }}>
          {i.toString(16).padStart(4, "0")}:
        </span>
        {hexBytes}
      </div>
    );
  }

  return (
    <div className="panel" style={{ padding: 14, maxHeight: 340, overflowY: "auto" }}>
      <strong className="section-heading">Memory (Hex View)</strong>
      <div style={{ marginTop: 8 }}>{rows}</div>
    </div>
  );
}

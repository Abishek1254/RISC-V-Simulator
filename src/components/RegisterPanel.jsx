// src/components/RegisterPanel.jsx
import React from "react";

/**
 * Props:
 * - registers: number[] (length 32)
 * - pc: number
 * - highlight: number | null   // register index to highlight, e.g., 3 means x3
 */
export default function RegisterPanel({ registers, pc, highlight }) {
  if (!registers)
    return (
      <div className="panel" style={{ padding: 12 }}>
        No registers allocated.
      </div>
    );

  // Format PC: decimal + hex
  const hexPC = pc.toString(16).padStart(8, "0").toUpperCase();

  return (
    <div className="panel" style={{ padding: 12, maxHeight: 340, overflowY: "auto" }}>
      <strong className="section-heading">Registers</strong>

      {/* PC Display */}
      <div style={{ marginTop: 8, marginBottom: 8, fontFamily: "monospace" }}>
        <span style={{ opacity: 0.6, marginRight: 6 }}>PC:</span>
        {pc} <span style={{ opacity: 0.5 }}>({"0x" + hexPC})</span>
      </div>

      {/* Register list */}
      {registers.map((value, index) => {
        const isHL = highlight === index;

        return (
          <div
            key={index}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "4px 6px",
              borderRadius: 4,
              fontFamily: "monospace",
              fontSize: 15,
              background: isHL ? "rgba(34,197,94,0.25)" : "transparent",
              fontWeight: isHL ? "bold" : "normal",
            }}
          >
            <span style={{ opacity: 0.8 }}>x{index.toString().padStart(2, "0")}</span>
            <span>{value}</span>
          </div>
        );
      })}
    </div>
  );
}

// src/components/ControlPanel.jsx
import React from "react";

/**
 * Props:
 * - onLoad:   () => void           // Parse & load code into CPU
 * - onRun:    () => void           // Run continuously
 * - onStep:   () => void           // Execute one instruction
 * - onReset:  () => void           // Reset CPU state
 * - running:  boolean              // Whether CPU is currently running
 * - halted:   boolean              // Whether CPU stopped (ECALL / end)
 */
export default function ControlPanel({ onLoad, onRun, onStep, onReset, running, halted }) {

  return (
    <div className="panel" style={{ padding: "12px" }}>
      <strong className="section-heading">Controls</strong>

      <div style={{ marginTop: 12, display: "flex", gap: 12, flexWrap: "wrap" }}>

        <button className="btn" onClick={onLoad}>
          Load Program
        </button>

        <button className="btn" onClick={onStep} disabled={running || halted}>
          Step
        </button>

        <button
          className="btn"
          onClick={onRun}
          disabled={running || halted}
        >
          Run
        </button>

        <button className="btn danger" onClick={onReset}>
          Reset
        </button>

        <div style={{ marginTop: 12, fontSize: 14, opacity: 0.8 }}>
        Status:{" "}
        {halted
          ? "CPU Halted ✅"
          : running
          ? "Running... ⚙️"
          : "Idle ⏸️"}
      </div>

      </div>

      
    </div>
  );
}

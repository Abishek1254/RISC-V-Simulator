// src/components/CodeEditor.jsx
import React, { useRef, useEffect } from "react";

/**
 * Props:
 * - code: string
 * - onChange: (newCode) => void
 * - currentLine: number | undefined   // 0-based line index to highlight
 * - isParsed: boolean
 */
export default function CodeEditor({ code, onChange, currentLine, isParsed }) {
  const textareaRef = useRef(null);
  const gutterRef = useRef(null);

  // Keep gutter height in sync with textarea scroll
  useEffect(() => {
    const ta = textareaRef.current;
    const gutter = gutterRef.current;
    if (!ta || !gutter) return;
    const onScroll = () => (gutter.scrollTop = ta.scrollTop);
    ta.addEventListener("scroll", onScroll);
    return () => ta.removeEventListener("scroll", onScroll);
  }, []);

  // handle tab insertion (2 spaces) and ctrl+/ comment toggle (simple)
  const handleKeyDown = (e) => {
    const ta = textareaRef.current;
    if (!ta) return;

    // Tab => insert two spaces
    if (e.key === "Tab") {
      e.preventDefault();
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const value = ta.value;
      const newValue = value.slice(0, start) + "  " + value.slice(end);
      onChange(newValue);
      // reposition cursor
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
    }

    // Ctrl+/ or Cmd+/ to toggle comment for current line(s)
    if ((e.ctrlKey || e.metaKey) && e.key === "/") {
      e.preventDefault();
      const value = ta.value;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;

      // find line starts/ends
      const before = value.slice(0, start);
      const selection = value.slice(start, end);
      const after = value.slice(end);

      // determine full-line selection range
      const lineStart = before.lastIndexOf("\n") + 1;
      const lineEndOffset = end === value.length ? end : value.indexOf("\n", end);
      const lineEnd = lineEndOffset === -1 ? value.length : lineEndOffset;

      const lines = value.slice(lineStart, lineEnd).split("\n");
      const allCommented = lines.every((L) => L.trim().startsWith("#"));

      const toggled = lines
        .map((L) => (allCommented ? L.replace(/^(\s*)#\s?/, "$1") : (L.length ? "# " + L : L)))
        .join("\n");

      const newValue = value.slice(0, lineStart) + toggled + value.slice(lineEnd);
      onChange(newValue);

      // set selection to the toggled block
      requestAnimationFrame(() => {
        const newStart = lineStart;
        const newEnd = lineStart + toggled.length;
        ta.selectionStart = newStart;
        ta.selectionEnd = newEnd;
      });
    }
  };

  // produce line numbers
  const lines = (code || "").split("\n");
  const showLine = (i) => {
    const isCurrent = typeof currentLine === "number" && currentLine === i;
    return (
      <div
        key={i}
        style={{
          padding: "2px 6px",
          height: 20,
          display: "flex",
          alignItems: "center",
          background: isCurrent ? "rgba(34,197,94,0.06)" : "transparent",
          color: isCurrent ? "var(--accent)" : "var(--muted)",
          fontFamily: "monospace",
          fontSize: 12,
        }}
      >
        {i + 1}
      </div>
    );
  };

  return (
    <div className="panel" style={{ padding: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <strong className="section-heading">Assembly</strong>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span className="small">{isParsed ? "Parsed ✅" : "Not loaded"}</span>
          <span className="small">Lines: {lines.length}</span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, height: 340, borderRadius: 6, overflow: "hidden" }}>
        {/* gutter */}
        <div
          ref={gutterRef}
          style={{
            width: 48,
            background: "rgba(255,255,255,0.02)",
            paddingTop: 6,
            overflow: "auto",
            textAlign: "right",
            borderTopLeftRadius: 6,
            borderBottomLeftRadius: 6,
          }}
        >
          {lines.map((_, i) => showLine(i))}
        </div>

        {/* textarea */}
        <textarea
          ref={textareaRef}
          className="code-editor"
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          style={{
            flex: 1,
            outline: "none",
            border: "none",
            background: "transparent",
            resize: "none",
            height: "100%",
            padding: 8,
            fontFamily: "monospace",
            fontSize: 13,
            lineHeight: "20px",
            color: "var(--text)",
          }}
        />
      </div>

      <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between" }}>
        <div className="small">Tip: Tab inserts two spaces • Ctrl/Cmd + / toggles comment</div>
        <div className="small">PC highlight shows current instruction</div>
      </div>
    </div>
  );
}

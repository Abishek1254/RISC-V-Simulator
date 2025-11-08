// src/App.jsx
import React, { useState, useRef } from "react";

import CodeEditor from "./components/CodeEditor";
import ControlPanel from "./components/ControlPanel";
import RegisterPanel from "./components/RegisterPanel";
import MemoryPanel from "./components/MemoryPanel";
import ProgramSelector from "./components/ProgramSelector";

import CPU from "./simulator/CPU";
import Parser from "./simulator/Parser";
import Executor from "./simulator/Executor";

import "./index.css";

function App() {
  const [assemblyCode, setAssemblyCode] = useState(
    "# ADD x3 = x1 + x2\naddi x1, x0, 5\naddi x2, x0, 7\nadd x3, x1, x2"
  );

  const [cpuState, setCpuState] = useState(() => {
    const cpu = new CPU(256);
    return cpu.getState();
  });

  const [isParsed, setIsParsed] = useState(false);
  const [statusText, setStatusText] = useState("Idle");

  const isRunningRef = useRef(false);   // ✅ FIX: control run using ref

  const cpuRef = useRef(new CPU(256));
  const parserRef = useRef(new Parser());
  const executorRef = useRef(new Executor());

  const refreshState = () => {
    setCpuState(cpuRef.current.getState());
  };

  const loadProgram = () => {
    try {
      setStatusText("Loading program...");
      const instructions = parserRef.current.parseAssembly(assemblyCode);
      cpuRef.current.reset();
      cpuRef.current.loadProgram(instructions);
      setIsParsed(true);
      refreshState();
      setStatusText("Program Loaded");
    } catch (e) {
      setStatusText("Parse Error");
      alert("Parse error: " + e.message);
    }
  };

  const step = () => {
    const ok = executorRef.current.step(cpuRef.current);
    refreshState();
    if (!ok) {
      setStatusText("Halted");
      isRunningRef.current = false;
      return false;
    }
    setStatusText(`PC: ${cpuRef.current.pc}`);
    return true;
  };

  // ✅ FINAL FIXED RUN LOGIC
  const runProgram = () => {
    if (!isParsed) loadProgram();
    if (isRunningRef.current) return;

    isRunningRef.current = true;
    setStatusText("Running...");

    const loop = () => {
      if (!isRunningRef.current) return;

      const ok = step();
      if (!ok) {
        isRunningRef.current = false;
        setStatusText("Finished");
        return;
      }

      setTimeout(loop, 120); // smooth updates
    };

    loop();
  };

  const resetProgram = () => {
    isRunningRef.current = false;
    cpuRef.current.reset();
    setIsParsed(false);
    setStatusText("Idle");
    refreshState();
  };

  const currentLine = cpuState?.pc ?? undefined;

  return (
    <div className="App" style={{ padding: 12 }}>
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <ProgramSelector setCode={setAssemblyCode} onSelectProgram={setAssemblyCode} />
          <CodeEditor code={assemblyCode} onChange={setAssemblyCode} currentLine={currentLine} isParsed={isParsed} />

          <div style={{ marginTop: 12 }}>
            <ControlPanel
              onLoad={loadProgram}
              onStep={step}
              onRun={runProgram}
              onReset={resetProgram}
            />
          </div>

          <div style={{ marginTop: 8, color: "#ccc" }}>
            Status: {statusText}
          </div>
        </div>

        <div style={{ width: 620 }}>
          <RegisterPanel registers={cpuState.registers} pc={cpuState.pc} />
          <div style={{ height: 12 }} />
          <MemoryPanel memory={cpuState.memory} />
        </div>
      </div>
    </div>
  );
}

export default App;

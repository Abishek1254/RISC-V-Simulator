// src/components/ProgramSelector.jsx
import React, { useState } from "react";

/**
 * Props:
 * - onSelectProgram: (codeString) => void    // preferred name used in App.jsx (onSelectProgram={setAssemblyCode})
 * - setCode: (codeString) => void            // older name some versions used (setCode={setAssemblyCode})
 *
 * This component supports both prop names for backwards compatibility.
 */

export default function ProgramSelector(props) {
  // support either prop name
  const onSelectProgram = props.onSelectProgram ?? props.setCode;

  const [selected, setSelected] = useState("");

  // Example RISC-V assembly snippets (RV32I only)
  const examples = {
    "Add Two Numbers": `
# ADD x3 = x1 + x2
addi x1, x0, 5
addi x2, x0, 7
add x3, x1, x2
`,
    "Sum 1..10 Loop": `
# sum = 1 + 2 + ... + 10
addi x1, x0, 1     # i = 1
addi x2, x0, 0     # sum = 0
addi x3, x0, 10    # limit = 10

loop:
  add x2, x2, x1   # sum += i
  addi x1, x1, 1   # i++
  blt x1, x3, loop # repeat while i < 10
`,
    "Load and Store Example": `
# Store 12 into memory and load it to a register
addi x1, x0, 12
sw x1, 0(x0)
lw x2, 0(x0)
`,
 "Max of Two Numbers": `
# Find maximum of x1 and x2, store in x3 (clean, if-else flow)
addi x1, x0, 15       # x1 = 15
addi x2, x0, 22       # x2 = 22
slt x4, x1, x2        # x4 = (x1 < x2) ? 1 : 0
bne x4, x0, store_x2  # if (x1 < x2) goto store_x2
add x3, x1, x0        # x3 = x1 (x1 >= x2)
jal x0, done
store_x2:
add x3, x2, x0        # x3 = x2 (x1 < x2)
done:
`,
  "Bitwise Operators and Jumps": `
# Bitwise/logic test and unconditional jump
addi x1, x0, 12
addi x2, x0, 25
and x3, x1, x2
or x4, x1, x2
xor x5, x1, x2
bne x3, x0, skip
addi x6, x0, 99
jal x0, next
skip:
addi x6, x0, 123
next:
# x3, x4, x5 have bitwise results; x6 = 123 if branch worked
`
  };

  const handleLoad = () => {
    if (!onSelectProgram) {
      // defensive: if parent didn't pass either prop, show helpful console message
      console.error(
        "ProgramSelector: no callback prop found. Pass either onSelectProgram or setCode to ProgramSelector."
      );
      return;
    }

    if (selected && examples[selected]) {
      onSelectProgram(examples[selected].trim());
    }
  };

  return (
    <div className="panel" style={{ padding: 12 }}>
      <strong className="section-heading">Program Selector</strong>

      <div style={{ marginTop: 10 }}>
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          style={{
            width: "100%",
            padding: "6px",
            background: "#222",
            border: "1px solid #444",
            borderRadius: "6px",
            color: "#eee",
          }}
        >
          <option value="">-- Select Example Program --</option>
          {Object.keys(examples).map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <button
        className="btn"
        onClick={handleLoad}
        disabled={!selected}
        style={{ marginTop: 12, width: "100%" }}
      >
        Load into Editor
      </button>
    </div>
  );
}

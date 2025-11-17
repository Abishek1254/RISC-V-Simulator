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
addi x3, x0, 11    # limit = 11
loop:
  add x2, x2, x1   # sum += i
  addi x1, x1, 1   # i++
  blt x1, x3, loop # repeat while i < 11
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
addi x1, x0, 12      # x1 = 12
addi x2, x0, 25      # x2 = 25
and  x3, x1, x2      # bitwise AND
or   x4, x1, x2      # bitwise OR
xor  x5, x1, x2      # bitwise XOR
bne  x3, x0, skip    # if x3 != 0 → go to skip
addi x6, x0, 99      # executes only if x3 == 0
jal  x0, next        # skip ADDI below
skip:
addi x6, x0, 123     # executes if branch was taken
next:
# x3, x4, x5 have bitwise results; x6 = 123 if branch worked
`,
"JAL Instruction Test": `
# Test JAL: Jump and Link
# JAL stores return address in rd and jumps to label

addi x1, x0, 5       # x1 = 5 (just sanity register)
jal x2, target       # x2 = PC+1, jump to target
addi x3, x0, 99      # (this must be skipped if JAL works)

target:
  addi x4, x0, 42    # x4 = 42 to confirm we reached label
  addi x5, x2, 0     # copy return address into x5 for visibility
  # End
`,
"JALR Instruction Test": `
# Test JALR: Jump and Link Register
# JALR stores return address in rd and jumps to (rs1 + imm)

# Setup: x5 will hold a jump target
addi x5, x0, 100      # x5 = 100 (jump base address)

# Clear x1 initially
addi x1, x0, 0        # x1 = 0

# Perform JALR
# x1 = return address (PC+1)
# PC = x5 + 12 = 112 → jump to virtual address 112
jalr x1, x5, 12       

# This instruction MUST BE SKIPPED if JALR works
addi x2, x0, 999      # should NOT execute

# When PC jumps, we land somewhere else in code memory,
# but for simulation-based testing you will see:
#
# Expected:
#   x5 = 100
#   x1 = 12     (return address was PC+1 when JALR executed)
#   PC = 112   (100 + 12)
#
#   x2 MUST still be 0 (because the addi x2 was skipped)
#
# Check register panel:
#   x1 should contain return address
#   x2 should NOT be 999
`
  };

  const examples2= {
    "R-Format Instruction Test": `
# R-Format Instruction Test (RV32I)

# Setup test values
addi x1, x0, 12        # x1 = 12  (0b00001100)
addi x2, x0, 5         # x2 = 5   (0b00000101)

# 1) ADD
add  x3, x1, x2        # x3 = 12 + 5 = 17

# 2) SUB
sub  x4, x1, x2        # x4 = 12 - 5 = 7

# 3) SLL  (Logical Shift Left)
sll  x5, x1, x2        # x5 = 12 << 5 = 384

# 4) SLT  (Set if x1 < x2, signed compare)
slt  x6, x1, x2        # 12 < 5 ? no → x6 = 0
slt  x7, x2, x1        # 5 < 12 ? yes → x7 = 1

# 5) SLTU (Unsigned compare, same idea but unsigned)
sltu x8, x1, x2        # still false → x8 = 0

# 6) XOR
xor  x9, x1, x2        # x9 = 12 ^ 5 = 9

# 7) SRL (Logical shift right)
srl x10, x1, x2        # x10 = 12 >> 5 = 0

# 8) SRA (Arithmetic shift right)
sra x11, x1, x2        # x11 = 12 >> 5 = 0 (same as SRL, since positive)

# 9) OR
or  x12, x1, x2        # x12 = 12 | 5 = 13

# 10) AND
and x13, x1, x2        # x13 = 12 & 5 = 4

# End — inspect register panel for correctness
`,

"I-Format Instruction Test": `
# I-Format Instruction Test (RV32I)

# Setup base values
addi x1, x0, 12       # x1 = 12
addi x2, x0, 5        # x2 = 5

# ----- Arithmetic -----
addi x3, x1, 7        # x3 = 12 + 7  = 19

# ----- Comparison (signed/unsigned) -----
slti x4, x1, 10       # x4 = (12 < 10) ? 1 : 0 → 0
slti x5, x2, 10       # x5 = (5 < 10) ? 1 : 0  → 1

sltiu x6, x1, 10      # x6 = (12 < 10 unsigned)? → 0
sltiu x7, x2, 10      # x7 = (5 < 10 unsigned)?  → 1

# ----- Bitwise Immediate -----
andi x8, x1, 6        # x8 = 12 & 6  = 4
ori  x9, x1, 6        # x9 = 12 | 6  = 14
xori x10, x1, 6       # x10 = 12 ^ 6 = 10

# ----- Shift Immediate -----
slli x11, x1, 2       # x11 = 12 << 2 = 48
srli x12, x1, 2       # x12 = 12 >> 2 = 3 (logical)
srai x13, x1, 2       # x13 = 12 >> 2 = 3 (arithmetic, same since positive)

# Negative value test for observing SRLI vs SRAI
addi x14, x0, -16     # x14 = -16  (0xFFFFFFF0)
srli x15, x14, 2      # x15 = logical right shift of negative (fills with 0s)
srai x16, x14, 2      # x16 = arithmetic right shift (sign preserved)
`,

"Load and Store Full Test": `
# Load and Store Instructions Test (LB, LH, LW, LBU, LHU, SB, SH, SW)

# --- Initialize Base Address ---
addi x10, x0, 0        # x10 = 0 (base memory address)

# --- Write sample data into registers ---
addi x1, x0, 0x784F    # x1 = 0x0000784F  (for SB, SH, SW testing)
addi x2, x0, 0x12345678 # x2 = 0x12345678
addi x3, x0, 0xFFFFABCD # x3 = 0xFFFFABCD (negative in signed)

# --- Store values into memory ---
sw x2, 0(x10)         # memory[0]  = 0x12345678
sw x3, 4(x10)         # memory[4]  = 0xFFFFABCD
sw x1, 8(x10)         # memory[8]  = 0x0000784F

# --- Load Word (LW) ---
lw x11, 0(x10)        # x11 = 0x12345678
lw x12, 4(x10)        # x12 = 0xFFFFABCD
lw x13, 8(x10)        # x13 = 0x0000784F

# --- Load Halfword (LH) (sign-extend) ---
lh x14, 8(x10)        # lower 16 bits of 0x784F → 0x784F (positive)
lh x15, 4(x10)        # lower 16 bits of 0xABCD → signed → negative

# --- Load Halfword Unsigned (LHU) ---
lhu x16, 4(x10)       # lower 16 bits of 0xABCD → 0xABCD positive unsigned

# --- Load Byte (LB) (sign extend) ---
lb x17, 8(x10)        # lowest byte of 0x784F → 0x4F → unsigned positive
lb x18, 4(x10)        # lowest byte of 0xABCD → 0xCD → signed negative

# --- Load Byte Unsigned (LBU) ---
lbu x19, 4(x10)       # lowest byte of 0xABCD → 0xCD → unsigned positive

# --- Store Byte (SB) and Store Halfword (SH) (overwrite effect visible in memory) ---
sb x1, 12(x10)        # writes lower 8 bits of x1 into memory[12] word index
sh x1, 16(x10)        # writes lower 16 bits of x1 into memory[16] word index

# --- Store Word (SW) ---
sw x1, 20(x10)        # memory[20] = full word 0x0000784F

# Expected result snapshot:
# x11 = 0x12345678
# x12 = 0xFFFFABCD
# x13 = 0x0000784F
# x14 = 0x0000784F
# x15 = (signed AB CD) negative
# x16 = 0x0000ABCD
# x17 = 0x0000004F
# x18 = 0xFFFFFFCD
# x19 = 0x000000CD

# Check memory panel for updated word values.
`,

"Branch Instructions Test": `
# Initialize registers
addi x1, x0, 10     # x1 = 10
addi x2, x0, 10     # x2 = 10
addi x3, x0, 5      # x3 = 5
addi x4, x0, 20     # x4 = 20
addi x5, x0, 0      # result register

# === BEQ Test: x1 == x2 ===
beq x1, x2, beq_pass
addi x5, x0, 1      # FAIL branch did not take
jal x0, next1
beq_pass:
addi x5, x0, 100    # PASS branch taken

next1:

# === BNE Test: x1 != x3 ===
bne x1, x3, bne_pass
addi x5, x0, 2      # FAIL
jal x0, next2
bne_pass:
addi x5, x0, 200    # PASS

next2:

# === BLT Test: x3 < x1 ===
blt x3, x1, blt_pass
addi x5, x0, 3      # FAIL
jal x0, next3
blt_pass:
addi x5, x0, 300    # PASS

next3:

# === BGE Test: x1 >= x3 ===
bge x1, x3, bge_pass
addi x5, x0, 4      # FAIL
jal x0, next4
bge_pass:
addi x5, x0, 400    # PASS

next4:

# === BLTU Test (Unsigned): 5 < 20 ===
bltu x3, x4, bltu_pass
addi x5, x0, 5      # FAIL
jal x0, next5
bltu_pass:
addi x5, x0, 500    # PASS

next5:

# === BGEU Test (Unsigned): 20 >= 5 ===
bgeu x4, x3, bgeu_pass
addi x5, x0, 6      # FAIL
jal x0, done
bgeu_pass:
addi x5, x0, 600    # PASS

done:
# Final expected value in x5 = 600
#
# If your branch logic is correct:
#   x5 should end as: 600
#
# If any branch fails, x5 will be different -> easy debugging.
`,
"Upper Immediate Instructions Test": `
# Test LUI and AUIPC

# LUI loads immediate << 12
lui x5, 1           # x5 = 1 << 12 = 4096
lui x6, 2           # x6 = 2 << 12 = 8192

# AUIPC adds PC-relative upper immediate (PC value depends on position)
# But relative difference between AUIPC results stays valid
auipc x7, 1         # x7 = PC + (1 << 12)
auipc x8, 2         # x8 = PC + (2 << 12)

# Basic arithmetic checks to validate values properly loaded
addi x9,  x5, 5     # x9  = 4096 + 5  = 4101
addi x10, x6, 10    # x10 = 8192 + 10 = 8202

# Move values to verify visually in register panel
add x11, x7, x0     # x11 = x7 (copies AUIPC result)
add x12, x8, x0     # x12 = x8
`,
  }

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

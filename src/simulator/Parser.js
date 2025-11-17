// src/simulator/Parser.js
// Simple assembler-style parser for RV32I (no pseudo-instructions).
// It returns an array of instruction objects where:
//  - op: upper-case mnemonic string
//  - rd, rs1, rs2: register numbers (if present)
//  - imm: signed 32-bit immediate (for I/S/B/J/U-type use cases)
// Labels are resolved to byte addresses and branch/jump immediates are returned in bytes:
//    imm = labelByteAddress - currentInstructionByteAddress

export default class Parser {
  parseAssembly(code) {
    const lines = code.split("\n");

    const instructions = [];
    const labels = {};

    // helper: parse an immediate token which may be decimal, negative decimal,
    // or hex (0x...). returns signed 32-bit (JS number)
    const parseImmediateToken = (tok) => {
      if (!tok) return 0;
      tok = tok.trim();
      // hex like 0xFF or -0x10
      const neg = tok.startsWith("-");
      let raw = tok;
      if (neg) raw = tok.slice(1);
      let val;
      if (/^0x[0-9a-fA-F]+$/.test(raw)) {
        val = parseInt(raw, 16);
      } else {
        // decimal
        val = parseInt(raw, 10);
      }
      if (isNaN(val)) return 0;
      if (neg) val = -val;
      // return as 32-bit signed
      return val | 0;
    };

    // PASS 1: remove inline comments, collect labels (labels store byte addresses)
    // We'll also collect non-label instruction text in an array with their original line index.
    const instrLines = [];
    lines.forEach((rawLine) => {
      const noComment = rawLine.split("#")[0].trim();
      if (!noComment) return;

      if (noComment.endsWith(":")) {
        const labelName = noComment.slice(0, -1).trim();
        // label address = next instruction's byte address (instructions.length * 4)
        labels[labelName] = instrLines.length * 4;
      } else {
        instrLines.push(noComment);
      }
    });

    // PASS 2: parse each instruction string into an object
    const reg = (r) => {
      if (!r) return 0;
      r = r.trim();
      if (r.startsWith("x")) return parseInt(r.slice(1), 10);
      return parseInt(r, 10);
    };

    const parseMemOperand = (memStr) => {
      // formats: imm(rs1) where imm can be decimal or hex (possible negative)
      // e.g. 12(x5) or -8(x2) or 0x10(x3)
      const m = memStr.match(/^(-?0x[0-9a-fA-F]+|-?\d+)\((x?\d+)\)$/);
      if (!m) throw new Error(`Invalid memory operand: ${memStr}`);
      return {
        imm: parseImmediateToken(m[1]),
        rs: reg(m[2]),
      };
    };

    const parsed = instrLines.map((line, idx) => {
      const parts = line.replace(/,/g, " ").trim().split(/\s+/).filter(Boolean);
      const op = (parts[0] || "").toUpperCase();

      switch (op) {
        // R-type
        case "ADD":
        case "SUB":
        case "SLL":
        case "SLT":
        case "SLTU":
        case "XOR":
        case "SRL":
        case "SRA":
        case "OR":
        case "AND":
          return {
            op,
            rd: reg(parts[1]),
            rs1: reg(parts[2]),
            rs2: reg(parts[3]),
          };

        // I-type arithmetic/logical (rd, rs1, imm)
        case "ADDI":
        case "SLTI":
        case "SLTIU":
        case "XORI":
        case "ORI":
        case "ANDI":
        case "SLLI":
        case "SRLI":
        case "SRAI":
          return {
            op,
            rd: reg(parts[1]),
            rs1: reg(parts[2]),
            imm: parseImmediateToken(parts[3]),
          };

        // Loads: rd, imm(rs1)
        case "LB":
        case "LH":
        case "LW":
        case "LBU":
        case "LHU": {
          const mem = parseMemOperand(parts[2]);
          return {
            op,
            rd: reg(parts[1]),
            rs1: mem.rs,
            imm: mem.imm,
          };
        }

        // Stores: rs2, imm(rs1)
        case "SB":
        case "SH":
        case "SW": {
          const mem = parseMemOperand(parts[2]);
          return {
            op,
            rs1: mem.rs,
            rs2: reg(parts[1]),
            imm: mem.imm,
          };
        }

        // Branches: beq rs1, rs2, label
        case "BEQ":
        case "BNE":
        case "BLT":
        case "BGE":
        case "BLTU":
        case "BGEU": {
          const labelName = parts[3];
          if (!(labelName in labels)) {
            throw new Error(`Undefined label "${labelName}" in: ${line}`);
          }
          // immediate should be byte offset: targetByte - currentInstByte
          const currentByte = idx * 4;
          const targetByte = labels[labelName];
          const imm = (targetByte - currentByte) | 0;
          return {
            op,
            rs1: reg(parts[1]),
            rs2: reg(parts[2]),
            imm,
          };
        }

        // JAL: rd, label
        case "JAL": {
          const labelName = parts[2];
          if (!(labelName in labels)) {
            throw new Error(`Undefined label "${labelName}" in: ${line}`);
          }
          const currentByte = idx * 4;
          const targetByte = labels[labelName];
          const imm = (targetByte - currentByte) | 0;
          return { op, rd: reg(parts[1]), imm };
        }

        // JALR: rd, rs1, imm
        case "JALR":
          return {
            op,
            rd: reg(parts[1]),
            rs1: reg(parts[2]),
            imm: parseImmediateToken(parts[3]),
          };

        // U-type: LUI, AUIPC (imm given is treated as 20-bit immediate number)
        case "LUI":
        case "AUIPC":
          return {
            op,
            rd: reg(parts[1]),
            imm: parseImmediateToken(parts[2]),
          };

        // HALT (custom)
        case "HALT":
          return { op };

        default:
          console.error("Parser: Unknown instruction:", line);
          // Return HALT to avoid exceptions in the simulator
          return { op: "HALT" };
      }
    });

    return parsed;
  }
}

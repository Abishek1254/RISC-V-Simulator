export default class Parser {
  parseAssembly(code) {
    const lines = code.split("\n");

    let instructions = [];
    let labels = {};

    // PASS 1: Remove comments + capture labels, but DO NOT push blank/label lines
    lines.forEach(line => {
      let clean = line.split("#")[0].trim();
      if (!clean) return;

      if (clean.endsWith(":")) {
        let labelName = clean.slice(0, -1).trim();
        labels[labelName] = instructions.length;
      } else {
        instructions.push(clean);
      }
    });

    // CRUCIAL: Now remove any stray blanks or label-only lines
    instructions = instructions.filter(line => line && !line.endsWith(':'));

    // PASS 2: Convert instruction strings → objects
    return instructions.map((line, index) => {
      const parts = line.replace(/,/g, "").split(/\s+/).filter(Boolean);
      const op = parts[0].toUpperCase();
      const reg = r => parseInt(r.replace("x", ""), 10);

      switch (op) {
        // R-type: rd, rs1, rs2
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
          return { op, rd: reg(parts[1]), rs1: reg(parts[2]), rs2: reg(parts[3]) };

        // I-type: rd, rs1, imm
        case "ADDI":
        case "SLTI":
        case "SLTIU":
        case "XORI":
        case "ORI":
        case "ANDI":
        case "SLLI":
        case "SRLI":
        case "SRAI":
          return { op, rd: reg(parts[1]), rs1: reg(parts[2]), imm: Number(parts[3]) };

        // Loads
        case "LB":
        case "LH":
        case "LW":
        case "LBU":
        case "LHU": {
          const match = parts[2].match(/(-?\d+)\((x\d+)\)/);
          return { op, rd: reg(parts[1]), rs1: reg(match[2]), imm: Number(match[1]) };
        }

        // Stores
        case "SB":
        case "SH":
        case "SW": {
          const match = parts[2].match(/(-?\d+)\((x\d+)\)/);
          return { op, rs1: reg(match[2]), rs2: reg(parts[1]), imm: Number(match[1]) };
        }

        // Branches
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
          return {
            op,
            rs1: reg(parts[1]),
            rs2: reg(parts[2]),
            imm: (labels[labelName] - index - 1)
          };
        }

        // JAL (rd, label)
        case "JAL": {
          const labelName = parts[2];
          if (!(labelName in labels)) {
            throw new Error(`Undefined label "${labelName}" in: ${line}`);
          }
          return {
            op,
            rd: reg(parts[1]),
            imm: (labels[labelName] - index - 1)
          };
        }

        // JALR (rd, rs1, imm)
        case "JALR":
          return { op, rd: reg(parts[1]), rs1: reg(parts[2]), imm: Number(parts[3]) };

        // Upper immediates
        case "LUI":
        case "AUIPC":
          return { op, rd: reg(parts[1]), imm: Number(parts[2]) };

        // HALT (custom, not in RISC-V)
        case "HALT":
          return { op };

        default:
          console.error("Unknown instruction:", line);
          return { op: "HALT" };
      }
    });
  }
}

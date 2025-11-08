export default class Executor {
  step(cpu) {
     const instr = cpu.getCurrentInstruction();
  if (!instr) return false;

  // Ensure all opcodes are handled in uppercase everywhere
  const op = (instr.op || "").toUpperCase();

  const { rd, rs1, rs2, imm } = instr;
    // Helper register reads
    const r1 = rs1 !== undefined ? cpu.readRegister(rs1) : 0;
    const r2 = rs2 !== undefined ? cpu.readRegister(rs2) : 0;
    
    switch (op) {
      // Arithmetic
      case "ADD":
        cpu.writeRegister(rd, r1 + r2);
        cpu.nextPC();
        break;
      case "SUB":
        cpu.writeRegister(rd, r1 - r2);
        cpu.nextPC();
        break;
      case "ADDI":
        cpu.writeRegister(rd, r1 + imm);
        cpu.nextPC();
        break;
      case "SLT": // set less than (signed)
        cpu.writeRegister(rd, r1 < r2 ? 1 : 0);
        cpu.nextPC();
        break;
      case "SLTI": // set less than immediate (signed)
        cpu.writeRegister(rd, r1 < imm ? 1 : 0);
        cpu.nextPC();
        break;
      case "SLTU": // set less than unsigned
        cpu.writeRegister(rd, (r1 >>> 0) < (r2 >>> 0) ? 1 : 0);
        cpu.nextPC();
        break;
      case "SLTIU": // set less than immediate unsigned
        cpu.writeRegister(rd, (r1 >>> 0) < (imm >>> 0) ? 1 : 0);
        cpu.nextPC();
        break;

      // Logical
      case "AND":
        cpu.writeRegister(rd, r1 & r2);
        cpu.nextPC();
        break;
      case "ANDI":
        cpu.writeRegister(rd, r1 & imm);
        cpu.nextPC();
        break;
      case "OR":
        cpu.writeRegister(rd, r1 | r2);
        cpu.nextPC();
        break;
      case "ORI":
        cpu.writeRegister(rd, r1 | imm);
        cpu.nextPC();
        break;
      case "XOR":
        cpu.writeRegister(rd, r1 ^ r2);
        cpu.nextPC();
        break;
      case "XORI":
        cpu.writeRegister(rd, r1 ^ imm);
        cpu.nextPC();
        break;

      // Shift
      case "SLL": // shift left logical
        cpu.writeRegister(rd, r1 << (r2 & 0x1f));
        cpu.nextPC();
        break;
      case "SLLI": // shift left logical immediate
        cpu.writeRegister(rd, r1 << (imm & 0x1f));
        cpu.nextPC();
        break;
      case "SRL": // shift right logical
        cpu.writeRegister(rd, r1 >>> (r2 & 0x1f));
        cpu.nextPC();
        break;
      case "SRLI": // shift right logical immediate
        cpu.writeRegister(rd, r1 >>> (imm & 0x1f));
        cpu.nextPC();
        break;
      case "SRA": // shift right arithmetic
        cpu.writeRegister(rd, r1 >> (r2 & 0x1f));
        cpu.nextPC();
        break;
      case "SRAI": // shift right arithmetic immediate
        cpu.writeRegister(rd, r1 >> (imm & 0x1f));
        cpu.nextPC();
        break;

      // Load
      case "LW": {
        const addr = (r1 + imm) >>> 0;
        cpu.writeRegister(rd, cpu.readMemory(addr));
        cpu.nextPC();
        break;
      }
      // Store
      case "SW": {
        const addr = (r1 + imm) >>> 0;
        cpu.writeMemory(addr, r2);
        cpu.nextPC();
        break;
      }

      // Branches
      case "BEQ":
        if (r1 === r2) cpu.pc += imm;
        else cpu.nextPC();
        break;
      case "BNE":
        if (r1 !== r2) cpu.pc += imm;
        else cpu.nextPC();
        break;
      case "BLT":
        if (r1 < r2) cpu.pc += imm;
        else cpu.nextPC();
        break;
      case "BGE":
        if (r1 >= r2) cpu.pc += imm;
        else cpu.nextPC();
        break;
      case "BLTU":
        if ((r1 >>> 0) < (r2 >>> 0)) cpu.pc += imm;
        else cpu.nextPC();
        break;
      case "BGEU":
        if ((r1 >>> 0) >= (r2 >>> 0)) cpu.pc += imm;
        else cpu.nextPC();
        break;

      // Jumps
      case "JAL":
        cpu.writeRegister(rd, cpu.pc + 1); // store return address
        cpu.pc += imm;
        break;
      case "JALR": {
        const returnAddr = cpu.pc + 1;
        cpu.pc = (r1 + imm) >>> 0;
        cpu.writeRegister(rd, returnAddr);
        break;
      }

      // Upper immediate
      case "LUI":
        cpu.writeRegister(rd, imm << 12);
        cpu.nextPC();
        break;
      case "AUIPC":
        cpu.writeRegister(rd, (cpu.pc + imm) << 12);
        cpu.nextPC();
        break;

      // Halt (custom instruction)
      case "HALT":
        return false;

      default:
        console.error("Unknown instruction:", instr);
        return false;
    }

    return true;
  }
}

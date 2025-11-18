// src/simulator/Executor.js
// Single executor implementing RV32I instruction semantics.
// Assumes cpu.pc is byte-addressed and cpu.getCurrentInstruction returns
// an instruction object with fields: op (uppercase), rd, rs1, rs2, imm.

export default class Executor {
  /**
   * Execute one instruction on the provided CPU instance.
   * Returns true if execution should continue, false if halted/stopped.
   */
  step(cpu)  {
    const instr = cpu.getCurrentInstruction();
    if (!instr) 
    return false;

    const op = (instr.op || "").toUpperCase();
    const rd = instr.rd;
    const rs1 = instr.rs1;
    const rs2 = instr.rs2;
    // imm is expected to be a signed 32-bit immediate value (already computed by parser)
    const imm = instr.imm | 0;

    // convenience reads
    const r1 = (rs1 !== undefined) ? cpu.readRegister(rs1) : 0;
    const r2 = (rs2 !== undefined) ? cpu.readRegister(rs2) : 0;

    // helper to write and then move to next instruction
    const writeAndNext = (dest, val) => {
      cpu.writeRegister(dest, val | 0);
      cpu.nextPC();
    };

    switch (op) {
      // ---------------- R-type ----------------
      case "ADD":
        writeAndNext(rd, (r1 + r2) | 0);
        break;
      case "SUB":
        writeAndNext(rd, (r1 - r2) | 0);
        break;
      case "SLL":
        writeAndNext(rd, (r1 << (r2 & 0x1f)) | 0);
        break;
      case "SLT":
        writeAndNext(rd, ( (r1 | 0) < (r2 | 0) ) ? 1 : 0);
        break;
      case "SLTU":
        writeAndNext(rd, ((r1 >>> 0) < (r2 >>> 0)) ? 1 : 0);
        break;
      case "XOR":
        writeAndNext(rd, (r1 ^ r2) | 0);
        break;
      case "SRL":
        writeAndNext(rd, (r1 >>> (r2 & 0x1f)) >>> 0);
        break;
      case "SRA":
        writeAndNext(rd, (r1 >> (r2 & 0x1f)) | 0);
        break;
      case "OR":
        writeAndNext(rd, (r1 | r2) | 0);
        break;
      case "AND":
        writeAndNext(rd, (r1 & r2) | 0);
        break;

      // ---------------- I-type arithmetic/logic ----------------
      case "ADDI":
        writeAndNext(rd, (r1 + imm) | 0);
        break;
      case "SLTI":
        writeAndNext(rd, ((r1 | 0) < (imm | 0)) ? 1 : 0);
        break;
      case "SLTIU":
        writeAndNext(rd, ((r1 >>> 0) < (imm >>> 0)) ? 1 : 0);
        break;
      case "XORI":
        writeAndNext(rd, (r1 ^ imm) | 0);
        break;
      case "ORI":
        writeAndNext(rd, (r1 | imm) | 0);
        break;
      case "ANDI":
        writeAndNext(rd, (r1 & imm) | 0);
        break;

      // Shift-immediates (I-type but treated specially; imm here is small)
      case "SLLI":
        writeAndNext(rd, (r1 << (imm & 0x1f)) | 0);
        break;
      case "SRLI":
        writeAndNext(rd, (r1 >>> (imm & 0x1f)) >>> 0);
        break;
      case "SRAI":
        writeAndNext(rd, (r1 >> (imm & 0x1f)) | 0);
        break;

      // ---------------- Loads ----------------
      case "LB": {
        const addr = ((r1 + imm) >>> 0);
        const val = cpu.loadByteSigned(addr);
        writeAndNext(rd, val);
        break;
      }
      case "LBU": {
        const addr = ((r1 + imm) >>> 0);
        const val = cpu.loadByteUnsigned(addr);
        writeAndNext(rd, val);
        break;
      }
      case "LH": {
        const addr = ((r1 + imm) >>> 0);
        const val = cpu.loadHalfwordSigned(addr);
        writeAndNext(rd, val);
        break;
      }
      case "LHU": {
        const addr = ((r1 + imm) >>> 0);
        const val = cpu.loadHalfwordUnsigned(addr);
        writeAndNext(rd, val);
        break;
      }
      case "LW": {
        const addr = ((r1 + imm) >>> 0);
        const val = cpu.loadWord(addr);
        writeAndNext(rd, val);
        break;
      }

      // ---------------- Stores ----------------
      case "SB": {
        const addr = ((r1 + imm) >>> 0);
        cpu.storeByte(addr, r2 & 0xFF);
        cpu.nextPC();
        break;
      }
      case "SH": {
        const addr = ((r1 + imm) >>> 0);
        cpu.storeHalfword(addr, r2 & 0xFFFF);
        cpu.nextPC();
        break;
      }
      case "SW": {
        const addr = ((r1 + imm) >>> 0);
        cpu.storeWord(addr, r2);
        cpu.nextPC();
        break;
      }

      // ---------------- Branches ----------------
      // NOTE: imm is a byte offset (targetByte - currentPC)
      case "BEQ":
        if (r1 === r2) {
          cpu.pc = (cpu.pc + imm) >>> 0;
        } 
        else {
          cpu.nextPC();
        }
        break;
      case "BNE":
        if (r1 !== r2) {
          cpu.pc = (cpu.pc + imm) >>> 0;
        } else {
          cpu.nextPC();
        }
        break;
      case "BLT":
        if ((r1 | 0) < (r2 | 0)) {
          cpu.pc = (cpu.pc + imm) >>> 0;
        } else {
          cpu.nextPC();
        }
        break;
      case "BGE":
        if ((r1 | 0) >= (r2 | 0)) {
          cpu.pc = (cpu.pc + imm) >>> 0;
        } else {
          cpu.nextPC();
        }
        break;
      case "BLTU":
        if ((r1 >>> 0) < (r2 >>> 0)) {
          cpu.pc = (cpu.pc + imm) >>> 0;
        } else {
          cpu.nextPC();
        }
        break;
      case "BGEU":
        if ((r1 >>> 0) >= (r2 >>> 0)) {
          cpu.pc = (cpu.pc + imm) >>> 0;
        } else {
          cpu.nextPC();
        }
        break;

      // ---------------- Jumps ----------------
      case "JAL": {
        // imm is byte offset (targetByte - currentPC)
        const returnAddr = (cpu.pc + 4) >>> 0;
        cpu.writeRegister(rd, returnAddr);
        cpu.pc = (cpu.pc + imm) >>> 0;
        break;
      }
      case "JALR": {
        // rd, rs1, imm
        const returnAddr = (cpu.pc + 4) >>> 0;
        let tgt = ((r1 + imm) >>> 0);
        // clear LSB per spec
        tgt = (tgt & (~1)) >>> 0;
        cpu.writeRegister(rd, returnAddr);
        cpu.pc = tgt;
        break;
      }

      // ---------------- Upper immediates ----------------
      case "LUI": {
        // imm is the 20-bit upper immediate field (we store it already as signed/unsigned number)
        // LUI writes imm << 12
        writeAndNext(rd, (imm << 12) | 0);
        break;
      }
      case "AUIPC": {
        // AUIPC: rd = PC + (imm << 12)
        const target = (cpu.pc + ((imm << 12) | 0)) >>> 0;
        writeAndNext(rd, target | 0);
        break;
      }

      // Custom halt for convenience (not part of RV32I)
      case "HALT":
        return false;

      default:
        console.error("Executor.step: Unknown or unimplemented instruction:", instr);
        return false;
    }

    return true;
  }
}

// src/simulator/CPU.js
// Byte-addressable RV32I CPU (no instruction execution here).
// This file provides registers, memory, PC (byte-addressed) and
// robust byte/halfword/word helpers.

export default class CPU {
  /**
   * @param {number} memoryBytes number of bytes to allocate for memory (default 4096)
   */
  constructor(memoryBytes = 4096) {
    // 32 general purpose registers (x0 - x31)
    this.registers = new Array(32).fill(0);
    this.registers[0] = 0; // x0 is hardwired zero

    // BYTE-ADDRESSABLE MEMORY (Uint8Array)
    this.memory = new Uint8Array(memoryBytes);

    // Program counter (byte-addressed)
    this.pc = 0;

    // Program storage (array of parsed instruction objects)
    this.program = [];
  }

  reset() {
    this.registers.fill(0);
    this.registers[0] = 0;
    this.memory.fill(0);
    this.pc = 0;
    this.program = [];
  }

  loadProgram(instructionList) {
    // instructionList is an array of objects produced by Parser.parseAssembly
    this.program = instructionList || [];
    this.pc = 0;
  }

  // Get current instruction based on byte-address PC
  getCurrentInstruction() {
    // PC must be word-aligned for normal instruction flow
    if (this.pc % 4 !== 0) {
      console.warn(`Unaligned PC: ${this.pc} (not multiple of 4)`);
    }
    const index = (this.pc >>> 2); // divide by 4
    if (index < 0 || index >= this.program.length) 
    return null;
    return this.program[index];
  }

  // Move to next instruction (PC increases by 4 bytes)
  nextPC() {
    this.pc = (this.pc + 4) >>> 0;
  }

  // ---------------- Registers ----------------
  readRegister(index) {
    if (index < 0 || index > 31) return 0;
    // Return 32-bit signed integer (JS stores numbers as 64-bit float but we keep 32-bit semantics)
    return this.registers[index] | 0;
  }

  writeRegister(index, value) {
    if (index === 0) return; // x0 is read-only zero
    if (index < 0 || index > 31) return;
    // ensure 32-bit signed wrap
    this.registers[index] = value | 0;
  }

  // ---------------- Memory helpers (little-endian) ----------------
  // Word (32-bit) load: returns 32-bit signed number
  loadWord(byteAddress) {
    const addr = (byteAddress >>> 0);
    if (addr + 3 >= this.memory.length) {
      console.warn(`loadWord: out-of-bounds access at byte addr ${addr}. Returning 0.`);
      return 0;
    }
    const b0 = this.memory[addr];
    const b1 = this.memory[addr + 1];
    const b2 = this.memory[addr + 2];
    const b3 = this.memory[addr + 3];
    // assemble little-endian
    const word = (b0 | (b1 << 8) | (b2 << 16) | (b3 << 24)) | 0;
    return word;
  }

  // Word store (32-bit)
  storeWord(byteAddress, value) {
    const addr = (byteAddress >>> 0);
    if (addr + 3 >= this.memory.length) {
      console.warn(`storeWord: out-of-bounds write at byte addr ${addr}. Ignoring.`);
      return;
    }
    const v = value | 0;
    this.memory[addr] = v & 0xFF;
    this.memory[addr + 1] = (v >>> 8) & 0xFF;
    this.memory[addr + 2] = (v >>> 16) & 0xFF;
    this.memory[addr + 3] = (v >>> 24) & 0xFF;
  }

  // Byte load unsigned (0..255)
  loadByteUnsigned(byteAddress) {
    const addr = (byteAddress >>> 0);
    if (addr >= this.memory.length) {
      console.warn(`loadByteUnsigned: out-of-bounds read at ${addr}. Returning 0.`);
      return 0;
    }
    return this.memory[addr] & 0xFF;
  }

  // Byte load signed (sign-extended to 32-bit)
  loadByteSigned(byteAddress) {
    const u = this.loadByteUnsigned(byteAddress);
    return (u & 0x80) ? (u | 0xFFFFFF00) : (u | 0);
  }

  // Byte store
  storeByte(byteAddress, value) {
    const addr = (byteAddress >>> 0);
    if (addr >= this.memory.length) {
      console.warn(`storeByte: out-of-bounds write at ${addr}. Ignoring.`);
      return;
    }
    this.memory[addr] = value & 0xFF;
  }

  // Halfword (16-bit) unsigned load (0..65535)
  loadHalfwordUnsigned(byteAddress) {
    const addr = (byteAddress >>> 0);
    if (addr + 1 >= this.memory.length) {
      console.warn(`loadHalfwordUnsigned: out-of-bounds read at ${addr}. Returning 0.`);
      return 0;
    }
    const lo = this.memory[addr];
    const hi = this.memory[addr + 1];
    return ((lo) | (hi << 8)) >>> 0;
  }

  // Halfword signed load (sign-extend to 32-bit)
  loadHalfwordSigned(byteAddress) {
    let val = this.loadHalfwordUnsigned(byteAddress) & 0xFFFF;
    return (val & 0x8000) ? (val | 0xFFFF0000) : (val | 0);
  }

  // Halfword store (16-bit)
  storeHalfword(byteAddress, value) {
    const addr = (byteAddress >>> 0);
    if (addr + 1 >= this.memory.length) {
      console.warn(`storeHalfword: out-of-bounds write at ${addr}. Ignoring.`);
      return;
    }
    const v = value & 0xFFFF;
    this.memory[addr] = v & 0xFF;
    this.memory[addr + 1] = (v >>> 8) & 0xFF;
  }

  // ---------------- Backwards-compatible wrappers ----------------
  // Many older parts of code may call readMemory/writeMemory expecting 32-bit word
  readMemory(byteAddress) {
    return this.loadWord(byteAddress);
  }

  writeMemory(byteAddress, value) {
    this.storeWord(byteAddress, value);
  }

  // Convenience small-width accessors
  readByte(byteAddress) {
    return this.loadByteSigned(byteAddress);
  }

  readByteUnsigned(byteAddress) {
    return this.loadByteUnsigned(byteAddress);
  }

  readHalfword(byteAddress) {
    return this.loadHalfwordSigned(byteAddress);
  }

  readHalfwordUnsigned(byteAddress) {
    return this.loadHalfwordUnsigned(byteAddress);
  }
  // ---------------- Utility for UI ----------------
  // Snapshot for UI: return plain JS arrays so React components can render them safely
  getState() {
    return {
      pc: this.pc,
      registers: [...this.registers],
      memory: [...this.memory], // returns number[] representing bytes (compatible with MemoryPanel)
    };
  }
}

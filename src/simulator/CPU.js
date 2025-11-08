// src/simulator/CPU.js

export default class CPU {
  constructor(memorySize = 1024) {
    // RV32I has 32 general purpose registers (x0 - x31)
    this.registers = new Array(32).fill(0);

    // x0 is always ZERO by architecture rule
    this.registers[0] = 0;

    // Memory (Uint32Array of words). memorySize = number of 32-bit words.
    this.memory = new Uint32Array(memorySize);

    // Program Counter (instruction index)
    this.pc = 0;

    // Loaded instruction list (array of instruction objects from Parser)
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
    this.program = instructionList || [];
    this.pc = 0;
  }

  // Get the current instruction pointed to by PC (pc is instruction index)
  getCurrentInstruction() {
    if (this.pc < 0 || this.pc >= this.program.length) return null;
    return this.program[this.pc];
  }

  // Move program counter to next instruction (instruction index +1)
  nextPC() {
    this.pc += 1;
  }

  // Register read with safety
  readRegister(index) {
    if (index < 0 || index >= 32) return 0;
    return this.registers[index] | 0;
  }

  // Register write but x0 must remain zero
  writeRegister(index, value) {
    if (index === 0) return; // x0 is always zero
    if (index < 0 || index >= 32) return;
    // store as 32-bit signed int
    this.registers[index] = value | 0;
  }

  // --- Memory helpers ---
  // We treat readMemory/writeMemory as taking a *byte address* (as in RV32I),
  // but the underlying storage is a Uint32Array (word-indexed).
  // So we convert byteAddress -> wordIndex = byteAddress >>> 2.
  // We also warn on unaligned accesses (not multiple of 4).

  readMemory(byteAddress) {
    const addr = Number(byteAddress) >>> 0;
    if ((addr & 0x3) !== 0) {
      // unaligned access — we'll still read the floor word, but warn
      console.warn(`Unaligned read at byte address ${addr}. Using floor(word) index.`);
    }
    const wordIndex = addr >>> 2; // divide by 4
    if (wordIndex < 0 || wordIndex >= this.memory.length) {
      console.warn(`Read out-of-bounds word index ${wordIndex} (byteAddr ${addr}). Returning 0.`);
      return 0;
    }
    return this.memory[wordIndex] | 0;
  }

  writeMemory(byteAddress, value) {
    const addr = Number(byteAddress) >>> 0;
    if ((addr & 0x3) !== 0) {
      console.warn(`Unaligned write at byte address ${addr}. Using floor(word) index.`);
    }
    const wordIndex = addr >>> 2;
    if (wordIndex < 0 || wordIndex >= this.memory.length) {
      console.warn(`Write out-of-bounds word index ${wordIndex} (byteAddr ${addr}). Ignoring write.`);
      return;
    }
    this.memory[wordIndex] = value | 0;
  }

  // Snapshot for UI panels (RegistersPanel + MemoryPanel)
  // Return a shallow copy so UI doesn't accidentally mutate internal arrays.
  getState() {
    return {
      pc: this.pc,
      registers: [...this.registers],
      memory: [...this.memory], // array of 32-bit words
    };
  }
}

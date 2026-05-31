export class Sequencer {
  constructor(options = {}) {
    this.field = options.field || 'sequence';
    this.expectedSequence = 0;
    this.buffer = new Map();
    this.maxBufferSize = options.maxBufferSize || 1000;
  }

  add(record) {
    const sequence = record[this.field];

    if (sequence === this.expectedSequence) {
      const ordered = [record];
      this.expectedSequence++;

      while (this.buffer.has(this.expectedSequence)) {
        ordered.push(this.buffer.get(this.expectedSequence));
        this.buffer.delete(this.expectedSequence);
        this.expectedSequence++;
      }

      return ordered;
    }

    if (sequence > this.expectedSequence) {
      if (this.buffer.size < this.maxBufferSize) {
        this.buffer.set(sequence, record);
      }
    }

    return [];
  }

  reset() {
    this.expectedSequence = 0;
    this.buffer.clear();
  }

  getExpected() {
    return this.expectedSequence;
  }

  getBufferSize() {
    return this.buffer.size;
  }
}

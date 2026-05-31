export class Collector {
  constructor(options = {}) {
    this.windowSize = options.windowSize || 100;
    this.buffer = [];
  }

  collect(record) {
    this.buffer.push(record);

    if (this.buffer.length >= this.windowSize) {
      const collected = [...this.buffer];
      this.buffer = [];
      return { ready: true, records: collected };
    }

    return { ready: false, records: [] };
  }

  flush() {
    const collected = [...this.buffer];
    this.buffer = [];
    return collected;
  }

  size() {
    return this.buffer.length;
  }

  clear() {
    this.buffer = [];
  }
}

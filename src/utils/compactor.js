export class Compactor {
  constructor(options = {}) {
    this.strategy = options.strategy || 'time';
    this.threshold = options.threshold || 1000;
    this.buffer = [];
    this.lastCompaction = Date.now();
  }

  add(record) {
    this.buffer.push(record);

    if (this.shouldCompact()) {
      return this.compact();
    }

    return null;
  }

  shouldCompact() {
    switch (this.strategy) {
      case 'size':
        return this.buffer.length >= this.threshold;
      case 'time':
        return Date.now() - this.lastCompaction >= this.threshold;
      case 'hybrid':
        return this.buffer.length >= this.threshold ||
               Date.now() - this.lastCompaction >= this.threshold;
      default:
        return false;
    }
  }

  compact() {
    const compacted = [...this.buffer];
    this.buffer = [];
    this.lastCompaction = Date.now();
    return compacted;
  }

  flush() {
    return this.compact();
  }

  size() {
    return this.buffer.length;
  }

  clear() {
    this.buffer = [];
    this.lastCompaction = Date.now();
  }
}

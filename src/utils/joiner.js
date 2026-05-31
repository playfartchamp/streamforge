export class Joiner {
  constructor(options = {}) {
    this.joinType = options.joinType || 'inner';
    this.leftKey = options.leftKey;
    this.rightKey = options.rightKey;
    this.windowSize = options.windowSize || 60000;
    this.leftBuffer = new Map();
    this.rightBuffer = new Map();
  }

  addLeft(record) {
    const key = record[this.leftKey];
    const timestamp = Date.now();

    if (!this.leftBuffer.has(key)) {
      this.leftBuffer.set(key, []);
    }

    this.leftBuffer.get(key).push({ record, timestamp });
    this.cleanup();

    return this.tryJoin(key, 'left');
  }

  addRight(record) {
    const key = record[this.rightKey];
    const timestamp = Date.now();

    if (!this.rightBuffer.has(key)) {
      this.rightBuffer.set(key, []);
    }

    this.rightBuffer.get(key).push({ record, timestamp });
    this.cleanup();

    return this.tryJoin(key, 'right');
  }

  tryJoin(key, side) {
    const leftRecords = this.leftBuffer.get(key) || [];
    const rightRecords = this.rightBuffer.get(key) || [];
    const results = [];

    if (this.joinType === 'inner') {
      for (const left of leftRecords) {
        for (const right of rightRecords) {
          results.push({
            ...left.record,
            ...right.record
          });
        }
      }
    }

    return results;
  }

  cleanup() {
    const now = Date.now();
    const cutoff = now - this.windowSize;

    for (const [key, records] of this.leftBuffer.entries()) {
      const filtered = records.filter(r => r.timestamp > cutoff);
      if (filtered.length === 0) {
        this.leftBuffer.delete(key);
      } else {
        this.leftBuffer.set(key, filtered);
      }
    }

    for (const [key, records] of this.rightBuffer.entries()) {
      const filtered = records.filter(r => r.timestamp > cutoff);
      if (filtered.length === 0) {
        this.rightBuffer.delete(key);
      } else {
        this.rightBuffer.set(key, filtered);
      }
    }
  }

  clear() {
    this.leftBuffer.clear();
    this.rightBuffer.clear();
  }
}

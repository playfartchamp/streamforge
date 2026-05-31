export class Deduplicator {
  constructor(options = {}) {
    this.windowSize = options.windowSize || 60000;
    this.keyExtractor = options.keyExtractor || (record => JSON.stringify(record));
    this.seen = new Map();
  }

  isDuplicate(record) {
    const key = this.keyExtractor(record);
    const now = Date.now();

    this.cleanup(now);

    if (this.seen.has(key)) {
      return true;
    }

    this.seen.set(key, now);
    return false;
  }

  cleanup(now) {
    const cutoff = now - this.windowSize;

    for (const [key, timestamp] of this.seen.entries()) {
      if (timestamp < cutoff) {
        this.seen.delete(key);
      }
    }
  }

  clear() {
    this.seen.clear();
  }

  size() {
    return this.seen.size;
  }
}

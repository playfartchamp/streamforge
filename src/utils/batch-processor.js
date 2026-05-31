export class BatchProcessor {
  constructor(options = {}) {
    this.batchSize = options.batchSize || 100;
    this.flushInterval = options.flushInterval || 5000;
    this.batch = [];
    this.timer = null;
  }

  add(item, handler) {
    this.batch.push(item);

    if (this.batch.length >= this.batchSize) {
      this.flush(handler);
    } else if (!this.timer) {
      this.timer = setTimeout(() => this.flush(handler), this.flushInterval);
    }
  }

  async flush(handler) {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    if (this.batch.length === 0) {
      return;
    }

    const items = [...this.batch];
    this.batch = [];

    await handler(items);
  }

  size() {
    return this.batch.length;
  }

  clear() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.batch = [];
  }
}

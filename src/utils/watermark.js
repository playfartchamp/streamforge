export class Watermark {
  constructor() {
    this.watermarks = new Map();
  }

  update(source, timestamp) {
    this.watermarks.set(source, timestamp);
  }

  getGlobal() {
    if (this.watermarks.size === 0) {
      return 0;
    }

    return Math.min(...this.watermarks.values());
  }

  get(source) {
    return this.watermarks.get(source) || 0;
  }

  remove(source) {
    return this.watermarks.delete(source);
  }

  clear() {
    this.watermarks.clear();
  }

  getSources() {
    return Array.from(this.watermarks.keys());
  }
}

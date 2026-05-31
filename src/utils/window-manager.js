export class WindowManager {
  constructor(options = {}) {
    this.windowType = options.windowType || 'tumbling';
    this.windowSize = options.windowSize || 60000;
    this.slideInterval = options.slideInterval || 30000;
    this.windows = new Map();
  }

  addToWindow(key, record) {
    const now = Date.now();
    const windowKey = this.getWindowKey(now);

    if (!this.windows.has(windowKey)) {
      this.windows.set(windowKey, []);
    }

    this.windows.get(windowKey).push(record);
    this.cleanup(now);
  }

  getWindowKey(timestamp) {
    switch (this.windowType) {
      case 'tumbling':
        return Math.floor(timestamp / this.windowSize) * this.windowSize;
      case 'sliding':
        return Math.floor(timestamp / this.slideInterval) * this.slideInterval;
      case 'session':
        return timestamp;
      default:
        return Math.floor(timestamp / this.windowSize) * this.windowSize;
    }
  }

  getWindow(timestamp) {
    const windowKey = this.getWindowKey(timestamp);
    return this.windows.get(windowKey) || [];
  }

  getAllWindows() {
    return Array.from(this.windows.entries()).map(([key, records]) => ({
      windowStart: key,
      windowEnd: key + this.windowSize,
      records
    }));
  }

  cleanup(now) {
    const cutoff = now - (this.windowSize * 2);

    for (const [key] of this.windows) {
      if (key < cutoff) {
        this.windows.delete(key);
      }
    }
  }

  clear() {
    this.windows.clear();
  }
}

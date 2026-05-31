export class Backpressure {
  constructor(options = {}) {
    this.maxBufferSize = options.maxBufferSize || 10000;
    this.highWaterMark = options.highWaterMark || 0.8;
    this.lowWaterMark = options.lowWaterMark || 0.2;
    this.buffer = [];
    this.paused = false;
  }

  push(item) {
    this.buffer.push(item);

    const fillRatio = this.buffer.length / this.maxBufferSize;

    if (fillRatio >= this.highWaterMark && !this.paused) {
      this.paused = true;
      return { accepted: true, shouldPause: true };
    }

    return { accepted: true, shouldPause: false };
  }

  pull() {
    const item = this.buffer.shift();

    const fillRatio = this.buffer.length / this.maxBufferSize;

    if (fillRatio <= this.lowWaterMark && this.paused) {
      this.paused = false;
      return { item, shouldResume: true };
    }

    return { item, shouldResume: false };
  }

  size() {
    return this.buffer.length;
  }

  isPaused() {
    return this.paused;
  }

  clear() {
    this.buffer = [];
    this.paused = false;
  }
}

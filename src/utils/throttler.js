export class Throttler {
  constructor(options = {}) {
    this.maxRate = options.maxRate || 1000;
    this.interval = options.interval || 1000;
    this.tokens = this.maxRate;
    this.lastRefill = Date.now();
  }

  async acquire(tokens = 1) {
    this.refill();

    while (this.tokens < tokens) {
      await new Promise(resolve => setTimeout(resolve, 10));
      this.refill();
    }

    this.tokens -= tokens;
  }

  refill() {
    const now = Date.now();
    const elapsed = now - this.lastRefill;

    if (elapsed >= this.interval) {
      this.tokens = this.maxRate;
      this.lastRefill = now;
    }
  }

  getAvailable() {
    this.refill();
    return this.tokens;
  }
}

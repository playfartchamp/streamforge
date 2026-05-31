export class Limiter {
  constructor(limit) {
    this.limit = limit;
    this.count = 0;
  }

  shouldPass(record) {
    if (this.count >= this.limit) {
      return false;
    }

    this.count++;
    return true;
  }

  reset() {
    this.count = 0;
  }

  getCount() {
    return this.count;
  }

  getRemaining() {
    return Math.max(0, this.limit - this.count);
  }
}

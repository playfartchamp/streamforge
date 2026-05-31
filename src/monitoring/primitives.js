export class Counter {
  constructor() {
    this.value = 0;
  }

  increment(amount = 1) {
    this.value += amount;
  }

  decrement(amount = 1) {
    this.value -= amount;
  }

  get() {
    return this.value;
  }

  reset() {
    this.value = 0;
  }
}

export class Gauge {
  constructor() {
    this.value = 0;
  }

  set(value) {
    this.value = value;
  }

  get() {
    return this.value;
  }

  increment(amount = 1) {
    this.value += amount;
  }

  decrement(amount = 1) {
    this.value -= amount;
  }
}

export class Timer {
  constructor() {
    this.durations = [];
  }

  record(duration) {
    this.durations.push(duration);
  }

  getStats() {
    if (this.durations.length === 0) {
      return { count: 0, avg: 0, min: 0, max: 0 };
    }

    const sorted = [...this.durations].sort((a, b) => a - b);

    return {
      count: this.durations.length,
      avg: this.durations.reduce((a, b) => a + b, 0) / this.durations.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)]
    };
  }

  reset() {
    this.durations = [];
  }
}

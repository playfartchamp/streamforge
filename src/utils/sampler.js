export class Sampler {
  constructor(options = {}) {
    this.strategy = options.strategy || 'random';
    this.rate = options.rate || 0.1;
    this.counter = 0;
  }

  shouldSample(record) {
    switch (this.strategy) {
      case 'random':
        return Math.random() < this.rate;
      case 'deterministic':
        this.counter++;
        return this.counter % Math.floor(1 / this.rate) === 0;
      case 'head':
        return this.counter++ < (this.rate * 1000);
      default:
        return Math.random() < this.rate;
    }
  }

  reset() {
    this.counter = 0;
  }
}

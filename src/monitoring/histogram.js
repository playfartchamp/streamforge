export class Histogram {
  constructor(buckets = [10, 50, 100, 500, 1000, 5000]) {
    this.buckets = buckets.sort((a, b) => a - b);
    this.counts = new Array(buckets.length + 1).fill(0);
    this.sum = 0;
    this.count = 0;
  }

  observe(value) {
    this.sum += value;
    this.count++;

    let bucketIndex = this.buckets.length;

    for (let i = 0; i < this.buckets.length; i++) {
      if (value <= this.buckets[i]) {
        bucketIndex = i;
        break;
      }
    }

    this.counts[bucketIndex]++;
  }

  getPercentile(p) {
    const targetCount = Math.ceil(this.count * p);
    let cumulative = 0;

    for (let i = 0; i < this.counts.length; i++) {
      cumulative += this.counts[i];

      if (cumulative >= targetCount) {
        return i < this.buckets.length ? this.buckets[i] : Infinity;
      }
    }

    return 0;
  }

  getAverage() {
    return this.count > 0 ? this.sum / this.count : 0;
  }

  getStats() {
    return {
      count: this.count,
      sum: this.sum,
      avg: this.getAverage(),
      p50: this.getPercentile(0.5),
      p95: this.getPercentile(0.95),
      p99: this.getPercentile(0.99)
    };
  }

  reset() {
    this.counts.fill(0);
    this.sum = 0;
    this.count = 0;
  }
}

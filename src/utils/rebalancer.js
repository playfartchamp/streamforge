export class Rebalancer {
  constructor(options = {}) {
    this.strategy = options.strategy || 'least-loaded';
    this.partitions = options.partitions || 4;
    this.loads = new Array(this.partitions).fill(0);
  }

  assign(record) {
    switch (this.strategy) {
      case 'least-loaded':
        return this.leastLoaded();
      case 'round-robin':
        return this.roundRobin();
      case 'weighted':
        return this.weighted();
      default:
        return 0;
    }
  }

  leastLoaded() {
    let minLoad = Infinity;
    let minIndex = 0;

    for (let i = 0; i < this.partitions; i++) {
      if (this.loads[i] < minLoad) {
        minLoad = this.loads[i];
        minIndex = i;
      }
    }

    this.loads[minIndex]++;
    return minIndex;
  }

  roundRobin() {
    const index = this.loads.indexOf(Math.min(...this.loads));
    this.loads[index]++;
    return index;
  }

  weighted() {
    const total = this.loads.reduce((a, b) => a + b, 0);
    const weights = this.loads.map(load => 1 - (load / (total + 1)));
    const random = Math.random() * weights.reduce((a, b) => a + b, 0);

    let cumulative = 0;
    for (let i = 0; i < weights.length; i++) {
      cumulative += weights[i];
      if (random <= cumulative) {
        this.loads[i]++;
        return i;
      }
    }

    return 0;
  }

  release(partition) {
    if (this.loads[partition] > 0) {
      this.loads[partition]--;
    }
  }

  getLoads() {
    return [...this.loads];
  }

  reset() {
    this.loads.fill(0);
  }
}

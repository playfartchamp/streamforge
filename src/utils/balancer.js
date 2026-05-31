export class Balancer {
  constructor(options = {}) {
    this.strategy = options.strategy || 'round-robin';
    this.targets = options.targets || [];
    this.currentIndex = 0;
    this.weights = options.weights || this.targets.map(() => 1);
  }

  select() {
    switch (this.strategy) {
      case 'round-robin':
        return this.roundRobin();
      case 'weighted':
        return this.weighted();
      case 'random':
        return this.random();
      case 'least-connections':
        return this.leastConnections();
      default:
        return this.roundRobin();
    }
  }

  roundRobin() {
    const target = this.targets[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.targets.length;
    return target;
  }

  weighted() {
    const totalWeight = this.weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;

    for (let i = 0; i < this.targets.length; i++) {
      random -= this.weights[i];
      if (random <= 0) {
        return this.targets[i];
      }
    }

    return this.targets[0];
  }

  random() {
    const index = Math.floor(Math.random() * this.targets.length);
    return this.targets[index];
  }

  leastConnections() {
    let minConnections = Infinity;
    let selectedTarget = this.targets[0];

    for (const target of this.targets) {
      if (target.connections < minConnections) {
        minConnections = target.connections;
        selectedTarget = target;
      }
    }

    return selectedTarget;
  }

  addTarget(target, weight = 1) {
    this.targets.push(target);
    this.weights.push(weight);
  }

  removeTarget(target) {
    const index = this.targets.indexOf(target);
    if (index > -1) {
      this.targets.splice(index, 1);
      this.weights.splice(index, 1);
    }
  }

  getTargets() {
    return this.targets;
  }
}

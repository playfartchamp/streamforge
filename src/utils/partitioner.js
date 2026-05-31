export class Partitioner {
  constructor(strategy = 'round-robin') {
    this.strategy = strategy;
    this.currentIndex = 0;
  }

  partition(record, partitionCount) {
    switch (this.strategy) {
      case 'round-robin':
        return this.roundRobin(partitionCount);
      case 'hash':
        return this.hash(record, partitionCount);
      case 'random':
        return this.random(partitionCount);
      default:
        return 0;
    }
  }

  roundRobin(partitionCount) {
    const partition = this.currentIndex % partitionCount;
    this.currentIndex++;
    return partition;
  }

  hash(record, partitionCount) {
    const key = record.key || JSON.stringify(record);
    let hash = 0;

    for (let i = 0; i < key.length; i++) {
      hash = ((hash << 5) - hash) + key.charCodeAt(i);
      hash = hash & hash;
    }

    return Math.abs(hash) % partitionCount;
  }

  random(partitionCount) {
    return Math.floor(Math.random() * partitionCount);
  }
}

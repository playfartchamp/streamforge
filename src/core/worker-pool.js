import { Worker } from 'worker_threads';
import { Logger } from '../utils/logger.js';

export class WorkerPool {
  constructor(size) {
    this.size = size;
    this.workers = [];
    this.available = [];
    this.logger = new Logger('worker-pool');
  }

  async initialize() {
    this.logger.info(`Initializing worker pool with ${this.size} workers`);

    for (let i = 0; i < this.size; i++) {
      const worker = new PoolWorker(i);
      this.workers.push(worker);
      this.available.push(worker);
    }
  }

  async acquire() {
    while (this.available.length === 0) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    const worker = this.available.shift();
    this.logger.debug(`Acquired worker ${worker.id}`);
    return worker;
  }

  release(worker) {
    this.available.push(worker);
    this.logger.debug(`Released worker ${worker.id}`);
  }

  async shutdown() {
    this.logger.info('Shutting down worker pool');

    for (const worker of this.workers) {
      await worker.terminate();
    }

    this.workers = [];
    this.available = [];
  }

  getStatus() {
    return {
      total: this.size,
      available: this.available.length,
      busy: this.size - this.available.length
    };
  }
}

class PoolWorker {
  constructor(id) {
    this.id = id;
    this.busy = false;
  }

  async run(fn) {
    this.busy = true;
    try {
      await fn();
    } finally {
      this.busy = false;
    }
  }

  async terminate() {
    // Cleanup if needed
  }
}

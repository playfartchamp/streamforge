import { EventEmitter } from 'events';

export class BaseSource extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.running = false;
  }

  async initialize() {
    throw new Error('initialize() must be implemented by subclass');
  }

  async start(handler) {
    throw new Error('start() must be implemented by subclass');
  }

  async stop() {
    throw new Error('stop() must be implemented by subclass');
  }

  isRunning() {
    return this.running;
  }
}

import { EventEmitter } from 'events';

export class BaseSink extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
  }

  async initialize() {
    throw new Error('initialize() must be implemented by subclass');
  }

  async write(record) {
    throw new Error('write() must be implemented by subclass');
  }

  async writeBatch(records) {
    for (const record of records) {
      await this.write(record);
    }
  }

  async flush() {
    // Optional: implement if buffering is used
  }

  async close() {
    throw new Error('close() must be implemented by subclass');
  }
}

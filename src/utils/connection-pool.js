export class ConnectionPool {
  constructor(factory, options = {}) {
    this.factory = factory;
    this.minSize = options.minSize || 2;
    this.maxSize = options.maxSize || 10;
    this.idleTimeout = options.idleTimeout || 30000;
    this.available = [];
    this.inUse = new Set();
  }

  async initialize() {
    for (let i = 0; i < this.minSize; i++) {
      const connection = await this.factory.create();
      this.available.push({
        connection,
        lastUsed: Date.now()
      });
    }
  }

  async acquire() {
    this.cleanup();

    if (this.available.length > 0) {
      const wrapper = this.available.pop();
      this.inUse.add(wrapper.connection);
      return wrapper.connection;
    }

    if (this.inUse.size < this.maxSize) {
      const connection = await this.factory.create();
      this.inUse.add(connection);
      return connection;
    }

    await new Promise(resolve => setTimeout(resolve, 100));
    return this.acquire();
  }

  release(connection) {
    this.inUse.delete(connection);
    this.available.push({
      connection,
      lastUsed: Date.now()
    });
  }

  cleanup() {
    const now = Date.now();
    this.available = this.available.filter(wrapper => {
      if (now - wrapper.lastUsed > this.idleTimeout) {
        this.factory.destroy(wrapper.connection);
        return false;
      }
      return true;
    });
  }

  async drain() {
    for (const wrapper of this.available) {
      await this.factory.destroy(wrapper.connection);
    }

    this.available = [];
  }

  getStats() {
    return {
      available: this.available.length,
      inUse: this.inUse.size,
      total: this.available.length + this.inUse.size
    };
  }
}

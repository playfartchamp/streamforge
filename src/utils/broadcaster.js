export class Broadcaster {
  constructor() {
    this.subscribers = new Map();
  }

  subscribe(id, handler) {
    this.subscribers.set(id, handler);
  }

  unsubscribe(id) {
    return this.subscribers.delete(id);
  }

  async broadcast(record) {
    const results = [];

    for (const [id, handler] of this.subscribers.entries()) {
      try {
        const result = await handler(record);
        results.push({ id, success: true, result });
      } catch (error) {
        results.push({ id, success: false, error: error.message });
      }
    }

    return results;
  }

  count() {
    return this.subscribers.size;
  }

  clear() {
    this.subscribers.clear();
  }
}

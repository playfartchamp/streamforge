export class Router {
  constructor() {
    this.routes = new Map();
  }

  addRoute(pattern, handler) {
    this.routes.set(pattern, handler);
  }

  async route(record) {
    for (const [pattern, handler] of this.routes.entries()) {
      if (this.matches(record, pattern)) {
        return await handler(record);
      }
    }

    return null;
  }

  matches(record, pattern) {
    if (typeof pattern === 'function') {
      return pattern(record);
    }

    if (typeof pattern === 'object') {
      for (const [key, value] of Object.entries(pattern)) {
        if (record[key] !== value) {
          return false;
        }
      }
      return true;
    }

    return false;
  }

  removeRoute(pattern) {
    return this.routes.delete(pattern);
  }

  clear() {
    this.routes.clear();
  }
}

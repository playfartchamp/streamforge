export class Splitter {
  constructor(options = {}) {
    this.strategy = options.strategy || 'field';
    this.field = options.field;
    this.routes = options.routes || {};
  }

  split(record) {
    switch (this.strategy) {
      case 'field':
        return this.splitByField(record);
      case 'condition':
        return this.splitByCondition(record);
      case 'broadcast':
        return Object.keys(this.routes);
      default:
        return ['default'];
    }
  }

  splitByField(record) {
    const value = record[this.field];
    const route = this.routes[value];
    return route ? [route] : ['default'];
  }

  splitByCondition(record) {
    const matchedRoutes = [];

    for (const [route, condition] of Object.entries(this.routes)) {
      if (condition(record)) {
        matchedRoutes.push(route);
      }
    }

    return matchedRoutes.length > 0 ? matchedRoutes : ['default'];
  }
}

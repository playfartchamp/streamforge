export class Aggregator {
  constructor() {
    this.aggregations = new Map();
  }

  register(name, aggregateFn) {
    this.aggregations.set(name, {
      fn: aggregateFn,
      state: {}
    });
  }

  update(name, record) {
    const aggregation = this.aggregations.get(name);

    if (!aggregation) {
      throw new Error(`Aggregation ${name} not found`);
    }

    aggregation.state = aggregation.fn(aggregation.state, record);
  }

  get(name) {
    const aggregation = this.aggregations.get(name);
    return aggregation ? aggregation.state : null;
  }

  reset(name) {
    const aggregation = this.aggregations.get(name);

    if (aggregation) {
      aggregation.state = {};
    }
  }

  resetAll() {
    for (const aggregation of this.aggregations.values()) {
      aggregation.state = {};
    }
  }

  list() {
    return Array.from(this.aggregations.keys());
  }
}

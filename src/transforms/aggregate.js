export class AggregateTransform {
  constructor(config) {
    this.config = config;
    this.window = [];
    this.windowSize = config.windowSize || 100;
    this.aggregator = this.compileAggregator(config.function);
  }

  compileAggregator(fn) {
    const functions = {
      sum: (records, field) => records.reduce((acc, r) => acc + (r[field] || 0), 0),
      avg: (records, field) => {
        const sum = records.reduce((acc, r) => acc + (r[field] || 0), 0);
        return sum / records.length;
      },
      count: (records) => records.length,
      min: (records, field) => Math.min(...records.map(r => r[field] || 0)),
      max: (records, field) => Math.max(...records.map(r => r[field] || 0))
    };

    return functions[fn] || functions.count;
  }

  async apply(record) {
    this.window.push(record);

    if (this.window.length >= this.windowSize) {
      const result = {
        aggregation: this.config.function,
        value: this.aggregator(this.window, this.config.field),
        windowSize: this.window.length,
        timestamp: Date.now()
      };

      this.window = [];
      return result;
    }

    return null;
  }
}

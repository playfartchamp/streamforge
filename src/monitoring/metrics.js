export class MetricsCollector {
  constructor(config) {
    this.config = config;
    this.metrics = new Map();
    this.enabled = config.enabled !== false;
  }

  increment(metric, tags = {}) {
    if (!this.enabled) return;

    const key = this.buildKey(metric, tags);
    const current = this.metrics.get(key) || 0;
    this.metrics.set(key, current + 1);
  }

  gauge(metric, value, tags = {}) {
    if (!this.enabled) return;

    const key = this.buildKey(metric, tags);
    this.metrics.set(key, value);
  }

  timing(metric, duration, tags = {}) {
    if (!this.enabled) return;

    const key = this.buildKey(metric, tags);
    const timings = this.metrics.get(key) || [];
    timings.push(duration);
    this.metrics.set(key, timings);
  }

  buildKey(metric, tags) {
    const tagString = Object.entries(tags)
      .map(([k, v]) => `${k}:${v}`)
      .join(',');
    return tagString ? `${metric}{${tagString}}` : metric;
  }

  getMetrics() {
    return Object.fromEntries(this.metrics);
  }

  reset() {
    this.metrics.clear();
  }
}

export class AlertManager {
  constructor() {
    this.rules = new Map();
    this.alerts = [];
  }

  addRule(name, condition, handler) {
    this.rules.set(name, {
      condition,
      handler,
      triggered: false
    });
  }

  async evaluate(metrics) {
    for (const [name, rule] of this.rules) {
      const shouldTrigger = rule.condition(metrics);

      if (shouldTrigger && !rule.triggered) {
        rule.triggered = true;

        const alert = {
          rule: name,
          timestamp: Date.now(),
          metrics
        };

        this.alerts.push(alert);
        await rule.handler(alert);

      } else if (!shouldTrigger && rule.triggered) {
        rule.triggered = false;
      }
    }
  }

  getAlerts() {
    return this.alerts;
  }

  clearAlerts() {
    this.alerts = [];
  }

  removeRule(name) {
    return this.rules.delete(name);
  }
}

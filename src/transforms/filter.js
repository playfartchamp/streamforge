export class FilterTransform {
  constructor(config) {
    this.config = config;
    this.predicate = this.compilePredicate(config.condition);
  }

  compilePredicate(condition) {
    return new Function('record', `return ${condition}`);
  }

  async apply(record) {
    try {
      const passes = this.predicate(record);
      return passes ? record : null;
    } catch (error) {
      throw new Error(`Filter transform failed: ${error.message}`);
    }
  }
}

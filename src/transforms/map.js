export class MapTransform {
  constructor(config) {
    this.config = config;
    this.mapper = this.compileMapper(config.expression);
  }

  compileMapper(expression) {
    return new Function('record', `return ${expression}`);
  }

  async apply(record) {
    try {
      return this.mapper(record);
    } catch (error) {
      throw new Error(`Map transform failed: ${error.message}`);
    }
  }
}

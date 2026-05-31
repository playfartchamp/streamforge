export class Expander {
  constructor(options = {}) {
    this.field = options.field;
  }

  expand(record) {
    if (!this.field) {
      return [record];
    }

    const value = record[this.field];

    if (!Array.isArray(value)) {
      return [record];
    }

    return value.map(item => ({
      ...record,
      [this.field]: item
    }));
  }
}

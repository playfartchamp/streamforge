export class Defaulter {
  constructor(defaults = {}) {
    this.defaults = defaults;
  }

  apply(record) {
    return {
      ...this.defaults,
      ...record
    };
  }

  setDefaults(defaults) {
    this.defaults = defaults;
  }

  setDefault(field, value) {
    this.defaults[field] = value;
  }

  removeDefault(field) {
    delete this.defaults[field];
  }

  getDefaults() {
    return this.defaults;
  }
}

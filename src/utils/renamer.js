export class Renamer {
  constructor(mappings = {}) {
    this.mappings = mappings;
  }

  rename(record) {
    const renamed = {};

    for (const [oldKey, value] of Object.entries(record)) {
      const newKey = this.mappings[oldKey] || oldKey;
      renamed[newKey] = value;
    }

    return renamed;
  }

  addMapping(oldKey, newKey) {
    this.mappings[oldKey] = newKey;
  }

  removeMapping(oldKey) {
    delete this.mappings[oldKey];
  }

  clear() {
    this.mappings = {};
  }

  getMappings() {
    return this.mappings;
  }
}

export class Indexer {
  constructor(options = {}) {
    this.keyExtractor = options.keyExtractor || (record => record.id);
    this.index = new Map();
  }

  add(record) {
    const key = this.keyExtractor(record);
    this.index.set(key, record);
  }

  get(key) {
    return this.index.get(key);
  }

  has(key) {
    return this.index.has(key);
  }

  remove(key) {
    return this.index.delete(key);
  }

  update(key, updates) {
    const record = this.index.get(key);

    if (record) {
      this.index.set(key, { ...record, ...updates });
      return true;
    }

    return false;
  }

  search(predicate) {
    const results = [];

    for (const record of this.index.values()) {
      if (predicate(record)) {
        results.push(record);
      }
    }

    return results;
  }

  clear() {
    this.index.clear();
  }

  size() {
    return this.index.size;
  }

  keys() {
    return Array.from(this.index.keys());
  }

  values() {
    return Array.from(this.index.values());
  }
}

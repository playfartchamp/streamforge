export class Grouper {
  constructor(options = {}) {
    this.keyExtractor = options.keyExtractor || (record => record.key);
    this.groups = new Map();
  }

  add(record) {
    const key = this.keyExtractor(record);

    if (!this.groups.has(key)) {
      this.groups.set(key, []);
    }

    this.groups.get(key).push(record);
  }

  getGroup(key) {
    return this.groups.get(key) || [];
  }

  getAllGroups() {
    return Array.from(this.groups.entries()).map(([key, records]) => ({
      key,
      records,
      count: records.length
    }));
  }

  removeGroup(key) {
    return this.groups.delete(key);
  }

  clear() {
    this.groups.clear();
  }

  size() {
    return this.groups.size;
  }

  totalRecords() {
    let total = 0;
    for (const records of this.groups.values()) {
      total += records.length;
    }
    return total;
  }
}

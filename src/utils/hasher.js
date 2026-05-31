export class Hasher {
  constructor(options = {}) {
    this.algorithm = options.algorithm || 'simple';
    this.field = options.field || 'hash';
  }

  hash(record) {
    const data = JSON.stringify(record);
    let hash = 0;

    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }

    record[this.field] = Math.abs(hash).toString(16);
    return record;
  }
}

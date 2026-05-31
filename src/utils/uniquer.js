export class Uniquer {
  constructor(options = {}) {
    this.keyExtractor = options.keyExtractor || (record => JSON.stringify(record));
  }

  unique(records) {
    const seen = new Set();
    const unique = [];

    for (const record of records) {
      const key = this.keyExtractor(record);

      if (!seen.has(key)) {
        seen.add(key);
        unique.push(record);
      }
    }

    return unique;
  }
}

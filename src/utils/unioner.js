export class Unioner {
  constructor(options = {}) {
    this.keyExtractor = options.keyExtractor || (record => JSON.stringify(record));
  }

  union(arrays) {
    const seen = new Set();
    const result = [];

    for (const array of arrays) {
      for (const record of array) {
        const key = this.keyExtractor(record);

        if (!seen.has(key)) {
          seen.add(key);
          result.push(record);
        }
      }
    }

    return result;
  }
}

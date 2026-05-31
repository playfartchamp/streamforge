export class Excluder {
  constructor(options = {}) {
    this.keyExtractor = options.keyExtractor || (record => record.id);
  }

  exclude(records, excludeRecords) {
    const excludeKeys = new Set(excludeRecords.map(this.keyExtractor));

    return records.filter(record =>
      !excludeKeys.has(this.keyExtractor(record))
    );
  }
}

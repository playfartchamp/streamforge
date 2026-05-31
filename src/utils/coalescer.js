export class Coalescer {
  constructor(fields = []) {
    this.fields = fields;
  }

  coalesce(record) {
    for (const field of this.fields) {
      if (field in record && record[field] !== null && record[field] !== undefined) {
        return record[field];
      }
    }

    return null;
  }

  coalesceAll(record) {
    const result = {};

    for (const [key, value] of Object.entries(record)) {
      if (value !== null && value !== undefined) {
        result[key] = value;
      }
    }

    return result;
  }
}

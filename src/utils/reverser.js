export class Reverser {
  reverse(records) {
    return records.reverse();
  }

  reverseField(record, field) {
    if (field in record) {
      if (typeof record[field] === 'string') {
        record[field] = record[field].split('').reverse().join('');
      } else if (Array.isArray(record[field])) {
        record[field] = record[field].reverse();
      }
    }

    return record;
  }
}

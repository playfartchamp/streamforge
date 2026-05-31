export class Sorter {
  constructor(options = {}) {
    this.field = options.field;
    this.order = options.order || 'asc';
    this.buffer = [];
    this.bufferSize = options.bufferSize || 1000;
  }

  add(record) {
    this.buffer.push(record);

    if (this.buffer.length >= this.bufferSize) {
      return this.flush();
    }

    return [];
  }

  flush() {
    const sorted = this.sort(this.buffer);
    this.buffer = [];
    return sorted;
  }

  sort(records) {
    return records.sort((a, b) => {
      const aVal = this.field ? a[this.field] : a;
      const bVal = this.field ? b[this.field] : b;

      if (this.order === 'asc') {
        return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      } else {
        return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
      }
    });
  }

  clear() {
    this.buffer = [];
  }

  size() {
    return this.buffer.length;
  }
}

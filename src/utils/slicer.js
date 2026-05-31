export class Slicer {
  constructor(options = {}) {
    this.start = options.start || 0;
    this.end = options.end;
  }

  slice(records) {
    return records.slice(this.start, this.end);
  }

  setRange(start, end) {
    this.start = start;
    this.end = end;
  }
}

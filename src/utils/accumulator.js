export class Accumulator {
  constructor(options = {}) {
    this.initialValue = options.initialValue || 0;
    this.accumulator = options.accumulator || ((acc, record) => acc + 1);
    this.value = this.initialValue;
  }

  accumulate(record) {
    this.value = this.accumulator(this.value, record);
    return this.value;
  }

  get() {
    return this.value;
  }

  reset() {
    this.value = this.initialValue;
  }

  set(value) {
    this.value = value;
  }
}

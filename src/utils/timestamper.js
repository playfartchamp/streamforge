export class Timestamper {
  constructor(options = {}) {
    this.field = options.field || 'timestamp';
    this.format = options.format || 'iso';
  }

  stamp(record) {
    const timestamp = Date.now();

    switch (this.format) {
      case 'iso':
        record[this.field] = new Date(timestamp).toISOString();
        break;
      case 'unix':
        record[this.field] = timestamp;
        break;
      case 'unix-seconds':
        record[this.field] = Math.floor(timestamp / 1000);
        break;
      default:
        record[this.field] = timestamp;
    }

    return record;
  }
}

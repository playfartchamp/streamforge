export class Padder {
  constructor(options = {}) {
    this.fields = options.fields || {};
  }

  pad(record) {
    const padded = { ...record };

    for (const [field, config] of Object.entries(this.fields)) {
      if (field in padded && typeof padded[field] === 'string') {
        const value = padded[field];
        const length = config.length || 10;
        const char = config.char || ' ';
        const direction = config.direction || 'left';

        if (direction === 'left') {
          padded[field] = value.padStart(length, char);
        } else {
          padded[field] = value.padEnd(length, char);
        }
      }
    }

    return padded;
  }

  addField(field, config) {
    this.fields[field] = config;
  }

  removeField(field) {
    delete this.fields[field];
  }
}

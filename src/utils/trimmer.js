export class Trimmer {
  constructor(options = {}) {
    this.fields = options.fields || [];
    this.trimAll = options.trimAll || false;
  }

  trim(record) {
    const trimmed = {};

    for (const [key, value] of Object.entries(record)) {
      if (typeof value === 'string') {
        if (this.trimAll || this.fields.includes(key)) {
          trimmed[key] = value.trim();
        } else {
          trimmed[key] = value;
        }
      } else {
        trimmed[key] = value;
      }
    }

    return trimmed;
  }

  addField(field) {
    if (!this.fields.includes(field)) {
      this.fields.push(field);
    }
  }

  removeField(field) {
    const index = this.fields.indexOf(field);
    if (index > -1) {
      this.fields.splice(index, 1);
    }
  }
}

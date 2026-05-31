export class Masker {
  constructor(options = {}) {
    this.fields = options.fields || [];
    this.maskChar = options.maskChar || '*';
    this.visibleChars = options.visibleChars || 4;
  }

  mask(record) {
    const masked = { ...record };

    for (const field of this.fields) {
      if (field in masked) {
        const value = String(masked[field]);

        if (value.length <= this.visibleChars) {
          masked[field] = this.maskChar.repeat(value.length);
        } else {
          const visible = value.slice(-this.visibleChars);
          const maskLength = value.length - this.visibleChars;
          masked[field] = this.maskChar.repeat(maskLength) + visible;
        }
      }
    }

    return masked;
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

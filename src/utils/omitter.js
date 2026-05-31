export class Omitter {
  constructor(fields = []) {
    this.fields = fields;
  }

  omit(record) {
    const omitted = { ...record };

    for (const field of this.fields) {
      delete omitted[field];
    }

    return omitted;
  }

  setFields(fields) {
    this.fields = fields;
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

  getFields() {
    return this.fields;
  }
}

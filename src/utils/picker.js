export class Picker {
  constructor(fields = []) {
    this.fields = fields;
  }

  pick(record) {
    const picked = {};

    for (const field of this.fields) {
      if (field in record) {
        picked[field] = record[field];
      }
    }

    return picked;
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

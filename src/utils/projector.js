export class Projector {
  constructor(fields) {
    this.fields = fields;
  }

  project(record) {
    if (this.fields === '*') {
      return record;
    }

    const projected = {};

    for (const field of this.fields) {
      if (field.includes('.')) {
        const parts = field.split('.');
        let value = record;

        for (const part of parts) {
          value = value?.[part];
        }

        projected[field] = value;
      } else {
        projected[field] = record[field];
      }
    }

    return projected;
  }

  setFields(fields) {
    this.fields = fields;
  }

  getFields() {
    return this.fields;
  }
}

export class Caster {
  constructor(schema = {}) {
    this.schema = schema;
  }

  cast(record) {
    const casted = {};

    for (const [field, type] of Object.entries(this.schema)) {
      if (!(field in record)) {
        continue;
      }

      const value = record[field];

      switch (type) {
        case 'string':
          casted[field] = String(value);
          break;
        case 'number':
          casted[field] = Number(value);
          break;
        case 'boolean':
          casted[field] = Boolean(value);
          break;
        case 'date':
          casted[field] = new Date(value);
          break;
        case 'json':
          casted[field] = typeof value === 'string' ? JSON.parse(value) : value;
          break;
        default:
          casted[field] = value;
      }
    }

    for (const [field, value] of Object.entries(record)) {
      if (!(field in casted)) {
        casted[field] = value;
      }
    }

    return casted;
  }

  setSchema(schema) {
    this.schema = schema;
  }

  setType(field, type) {
    this.schema[field] = type;
  }

  removeType(field) {
    delete this.schema[field];
  }
}

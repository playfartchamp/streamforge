export class Normalizer {
  constructor(options = {}) {
    this.schema = options.schema || {};
  }

  normalize(record) {
    const normalized = {};

    for (const [field, type] of Object.entries(this.schema)) {
      const value = record[field];

      switch (type) {
        case 'string':
          normalized[field] = String(value || '');
          break;
        case 'number':
          normalized[field] = Number(value) || 0;
          break;
        case 'boolean':
          normalized[field] = Boolean(value);
          break;
        case 'date':
          normalized[field] = value ? new Date(value) : null;
          break;
        case 'array':
          normalized[field] = Array.isArray(value) ? value : [];
          break;
        case 'object':
          normalized[field] = typeof value === 'object' ? value : {};
          break;
        default:
          normalized[field] = value;
      }
    }

    return normalized;
  }

  setSchema(schema) {
    this.schema = schema;
  }

  getSchema() {
    return this.schema;
  }
}

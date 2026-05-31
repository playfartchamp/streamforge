export class SchemaRegistry {
  constructor() {
    this.schemas = new Map();
  }

  register(name, schema) {
    this.schemas.set(name, {
      schema,
      version: 1,
      createdAt: Date.now()
    });
  }

  get(name) {
    const entry = this.schemas.get(name);
    return entry ? entry.schema : null;
  }

  validate(name, data) {
    const schema = this.get(name);

    if (!schema) {
      throw new Error(`Schema not found: ${name}`);
    }

    const errors = [];

    for (const [field, type] of Object.entries(schema)) {
      if (!(field in data)) {
        errors.push(`Missing required field: ${field}`);
        continue;
      }

      const actualType = typeof data[field];
      if (actualType !== type) {
        errors.push(`Field ${field} expected ${type}, got ${actualType}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  list() {
    return Array.from(this.schemas.keys());
  }

  delete(name) {
    return this.schemas.delete(name);
  }
}

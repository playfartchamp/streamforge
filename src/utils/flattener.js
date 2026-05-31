export class Flattener {
  constructor(options = {}) {
    this.separator = options.separator || '.';
  }

  flatten(obj, prefix = '') {
    const result = {};

    for (const [key, value] of Object.entries(obj)) {
      const newKey = prefix ? `${prefix}${this.separator}${key}` : key;

      if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        Object.assign(result, this.flatten(value, newKey));
      } else {
        result[newKey] = value;
      }
    }

    return result;
  }

  unflatten(obj) {
    const result = {};

    for (const [key, value] of Object.entries(obj)) {
      const parts = key.split(this.separator);
      let current = result;

      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];

        if (!(part in current)) {
          current[part] = {};
        }

        current = current[part];
      }

      current[parts[parts.length - 1]] = value;
    }

    return result;
  }
}

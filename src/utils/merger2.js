export class Merger2 {
  static merge(target, source, options = {}) {
    const deep = options.deep !== false;
    const overwrite = options.overwrite !== false;

    if (!deep) {
      return overwrite ? { ...target, ...source } : { ...source, ...target };
    }

    const result = { ...target };

    for (const [key, value] of Object.entries(source)) {
      if (key in result) {
        if (typeof value === 'object' && typeof result[key] === 'object' && !Array.isArray(value)) {
          result[key] = this.merge(result[key], value, options);
        } else if (overwrite) {
          result[key] = value;
        }
      } else {
        result[key] = value;
      }
    }

    return result;
  }
}

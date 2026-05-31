export class Stringifier {
  static stringify(value, options = {}) {
    const indent = options.indent || 0;
    const pretty = options.pretty || false;

    if (pretty) {
      return JSON.stringify(value, null, indent || 2);
    }

    return JSON.stringify(value);
  }

  static parse(str, options = {}) {
    const reviver = options.reviver;

    try {
      return JSON.parse(str, reviver);
    } catch (error) {
      if (options.fallback !== undefined) {
        return options.fallback;
      }
      throw error;
    }
  }
}

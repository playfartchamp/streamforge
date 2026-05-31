export class Cloner {
  static deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }

    if (obj instanceof Date) {
      return new Date(obj.getTime());
    }

    if (obj instanceof Array) {
      return obj.map(item => this.deepClone(item));
    }

    if (obj instanceof Object) {
      const cloned = {};
      for (const [key, value] of Object.entries(obj)) {
        cloned[key] = this.deepClone(value);
      }
      return cloned;
    }

    return obj;
  }

  static shallowClone(obj) {
    if (Array.isArray(obj)) {
      return [...obj];
    }

    if (obj instanceof Object) {
      return { ...obj };
    }

    return obj;
  }
}

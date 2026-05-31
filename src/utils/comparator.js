export class Comparator {
  static equals(a, b) {
    if (a === b) {
      return true;
    }

    if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
      return false;
    }

    const keysA = Object.keys(a);
    const keysB = Object.keys(b);

    if (keysA.length !== keysB.length) {
      return false;
    }

    for (const key of keysA) {
      if (!keysB.includes(key) || !this.equals(a[key], b[key])) {
        return false;
      }
    }

    return true;
  }

  static diff(a, b) {
    const changes = {};

    const allKeys = new Set([...Object.keys(a), ...Object.keys(b)]);

    for (const key of allKeys) {
      if (!(key in a)) {
        changes[key] = { type: 'added', value: b[key] };
      } else if (!(key in b)) {
        changes[key] = { type: 'removed', value: a[key] };
      } else if (!this.equals(a[key], b[key])) {
        changes[key] = { type: 'changed', from: a[key], to: b[key] };
      }
    }

    return changes;
  }
}

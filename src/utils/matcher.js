export class Matcher {
  constructor(patterns) {
    this.patterns = patterns || [];
  }

  matches(record) {
    for (const pattern of this.patterns) {
      if (this.matchPattern(record, pattern)) {
        return true;
      }
    }

    return false;
  }

  matchPattern(record, pattern) {
    if (typeof pattern === 'function') {
      return pattern(record);
    }

    if (typeof pattern === 'object') {
      for (const [key, value] of Object.entries(pattern)) {
        if (value instanceof RegExp) {
          if (!value.test(record[key])) {
            return false;
          }
        } else if (record[key] !== value) {
          return false;
        }
      }
      return true;
    }

    return false;
  }

  addPattern(pattern) {
    this.patterns.push(pattern);
  }

  removePattern(pattern) {
    const index = this.patterns.indexOf(pattern);
    if (index > -1) {
      this.patterns.splice(index, 1);
    }
  }

  clear() {
    this.patterns = [];
  }
}

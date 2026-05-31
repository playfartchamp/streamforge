export class Replacer {
  constructor(replacements = {}) {
    this.replacements = replacements;
  }

  replace(record) {
    const replaced = { ...record };

    for (const [field, mapping] of Object.entries(this.replacements)) {
      if (field in replaced) {
        const value = replaced[field];

        if (value in mapping) {
          replaced[field] = mapping[value];
        }
      }
    }

    return replaced;
  }

  addReplacement(field, from, to) {
    if (!(field in this.replacements)) {
      this.replacements[field] = {};
    }

    this.replacements[field][from] = to;
  }

  removeReplacement(field, from) {
    if (field in this.replacements) {
      delete this.replacements[field][from];
    }
  }

  clear() {
    this.replacements = {};
  }
}

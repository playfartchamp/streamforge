export class Intersector {
  constructor(options = {}) {
    this.keyExtractor = options.keyExtractor || (record => record.id);
  }

  intersect(arrays) {
    if (arrays.length === 0) {
      return [];
    }

    if (arrays.length === 1) {
      return arrays[0];
    }

    const keySets = arrays.map(arr =>
      new Set(arr.map(this.keyExtractor))
    );

    const intersection = new Set(keySets[0]);

    for (let i = 1; i < keySets.length; i++) {
      for (const key of intersection) {
        if (!keySets[i].has(key)) {
          intersection.delete(key);
        }
      }
    }

    return arrays[0].filter(record =>
      intersection.has(this.keyExtractor(record))
    );
  }
}

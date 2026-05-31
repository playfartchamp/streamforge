export class Merger {
  constructor(options = {}) {
    this.strategy = options.strategy || 'union';
    this.keyExtractor = options.keyExtractor || (record => record.id);
  }

  merge(streams) {
    switch (this.strategy) {
      case 'union':
        return this.union(streams);
      case 'intersection':
        return this.intersection(streams);
      case 'deduplicate':
        return this.deduplicate(streams);
      default:
        return this.union(streams);
    }
  }

  union(streams) {
    const result = [];

    for (const stream of streams) {
      result.push(...stream);
    }

    return result;
  }

  intersection(streams) {
    if (streams.length === 0) {
      return [];
    }

    const keys = new Map();

    for (const stream of streams) {
      const streamKeys = new Set(stream.map(this.keyExtractor));

      for (const key of streamKeys) {
        keys.set(key, (keys.get(key) || 0) + 1);
      }
    }

    const commonKeys = new Set();
    for (const [key, count] of keys.entries()) {
      if (count === streams.length) {
        commonKeys.add(key);
      }
    }

    return streams[0].filter(record =>
      commonKeys.has(this.keyExtractor(record))
    );
  }

  deduplicate(streams) {
    const seen = new Set();
    const result = [];

    for (const stream of streams) {
      for (const record of stream) {
        const key = this.keyExtractor(record);

        if (!seen.has(key)) {
          seen.add(key);
          result.push(record);
        }
      }
    }

    return result;
  }
}

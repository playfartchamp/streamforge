export class Sampler2 {
  sample(records, n) {
    if (n >= records.length) {
      return records;
    }

    const sampled = [];
    const indices = new Set();

    while (sampled.length < n) {
      const index = Math.floor(Math.random() * records.length);

      if (!indices.has(index)) {
        indices.add(index);
        sampled.push(records[index]);
      }
    }

    return sampled;
  }

  sampleRate(records, rate) {
    return records.filter(() => Math.random() < rate);
  }
}

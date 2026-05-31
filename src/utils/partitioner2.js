export class Partitioner2 {
  partition(records, predicate) {
    const pass = [];
    const fail = [];

    for (const record of records) {
      if (predicate(record)) {
        pass.push(record);
      } else {
        fail.push(record);
      }
    }

    return { pass, fail };
  }

  partitionBy(records, keyExtractor) {
    const partitions = new Map();

    for (const record of records) {
      const key = keyExtractor(record);

      if (!partitions.has(key)) {
        partitions.set(key, []);
      }

      partitions.get(key).push(record);
    }

    return Object.fromEntries(partitions);
  }
}

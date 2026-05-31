export class Differ {
  constructor(options = {}) {
    this.keyExtractor = options.keyExtractor || (record => record.id);
  }

  diff(oldRecords, newRecords) {
    const oldMap = new Map(oldRecords.map(r => [this.keyExtractor(r), r]));
    const newMap = new Map(newRecords.map(r => [this.keyExtractor(r), r]));

    const added = [];
    const removed = [];
    const modified = [];

    for (const [key, newRecord] of newMap.entries()) {
      if (!oldMap.has(key)) {
        added.push(newRecord);
      } else {
        const oldRecord = oldMap.get(key);
        if (JSON.stringify(oldRecord) !== JSON.stringify(newRecord)) {
          modified.push({ old: oldRecord, new: newRecord });
        }
      }
    }

    for (const [key, oldRecord] of oldMap.entries()) {
      if (!newMap.has(key)) {
        removed.push(oldRecord);
      }
    }

    return { added, removed, modified };
  }
}

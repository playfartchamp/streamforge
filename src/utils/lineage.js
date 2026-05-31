export class Lineage {
  constructor() {
    this.records = new Map();
  }

  track(recordId, metadata) {
    if (!this.records.has(recordId)) {
      this.records.set(recordId, {
        id: recordId,
        created: Date.now(),
        transformations: [],
        metadata: metadata || {}
      });
    }
  }

  addTransformation(recordId, transformation) {
    const record = this.records.get(recordId);

    if (record) {
      record.transformations.push({
        type: transformation.type,
        timestamp: Date.now(),
        details: transformation.details || {}
      });
    }
  }

  getLineage(recordId) {
    return this.records.get(recordId);
  }

  getTransformations(recordId) {
    const record = this.records.get(recordId);
    return record ? record.transformations : [];
  }

  clear() {
    this.records.clear();
  }

  size() {
    return this.records.size;
  }
}

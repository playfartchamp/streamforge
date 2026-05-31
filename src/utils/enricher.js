export class Enricher {
  constructor(options = {}) {
    this.enrichments = new Map();
  }

  register(name, enrichFn) {
    this.enrichments.set(name, enrichFn);
  }

  async enrich(record, enrichmentNames) {
    let enrichedRecord = { ...record };

    for (const name of enrichmentNames) {
      const enrichFn = this.enrichments.get(name);

      if (enrichFn) {
        const enrichment = await enrichFn(enrichedRecord);
        enrichedRecord = { ...enrichedRecord, ...enrichment };
      }
    }

    return enrichedRecord;
  }

  unregister(name) {
    return this.enrichments.delete(name);
  }

  list() {
    return Array.from(this.enrichments.keys());
  }
}

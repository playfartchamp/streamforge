export class Tagger {
  constructor(tags = {}) {
    this.tags = tags;
  }

  tag(record) {
    return {
      ...record,
      ...this.tags
    };
  }

  setTags(tags) {
    this.tags = tags;
  }

  addTag(key, value) {
    this.tags[key] = value;
  }

  removeTag(key) {
    delete this.tags[key];
  }

  getTags() {
    return this.tags;
  }
}

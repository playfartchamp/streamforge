export class Chunker {
  constructor(chunkSize) {
    this.chunkSize = chunkSize;
  }

  chunk(records) {
    const chunks = [];

    for (let i = 0; i < records.length; i += this.chunkSize) {
      chunks.push(records.slice(i, i + this.chunkSize));
    }

    return chunks;
  }

  setChunkSize(size) {
    this.chunkSize = size;
  }
}

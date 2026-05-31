export class Checkpoint {
  constructor(storage) {
    this.storage = storage;
  }

  async save(pipelineId, state) {
    const checkpoint = {
      pipelineId,
      state,
      timestamp: Date.now(),
      version: '1.0'
    };

    await this.storage.saveCheckpoint(pipelineId, checkpoint);
  }

  async load(pipelineId) {
    const checkpoint = await this.storage.loadCheckpoint(pipelineId);

    if (!checkpoint) {
      return null;
    }

    return checkpoint.state;
  }

  async delete(pipelineId) {
    await this.storage.deleteCheckpoint(pipelineId);
  }
}

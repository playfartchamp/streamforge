import { Logger } from '../utils/logger.js';
import { PipelineValidator } from './validator.js';

export class PipelineRegistry {
  constructor() {
    this.pipelines = new Map();
    this.logger = new Logger('registry');
    this.validator = new PipelineValidator();
  }

  async register(config) {
    const validation = this.validator.validate(config);
    if (!validation.valid) {
      throw new Error(`Invalid pipeline config: ${validation.errors.join(', ')}`);
    }

    const pipeline = {
      id: config.id,
      name: config.name,
      description: config.description,
      version: config.version || '1.0.0',
      autoStart: config.autoStart !== false,
      stages: config.stages,
      sources: config.sources,
      sinks: config.sinks,
      transforms: config.transforms || [],
      errorHandling: config.errorHandling || { strategy: 'retry', maxRetries: 3 },
      parallelism: config.parallelism || 1,
      bufferSize: config.bufferSize || 1000,
      metadata: config.metadata || {}
    };

    this.pipelines.set(pipeline.id, pipeline);
    this.logger.info(`Registered pipeline: ${pipeline.id} (${pipeline.name})`);

    return pipeline;
  }

  unregister(pipelineId) {
    const existed = this.pipelines.delete(pipelineId);
    if (existed) {
      this.logger.info(`Unregistered pipeline: ${pipelineId}`);
    }
    return existed;
  }

  get(pipelineId) {
    return this.pipelines.get(pipelineId);
  }

  getAll() {
    return Array.from(this.pipelines.values());
  }

  count() {
    return this.pipelines.size;
  }

  has(pipelineId) {
    return this.pipelines.has(pipelineId);
  }

  findByTag(tag) {
    return this.getAll().filter(p =>
      p.metadata.tags && p.metadata.tags.includes(tag)
    );
  }

  findBySource(sourceType) {
    return this.getAll().filter(p =>
      p.sources.some(s => s.type === sourceType)
    );
  }

  findBySink(sinkType) {
    return this.getAll().filter(p =>
      p.sinks.some(s => s.type === sinkType)
    );
  }
}

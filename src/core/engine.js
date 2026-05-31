import { WorkerPool } from './worker-pool.js';
import { StreamProcessor } from '../processors/stream.js';
import { Logger } from '../utils/logger.js';

export class ExecutionEngine {
  constructor(config, metrics) {
    this.config = config;
    this.metrics = metrics;
    this.logger = new Logger('engine');
    this.executions = new Map();
    this.workerPool = new WorkerPool(config.workers || 4);
  }

  async initialize() {
    this.logger.info('Initializing execution engine');
    await this.workerPool.initialize();
  }

  async execute(pipeline) {
    const executionId = `${pipeline.id}-${Date.now()}`;

    this.logger.info(`Starting execution: ${executionId}`);

    const processor = new StreamProcessor(pipeline, this.metrics);
    await processor.initialize();

    const execution = {
      id: executionId,
      pipelineId: pipeline.id,
      processor,
      startTime: Date.now(),
      status: 'running',
      stats: {
        recordsProcessed: 0,
        recordsFailed: 0,
        bytesProcessed: 0
      }
    };

    this.executions.set(executionId, execution);

    const worker = await this.workerPool.acquire();

    worker.run(async () => {
      try {
        await processor.start();

        processor.on('record', (record) => {
          execution.stats.recordsProcessed++;
          execution.stats.bytesProcessed += record.size || 0;
          this.metrics.increment('records.processed', { pipeline: pipeline.id });
        });

        processor.on('error', (error) => {
          execution.stats.recordsFailed++;
          this.metrics.increment('records.failed', { pipeline: pipeline.id });
          this.logger.error(`Processing error in ${executionId}`, error);
        });

        await processor.waitForCompletion();

      } catch (error) {
        this.logger.error(`Execution failed: ${executionId}`, error);
        execution.status = 'failed';
        execution.error = error.message;
      } finally {
        this.workerPool.release(worker);
      }
    });

    return execution;
  }

  async stop(pipelineId) {
    const executions = Array.from(this.executions.values())
      .filter(e => e.pipelineId === pipelineId && e.status === 'running');

    for (const execution of executions) {
      this.logger.info(`Stopping execution: ${execution.id}`);
      await execution.processor.stop();
      execution.status = 'stopped';
      execution.endTime = Date.now();
    }
  }

  async shutdown() {
    this.logger.info('Shutting down execution engine');

    for (const execution of this.executions.values()) {
      if (execution.status === 'running') {
        await execution.processor.stop();
      }
    }

    await this.workerPool.shutdown();
  }

  getStatus() {
    const executions = Array.from(this.executions.values());
    return {
      totalExecutions: executions.length,
      running: executions.filter(e => e.status === 'running').length,
      completed: executions.filter(e => e.status === 'completed').length,
      failed: executions.filter(e => e.status === 'failed').length,
      workers: this.workerPool.getStatus()
    };
  }

  getExecution(executionId) {
    return this.executions.get(executionId);
  }

  getExecutionsByPipeline(pipelineId) {
    return Array.from(this.executions.values())
      .filter(e => e.pipelineId === pipelineId);
  }
}

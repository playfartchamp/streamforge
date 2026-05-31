import { PipelineRegistry } from './registry.js';
import { ExecutionEngine } from './engine.js';
import { StateManager } from './state.js';
import { HealthChecker } from './health.js';
import { Logger } from '../utils/logger.js';

export class PipelineOrchestrator {
  constructor(config, metrics) {
    this.config = config;
    this.metrics = metrics;
    this.logger = new Logger('orchestrator');
    this.registry = new PipelineRegistry();
    this.engine = new ExecutionEngine(config.engine, metrics);
    this.state = new StateManager(config.state);
    this.health = new HealthChecker(config.health);
    this.running = false;
  }

  async initialize() {
    this.logger.info('Initializing orchestrator components');

    await this.state.initialize();
    await this.engine.initialize();
    await this.health.initialize();

    for (const pipelineConfig of this.config.pipelines) {
      await this.registry.register(pipelineConfig);
    }

    this.logger.info(`Registered ${this.registry.count()} pipelines`);
  }

  async start() {
    if (this.running) {
      throw new Error('Orchestrator already running');
    }

    this.logger.info('Starting pipeline orchestrator');
    this.running = true;

    await this.health.start();

    const pipelines = this.registry.getAll();
    for (const pipeline of pipelines) {
      if (pipeline.autoStart) {
        await this.startPipeline(pipeline.id);
      }
    }

    this.logger.info('Orchestrator started successfully');
  }

  async startPipeline(pipelineId) {
    const pipeline = this.registry.get(pipelineId);
    if (!pipeline) {
      throw new Error(`Pipeline ${pipelineId} not found`);
    }

    this.logger.info(`Starting pipeline: ${pipelineId}`);

    const execution = await this.engine.execute(pipeline);
    await this.state.updatePipelineState(pipelineId, 'running', execution);

    this.metrics.increment('pipeline.started', { pipeline: pipelineId });

    return execution;
  }

  async stopPipeline(pipelineId) {
    this.logger.info(`Stopping pipeline: ${pipelineId}`);

    await this.engine.stop(pipelineId);
    await this.state.updatePipelineState(pipelineId, 'stopped');

    this.metrics.increment('pipeline.stopped', { pipeline: pipelineId });
  }

  async restartPipeline(pipelineId) {
    await this.stopPipeline(pipelineId);
    await new Promise(resolve => setTimeout(resolve, 1000));
    await this.startPipeline(pipelineId);
  }

  async shutdown() {
    if (!this.running) {
      return;
    }

    this.logger.info('Shutting down orchestrator');
    this.running = false;

    const pipelines = this.registry.getAll();
    for (const pipeline of pipelines) {
      const state = await this.state.getPipelineState(pipeline.id);
      if (state === 'running') {
        await this.stopPipeline(pipeline.id);
      }
    }

    await this.health.stop();
    await this.engine.shutdown();
    await this.state.close();

    this.logger.info('Orchestrator shutdown complete');
  }

  getStatus() {
    return {
      running: this.running,
      pipelines: this.registry.count(),
      health: this.health.getStatus(),
      engine: this.engine.getStatus()
    };
  }
}

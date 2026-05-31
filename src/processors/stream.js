import { EventEmitter } from 'events';
import { Logger } from '../utils/logger.js';
import { SourceFactory } from '../sources/factory.js';
import { SinkFactory } from '../sinks/factory.js';
import { TransformFactory } from '../transforms/factory.js';

export class StreamProcessor extends EventEmitter {
  constructor(pipeline, metrics) {
    super();
    this.pipeline = pipeline;
    this.metrics = metrics;
    this.logger = new Logger('stream-processor');
    this.sources = [];
    this.sinks = [];
    this.transforms = [];
    this.running = false;
  }

  async initialize() {
    this.logger.info(`Initializing stream processor for pipeline: ${this.pipeline.id}`);

    for (const sourceConfig of this.pipeline.sources) {
      const source = SourceFactory.create(sourceConfig.type, sourceConfig.config);
      await source.initialize();
      this.sources.push(source);
    }

    for (const sinkConfig of this.pipeline.sinks) {
      const sink = SinkFactory.create(sinkConfig.type, sinkConfig.config);
      await sink.initialize();
      this.sinks.push(sink);
    }

    for (const transformConfig of this.pipeline.transforms) {
      const transform = TransformFactory.create(transformConfig.type, transformConfig.config);
      this.transforms.push(transform);
    }

    this.logger.info('Stream processor initialized');
  }

  async start() {
    this.running = true;
    this.logger.info('Starting stream processor');

    for (const source of this.sources) {
      await source.start(async (record) => {
        await this.processRecord(record);
      });
    }
  }

  async processRecord(record) {
    try {
      let processedRecord = record;

      for (const transform of this.transforms) {
        processedRecord = await transform.apply(processedRecord);

        if (processedRecord === null) {
          return;
        }
      }

      for (const sink of this.sinks) {
        await sink.write(processedRecord);
      }

      this.emit('record', processedRecord);

    } catch (error) {
      this.logger.error('Error processing record', error);
      this.emit('error', error);

      if (this.pipeline.errorHandling.strategy === 'retry') {
        await this.retryRecord(record);
      }
    }
  }

  async retryRecord(record, attempt = 1) {
    const maxRetries = this.pipeline.errorHandling.maxRetries || 3;

    if (attempt > maxRetries) {
      this.logger.error(`Max retries exceeded for record`);
      return;
    }

    await new Promise(resolve => setTimeout(resolve, 1000 * attempt));

    try {
      await this.processRecord(record);
    } catch (error) {
      await this.retryRecord(record, attempt + 1);
    }
  }

  async stop() {
    this.running = false;
    this.logger.info('Stopping stream processor');

    for (const source of this.sources) {
      await source.stop();
    }

    for (const sink of this.sinks) {
      await sink.flush();
      await sink.close();
    }
  }

  async waitForCompletion() {
    return new Promise((resolve) => {
      const checkInterval = setInterval(() => {
        const allSourcesStopped = this.sources.every(s => !s.isRunning());

        if (allSourcesStopped) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 1000);
    });
  }
}

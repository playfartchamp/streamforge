import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { Logger } from '../utils/logger.js';
import { BaseSink } from './base.js';

export class S3Sink extends BaseSink {
  constructor(config) {
    super(config);
    this.logger = new Logger('s3-sink');
    this.client = null;
    this.buffer = [];
    this.bufferSize = config.bufferSize || 100;
  }

  async initialize() {
    this.logger.info(`Initializing S3 sink: ${this.config.bucket}`);

    this.client = new S3Client({
      region: this.config.region,
      credentials: this.config.credentials
    });

    this.logger.info(`Connected to S3 bucket: ${this.config.bucket}`);
  }

  async write(record) {
    this.buffer.push(record);

    if (this.buffer.length >= this.bufferSize) {
      await this.flush();
    }

    this.emit('written', record);
  }

  async flush() {
    if (this.buffer.length === 0) {
      return;
    }

    const timestamp = Date.now();
    const key = this.config.keyPrefix
      ? `${this.config.keyPrefix}/${timestamp}.json`
      : `${timestamp}.json`;

    const content = this.buffer.map(r => JSON.stringify(r)).join('\n');

    const command = new PutObjectCommand({
      Bucket: this.config.bucket,
      Key: key,
      Body: content,
      ContentType: 'application/json'
    });

    await this.client.send(command);

    this.logger.info(`Flushed ${this.buffer.length} records to S3: ${key}`);
    this.emit('batch-written', this.buffer.length);

    this.buffer = [];
  }

  async close() {
    await this.flush();
    this.logger.info('S3 sink closed');
  }
}

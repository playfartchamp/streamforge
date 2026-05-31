import { KafkaSink } from './kafka.js';
import { S3Sink } from './s3.js';
import { DatabaseSink } from './database.js';

export class SinkFactory {
  static create(type, config) {
    switch (type) {
      case 'kafka':
        return new KafkaSink(config);
      case 's3':
        return new S3Sink(config);
      case 'database':
        return new DatabaseSink(config);
      default:
        throw new Error(`Unknown sink type: ${type}`);
    }
  }
}

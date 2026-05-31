import { KafkaSource } from './kafka.js';
import { KinesisSource } from './kinesis.js';
import { HttpSource } from './http.js';
import { FileSource } from './file.js';

export class SourceFactory {
  static create(type, config) {
    switch (type) {
      case 'kafka':
        return new KafkaSource(config);
      case 'kinesis':
        return new KinesisSource(config);
      case 'http':
        return new HttpSource(config);
      case 'file':
        return new FileSource(config);
      default:
        throw new Error(`Unknown source type: ${type}`);
    }
  }
}

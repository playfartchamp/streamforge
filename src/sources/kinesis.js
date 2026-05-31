import { KinesisClient, GetRecordsCommand, GetShardIteratorCommand } from '@aws-sdk/client-kinesis';
import { Logger } from '../utils/logger.js';
import { BaseSource } from './base.js';

export class KinesisSource extends BaseSource {
  constructor(config) {
    super(config);
    this.logger = new Logger('kinesis-source');
    this.client = null;
    this.shardIterators = new Map();
    this.polling = false;
  }

  async initialize() {
    this.logger.info(`Initializing Kinesis source: ${this.config.streamName}`);

    this.client = new KinesisClient({
      region: this.config.region,
      credentials: this.config.credentials
    });

    this.logger.info(`Connected to Kinesis stream: ${this.config.streamName}`);
  }

  async start(handler) {
    if (!this.client) {
      throw new Error('Kinesis source not initialized');
    }

    this.polling = true;
    this.running = true;

    const shardIds = this.config.shardIds || ['shardId-000000000000'];

    for (const shardId of shardIds) {
      this.pollShard(shardId, handler);
    }
  }

  async pollShard(shardId, handler) {
    const iteratorCommand = new GetShardIteratorCommand({
      StreamName: this.config.streamName,
      ShardId: shardId,
      ShardIteratorType: this.config.iteratorType || 'LATEST'
    });

    const iteratorResponse = await this.client.send(iteratorCommand);
    let shardIterator = iteratorResponse.ShardIterator;

    while (this.polling && shardIterator) {
      try {
        const recordsCommand = new GetRecordsCommand({
          ShardIterator: shardIterator,
          Limit: this.config.limit || 100
        });

        const recordsResponse = await this.client.send(recordsCommand);

        for (const record of recordsResponse.Records) {
          const processedRecord = {
            sequenceNumber: record.SequenceNumber,
            data: record.Data.toString(),
            partitionKey: record.PartitionKey,
            timestamp: record.ApproximateArrivalTimestamp
          };

          try {
            await handler(processedRecord);
            this.emit('record', processedRecord);
          } catch (error) {
            this.logger.error('Error processing Kinesis record', error);
            this.emit('error', error);
          }
        }

        shardIterator = recordsResponse.NextShardIterator;

        if (recordsResponse.Records.length === 0) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }

      } catch (error) {
        this.logger.error(`Error polling shard ${shardId}`, error);
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
  }

  async stop() {
    this.polling = false;
    this.running = false;
    this.logger.info('Kinesis source stopped');
  }
}

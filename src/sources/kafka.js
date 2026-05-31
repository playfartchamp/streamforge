import { Kafka } from 'kafkajs';
import { Logger } from '../utils/logger.js';
import { BaseSource } from './base.js';

export class KafkaSource extends BaseSource {
  constructor(config) {
    super(config);
    this.logger = new Logger('kafka-source');
    this.kafka = null;
    this.consumer = null;
    this.connected = false;
  }

  async initialize() {
    this.logger.info(`Initializing Kafka source: ${this.config.topic}`);

    this.kafka = new Kafka({
      clientId: this.config.clientId || 'streamforge',
      brokers: this.config.brokers,
      ssl: this.config.ssl,
      sasl: this.config.sasl
    });

    this.consumer = this.kafka.consumer({
      groupId: this.config.groupId,
      sessionTimeout: this.config.sessionTimeout || 30000,
      heartbeatInterval: this.config.heartbeatInterval || 3000
    });

    await this.consumer.connect();
    this.connected = true;

    await this.consumer.subscribe({
      topic: this.config.topic,
      fromBeginning: this.config.fromBeginning || false
    });

    this.logger.info(`Connected to Kafka topic: ${this.config.topic}`);
  }

  async start(handler) {
    if (!this.connected) {
      throw new Error('Kafka source not initialized');
    }

    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        const record = {
          key: message.key ? message.key.toString() : null,
          value: message.value.toString(),
          headers: message.headers,
          timestamp: message.timestamp,
          partition,
          offset: message.offset,
          topic
        };

        try {
          await handler(record);
          this.emit('record', record);
        } catch (error) {
          this.logger.error('Error processing Kafka message', error);
          this.emit('error', error);
        }
      }
    });
  }

  async stop() {
    if (this.consumer && this.connected) {
      await this.consumer.disconnect();
      this.connected = false;
      this.logger.info('Kafka source disconnected');
    }
  }

  async commit(offsets) {
    if (this.consumer && this.connected) {
      await this.consumer.commitOffsets(offsets);
    }
  }
}

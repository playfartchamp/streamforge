import { Kafka } from 'kafkajs';
import { Logger } from '../utils/logger.js';
import { BaseSink } from './base.js';

export class KafkaSink extends BaseSink {
  constructor(config) {
    super(config);
    this.logger = new Logger('kafka-sink');
    this.kafka = null;
    this.producer = null;
    this.connected = false;
  }

  async initialize() {
    this.logger.info(`Initializing Kafka sink: ${this.config.topic}`);

    this.kafka = new Kafka({
      clientId: this.config.clientId || 'streamforge',
      brokers: this.config.brokers,
      ssl: this.config.ssl,
      sasl: this.config.sasl
    });

    this.producer = this.kafka.producer({
      allowAutoTopicCreation: this.config.allowAutoTopicCreation || false,
      transactionTimeout: this.config.transactionTimeout || 30000
    });

    await this.producer.connect();
    this.connected = true;

    this.logger.info(`Connected to Kafka for topic: ${this.config.topic}`);
  }

  async write(record) {
    if (!this.connected) {
      throw new Error('Kafka sink not initialized');
    }

    const message = {
      key: record.key || null,
      value: typeof record.value === 'string' ? record.value : JSON.stringify(record.value),
      headers: record.headers || {}
    };

    await this.producer.send({
      topic: this.config.topic,
      messages: [message]
    });

    this.emit('written', record);
  }

  async writeBatch(records) {
    if (!this.connected) {
      throw new Error('Kafka sink not initialized');
    }

    const messages = records.map(record => ({
      key: record.key || null,
      value: typeof record.value === 'string' ? record.value : JSON.stringify(record.value),
      headers: record.headers || {}
    }));

    await this.producer.send({
      topic: this.config.topic,
      messages
    });

    this.emit('batch-written', records.length);
  }

  async flush() {
    if (this.producer && this.connected) {
      await this.producer.flush();
    }
  }

  async close() {
    if (this.producer && this.connected) {
      await this.producer.disconnect();
      this.connected = false;
      this.logger.info('Kafka sink disconnected');
    }
  }
}

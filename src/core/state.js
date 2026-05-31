import { createClient } from 'redis';
import { Logger } from '../utils/logger.js';

export class StateManager {
  constructor(config) {
    this.config = config;
    this.logger = new Logger('state');
    this.client = null;
    this.localCache = new Map();
    this.useRedis = config.backend === 'redis';
  }

  async initialize() {
    if (this.useRedis) {
      this.logger.info('Connecting to Redis for state management');
      this.client = createClient({
        url: this.config.redis.url,
        socket: {
          reconnectStrategy: (retries) => Math.min(retries * 50, 500)
        }
      });

      this.client.on('error', (err) => {
        this.logger.error('Redis client error', err);
      });

      await this.client.connect();
      this.logger.info('Connected to Redis');
    } else {
      this.logger.info('Using in-memory state management');
    }
  }

  async updatePipelineState(pipelineId, status, execution = null) {
    const state = {
      pipelineId,
      status,
      timestamp: Date.now(),
      execution: execution ? {
        id: execution.id,
        startTime: execution.startTime,
        stats: execution.stats
      } : null
    };

    const key = `pipeline:${pipelineId}:state`;

    if (this.useRedis) {
      await this.client.set(key, JSON.stringify(state));
      await this.client.expire(key, 86400);
    } else {
      this.localCache.set(key, state);
    }

    this.logger.debug(`Updated state for pipeline ${pipelineId}: ${status}`);
  }

  async getPipelineState(pipelineId) {
    const key = `pipeline:${pipelineId}:state`;

    if (this.useRedis) {
      const data = await this.client.get(key);
      return data ? JSON.parse(data).status : null;
    } else {
      const state = this.localCache.get(key);
      return state ? state.status : null;
    }
  }

  async getFullPipelineState(pipelineId) {
    const key = `pipeline:${pipelineId}:state`;

    if (this.useRedis) {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } else {
      return this.localCache.get(key) || null;
    }
  }

  async saveCheckpoint(pipelineId, checkpoint) {
    const key = `pipeline:${pipelineId}:checkpoint`;

    if (this.useRedis) {
      await this.client.set(key, JSON.stringify(checkpoint));
      await this.client.expire(key, 604800);
    } else {
      this.localCache.set(key, checkpoint);
    }

    this.logger.debug(`Saved checkpoint for pipeline ${pipelineId}`);
  }

  async loadCheckpoint(pipelineId) {
    const key = `pipeline:${pipelineId}:checkpoint`;

    if (this.useRedis) {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } else {
      return this.localCache.get(key) || null;
    }
  }

  async deleteCheckpoint(pipelineId) {
    const key = `pipeline:${pipelineId}:checkpoint`;

    if (this.useRedis) {
      await this.client.del(key);
    } else {
      this.localCache.delete(key);
    }
  }

  async close() {
    if (this.useRedis && this.client) {
      await this.client.quit();
      this.logger.info('Disconnected from Redis');
    }
  }
}

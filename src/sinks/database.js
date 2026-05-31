import { Pool } from 'pg';
import { Logger } from '../utils/logger.js';
import { BaseSink } from './base.js';

export class DatabaseSink extends BaseSink {
  constructor(config) {
    super(config);
    this.logger = new Logger('database-sink');
    this.pool = null;
  }

  async initialize() {
    this.logger.info(`Initializing database sink: ${this.config.table}`);

    this.pool = new Pool({
      host: this.config.host,
      port: this.config.port || 5432,
      database: this.config.database,
      user: this.config.user,
      password: this.config.password,
      max: this.config.poolSize || 10
    });

    await this.pool.query('SELECT 1');
    this.logger.info('Connected to database');
  }

  async write(record) {
    const columns = Object.keys(record);
    const values = Object.values(record);
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');

    const query = `
      INSERT INTO ${this.config.table} (${columns.join(', ')})
      VALUES (${placeholders})
    `;

    await this.pool.query(query, values);
    this.emit('written', record);
  }

  async writeBatch(records) {
    if (records.length === 0) {
      return;
    }

    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      for (const record of records) {
        const columns = Object.keys(record);
        const values = Object.values(record);
        const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');

        const query = `
          INSERT INTO ${this.config.table} (${columns.join(', ')})
          VALUES (${placeholders})
        `;

        await client.query(query, values);
      }

      await client.query('COMMIT');
      this.emit('batch-written', records.length);

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
      this.logger.info('Database sink closed');
    }
  }
}

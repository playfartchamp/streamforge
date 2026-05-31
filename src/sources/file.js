import fs from 'fs';
import readline from 'readline';
import { Logger } from '../utils/logger.js';
import { BaseSource } from './base.js';

export class FileSource extends BaseSource {
  constructor(config) {
    super(config);
    this.logger = new Logger('file-source');
    this.watcher = null;
  }

  async initialize() {
    this.logger.info(`Initializing file source: ${this.config.path}`);

    if (!fs.existsSync(this.config.path)) {
      throw new Error(`File not found: ${this.config.path}`);
    }
  }

  async start(handler) {
    this.running = true;

    if (this.config.watch) {
      await this.watchFile(handler);
    } else {
      await this.readFile(handler);
    }
  }

  async readFile(handler) {
    const fileStream = fs.createReadStream(this.config.path);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    let lineNumber = 0;

    for await (const line of rl) {
      if (!this.running) break;

      lineNumber++;

      const record = {
        line,
        lineNumber,
        file: this.config.path,
        timestamp: Date.now()
      };

      try {
        await handler(record);
        this.emit('record', record);
      } catch (error) {
        this.logger.error(`Error processing line ${lineNumber}`, error);
        this.emit('error', error);
      }
    }

    this.running = false;
    this.emit('complete');
  }

  async watchFile(handler) {
    let position = 0;

    if (this.config.fromBeginning) {
      const stats = fs.statSync(this.config.path);
      position = 0;
    } else {
      const stats = fs.statSync(this.config.path);
      position = stats.size;
    }

    this.watcher = fs.watch(this.config.path, async (eventType) => {
      if (eventType === 'change') {
        const stats = fs.statSync(this.config.path);
        const newSize = stats.size;

        if (newSize > position) {
          const stream = fs.createReadStream(this.config.path, {
            start: position,
            end: newSize
          });

          const rl = readline.createInterface({
            input: stream,
            crlfDelay: Infinity
          });

          for await (const line of rl) {
            const record = {
              line,
              file: this.config.path,
              timestamp: Date.now()
            };

            try {
              await handler(record);
              this.emit('record', record);
            } catch (error) {
              this.logger.error('Error processing line', error);
              this.emit('error', error);
            }
          }

          position = newSize;
        }
      }
    });

    this.logger.info(`Watching file: ${this.config.path}`);
  }

  async stop() {
    this.running = false;

    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }

    this.logger.info('File source stopped');
  }
}

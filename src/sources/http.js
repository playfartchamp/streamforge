import http from 'http';
import { Logger } from '../utils/logger.js';
import { BaseSource } from './base.js';

export class HttpSource extends BaseSource {
  constructor(config) {
    super(config);
    this.logger = new Logger('http-source');
    this.server = null;
  }

  async initialize() {
    this.logger.info(`Initializing HTTP source on port ${this.config.port}`);
  }

  async start(handler) {
    this.server = http.createServer(async (req, res) => {
      if (req.method === 'POST' && req.url === this.config.path) {
        let body = '';

        req.on('data', chunk => {
          body += chunk.toString();
        });

        req.on('end', async () => {
          try {
            const record = {
              body,
              headers: req.headers,
              method: req.method,
              url: req.url,
              timestamp: Date.now()
            };

            await handler(record);
            this.emit('record', record);

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'accepted' }));

          } catch (error) {
            this.logger.error('Error processing HTTP request', error);
            this.emit('error', error);

            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Processing failed' }));
          }
        });

      } else {
        res.writeHead(404);
        res.end();
      }
    });

    this.server.listen(this.config.port, () => {
      this.logger.info(`HTTP source listening on port ${this.config.port}`);
      this.running = true;
    });
  }

  async stop() {
    if (this.server) {
      return new Promise((resolve) => {
        this.server.close(() => {
          this.logger.info('HTTP source stopped');
          this.running = false;
          resolve();
        });
      });
    }
  }
}

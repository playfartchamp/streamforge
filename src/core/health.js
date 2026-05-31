import http from 'http';
import { Logger } from '../utils/logger.js';

export class HealthChecker {
  constructor(config) {
    this.config = config;
    this.logger = new Logger('health');
    this.server = null;
    this.checks = new Map();
    this.status = 'initializing';
  }

  async initialize() {
    this.registerCheck('system', async () => {
      const uptime = process.uptime();
      const memory = process.memoryUsage();
      return {
        healthy: true,
        uptime,
        memory: {
          heapUsed: memory.heapUsed,
          heapTotal: memory.heapTotal,
          external: memory.external
        }
      };
    });

    this.status = 'ready';
  }

  registerCheck(name, checkFn) {
    this.checks.set(name, checkFn);
    this.logger.debug(`Registered health check: ${name}`);
  }

  async start() {
    const port = this.config.port || 8080;

    this.server = http.createServer(async (req, res) => {
      if (req.url === '/health' && req.method === 'GET') {
        await this.handleHealthCheck(req, res);
      } else if (req.url === '/ready' && req.method === 'GET') {
        await this.handleReadinessCheck(req, res);
      } else {
        res.writeHead(404);
        res.end();
      }
    });

    this.server.listen(port, () => {
      this.logger.info(`Health check server listening on port ${port}`);
    });
  }

  async handleHealthCheck(req, res) {
    const results = {};
    let allHealthy = true;

    for (const [name, checkFn] of this.checks) {
      try {
        const result = await checkFn();
        results[name] = result;
        if (!result.healthy) {
          allHealthy = false;
        }
      } catch (error) {
        results[name] = {
          healthy: false,
          error: error.message
        };
        allHealthy = false;
      }
    }

    const response = {
      status: allHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      checks: results
    };

    res.writeHead(allHealthy ? 200 : 503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(response, null, 2));
  }

  async handleReadinessCheck(req, res) {
    const ready = this.status === 'ready';

    res.writeHead(ready ? 200 : 503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      ready,
      status: this.status,
      timestamp: new Date().toISOString()
    }));
  }

  async stop() {
    if (this.server) {
      return new Promise((resolve) => {
        this.server.close(() => {
          this.logger.info('Health check server stopped');
          resolve();
        });
      });
    }
  }

  getStatus() {
    return this.status;
  }
}

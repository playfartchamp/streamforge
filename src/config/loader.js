import fs from 'fs';

export class ConfigLoader {
  static async load(path) {
    const content = fs.readFileSync(path, 'utf8');
    const config = JSON.parse(content);

    return {
      pipelines: config.pipelines || [],
      engine: config.engine || { workers: 4 },
      state: config.state || { backend: 'memory' },
      health: config.health || { port: 8080 },
      metrics: config.metrics || { enabled: true }
    };
  }
}

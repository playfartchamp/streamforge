import { PipelineOrchestrator } from './core/orchestrator.js';
import { ConfigLoader } from './config/loader.js';
import { MetricsCollector } from './monitoring/metrics.js';
import { Logger } from './utils/logger.js';

const logger = new Logger('main');

async function bootstrap() {
  try {
    logger.info('Starting StreamForge pipeline orchestrator');

    const config = await ConfigLoader.load(process.env.CONFIG_PATH || './config.json');
    const metrics = new MetricsCollector(config.metrics);
    const orchestrator = new PipelineOrchestrator(config, metrics);

    await orchestrator.initialize();
    await orchestrator.start();

    process.on('SIGTERM', async () => {
      logger.info('Received SIGTERM, shutting down gracefully');
      await orchestrator.shutdown();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      logger.info('Received SIGINT, shutting down gracefully');
      await orchestrator.shutdown();
      process.exit(0);
    });

  } catch (error) {
    logger.error('Failed to start orchestrator', error);
    process.exit(1);
  }
}

bootstrap();

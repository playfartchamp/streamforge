export class ErrorHandler {
  constructor(options = {}) {
    this.strategy = options.strategy || 'retry';
    this.maxRetries = options.maxRetries || 3;
    this.retryDelay = options.retryDelay || 1000;
    this.deadLetterQueue = [];
  }

  async handle(error, record, context) {
    switch (this.strategy) {
      case 'retry':
        return await this.retry(record, context);
      case 'skip':
        return this.skip(record);
      case 'dlq':
        return this.sendToDeadLetter(record, error);
      case 'fail':
        throw error;
      default:
        throw error;
    }
  }

  async retry(record, context, attempt = 1) {
    if (attempt > this.maxRetries) {
      return this.sendToDeadLetter(record, new Error('Max retries exceeded'));
    }

    await new Promise(resolve => setTimeout(resolve, this.retryDelay * attempt));

    try {
      return await context.process(record);
    } catch (error) {
      return await this.retry(record, context, attempt + 1);
    }
  }

  skip(record) {
    return { skipped: true, record };
  }

  sendToDeadLetter(record, error) {
    this.deadLetterQueue.push({
      record,
      error: error.message,
      timestamp: Date.now()
    });

    return { sentToDLQ: true };
  }

  getDeadLetterQueue() {
    return this.deadLetterQueue;
  }

  clearDeadLetterQueue() {
    this.deadLetterQueue = [];
  }
}

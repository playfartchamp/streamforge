export class PipelineValidator {
  validate(config) {
    const errors = [];

    if (!config.id) {
      errors.push('Pipeline ID is required');
    }

    if (!config.name) {
      errors.push('Pipeline name is required');
    }

    if (!config.stages || !Array.isArray(config.stages) || config.stages.length === 0) {
      errors.push('Pipeline must have at least one stage');
    }

    if (!config.sources || !Array.isArray(config.sources) || config.sources.length === 0) {
      errors.push('Pipeline must have at least one source');
    }

    if (!config.sinks || !Array.isArray(config.sinks) || config.sinks.length === 0) {
      errors.push('Pipeline must have at least one sink');
    }

    if (config.sources) {
      config.sources.forEach((source, idx) => {
        if (!source.type) {
          errors.push(`Source ${idx} missing type`);
        }
        if (!source.config) {
          errors.push(`Source ${idx} missing config`);
        }
      });
    }

    if (config.sinks) {
      config.sinks.forEach((sink, idx) => {
        if (!sink.type) {
          errors.push(`Sink ${idx} missing type`);
        }
        if (!sink.config) {
          errors.push(`Sink ${idx} missing config`);
        }
      });
    }

    if (config.stages) {
      config.stages.forEach((stage, idx) => {
        if (!stage.name) {
          errors.push(`Stage ${idx} missing name`);
        }
        if (!stage.type) {
          errors.push(`Stage ${idx} missing type`);
        }
      });
    }

    if (config.parallelism && (typeof config.parallelism !== 'number' || config.parallelism < 1)) {
      errors.push('Parallelism must be a positive number');
    }

    if (config.bufferSize && (typeof config.bufferSize !== 'number' || config.bufferSize < 1)) {
      errors.push('Buffer size must be a positive number');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  validateSource(source) {
    const validTypes = ['kafka', 'kinesis', 'sqs', 'rabbitmq', 'redis', 'http', 'file', 'database'];

    if (!validTypes.includes(source.type)) {
      return { valid: false, error: `Invalid source type: ${source.type}` };
    }

    return { valid: true };
  }

  validateSink(sink) {
    const validTypes = ['kafka', 'kinesis', 's3', 'database', 'elasticsearch', 'redis', 'http', 'file'];

    if (!validTypes.includes(sink.type)) {
      return { valid: false, error: `Invalid sink type: ${sink.type}` };
    }

    return { valid: true };
  }

  validateTransform(transform) {
    const validTypes = ['map', 'filter', 'aggregate', 'join', 'window', 'enrich', 'validate'];

    if (!validTypes.includes(transform.type)) {
      return { valid: false, error: `Invalid transform type: ${transform.type}` };
    }

    if (!transform.config) {
      return { valid: false, error: 'Transform missing config' };
    }

    return { valid: true };
  }
}

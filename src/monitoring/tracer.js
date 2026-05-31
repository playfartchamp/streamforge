export class Tracer {
  constructor() {
    this.traces = new Map();
  }

  startTrace(traceId, operation) {
    this.traces.set(traceId, {
      traceId,
      operation,
      startTime: Date.now(),
      spans: []
    });
  }

  addSpan(traceId, spanName, metadata = {}) {
    const trace = this.traces.get(traceId);

    if (!trace) {
      return;
    }

    trace.spans.push({
      name: spanName,
      timestamp: Date.now(),
      metadata
    });
  }

  endTrace(traceId) {
    const trace = this.traces.get(traceId);

    if (!trace) {
      return null;
    }

    trace.endTime = Date.now();
    trace.duration = trace.endTime - trace.startTime;

    return trace;
  }

  getTrace(traceId) {
    return this.traces.get(traceId);
  }

  getAllTraces() {
    return Array.from(this.traces.values());
  }

  clear() {
    this.traces.clear();
  }
}

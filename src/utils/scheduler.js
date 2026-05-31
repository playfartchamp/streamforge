import { EventEmitter } from 'events';

export class Scheduler extends EventEmitter {
  constructor() {
    super();
    this.jobs = new Map();
    this.running = false;
  }

  schedule(name, cronExpression, handler) {
    this.jobs.set(name, {
      cronExpression,
      handler,
      lastRun: null,
      nextRun: this.calculateNextRun(cronExpression)
    });
  }

  calculateNextRun(cronExpression) {
    const parts = cronExpression.split(' ');
    const minute = parseInt(parts[0]) || 0;
    const hour = parseInt(parts[1]) || 0;

    const now = new Date();
    const next = new Date(now);
    next.setHours(hour, minute, 0, 0);

    if (next <= now) {
      next.setDate(next.getDate() + 1);
    }

    return next;
  }

  start() {
    this.running = true;
    this.tick();
  }

  async tick() {
    if (!this.running) return;

    const now = new Date();

    for (const [name, job] of this.jobs) {
      if (now >= job.nextRun) {
        try {
          await job.handler();
          job.lastRun = now;
          job.nextRun = this.calculateNextRun(job.cronExpression);
          this.emit('job-completed', name);
        } catch (error) {
          this.emit('job-failed', name, error);
        }
      }
    }

    setTimeout(() => this.tick(), 60000);
  }

  stop() {
    this.running = false;
  }

  unschedule(name) {
    return this.jobs.delete(name);
  }

  getJobs() {
    return Array.from(this.jobs.entries()).map(([name, job]) => ({
      name,
      lastRun: job.lastRun,
      nextRun: job.nextRun
    }));
  }
}

export class Profiler {
  constructor() {
    this.profiles = new Map();
  }

  start(name) {
    this.profiles.set(name, {
      startTime: Date.now(),
      startMemory: process.memoryUsage().heapUsed
    });
  }

  end(name) {
    const profile = this.profiles.get(name);

    if (!profile) {
      return null;
    }

    const endTime = Date.now();
    const endMemory = process.memoryUsage().heapUsed;

    const result = {
      name,
      duration: endTime - profile.startTime,
      memoryDelta: endMemory - profile.startMemory,
      timestamp: endTime
    };

    this.profiles.delete(name);
    return result;
  }

  getActive() {
    return Array.from(this.profiles.keys());
  }

  clear() {
    this.profiles.clear();
  }
}

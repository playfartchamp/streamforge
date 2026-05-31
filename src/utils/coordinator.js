export class Coordinator {
  constructor() {
    this.workers = new Map();
    this.assignments = new Map();
  }

  registerWorker(workerId, capacity) {
    this.workers.set(workerId, {
      capacity,
      assigned: 0,
      healthy: true,
      lastHeartbeat: Date.now()
    });
  }

  unregisterWorker(workerId) {
    const assignments = this.getWorkerAssignments(workerId);
    this.workers.delete(workerId);
    return assignments;
  }

  assign(taskId, workerId) {
    const worker = this.workers.get(workerId);

    if (!worker) {
      throw new Error(`Worker ${workerId} not found`);
    }

    if (worker.assigned >= worker.capacity) {
      throw new Error(`Worker ${workerId} at capacity`);
    }

    this.assignments.set(taskId, workerId);
    worker.assigned++;
  }

  unassign(taskId) {
    const workerId = this.assignments.get(taskId);

    if (workerId) {
      const worker = this.workers.get(workerId);
      if (worker) {
        worker.assigned--;
      }
      this.assignments.delete(taskId);
    }
  }

  heartbeat(workerId) {
    const worker = this.workers.get(workerId);

    if (worker) {
      worker.lastHeartbeat = Date.now();
      worker.healthy = true;
    }
  }

  checkHealth() {
    const now = Date.now();
    const timeout = 30000;

    for (const [workerId, worker] of this.workers.entries()) {
      if (now - worker.lastHeartbeat > timeout) {
        worker.healthy = false;
      }
    }
  }

  getWorkerAssignments(workerId) {
    const tasks = [];

    for (const [taskId, assignedWorkerId] of this.assignments.entries()) {
      if (assignedWorkerId === workerId) {
        tasks.push(taskId);
      }
    }

    return tasks;
  }

  getAvailableWorker() {
    let bestWorker = null;
    let minLoad = Infinity;

    for (const [workerId, worker] of this.workers.entries()) {
      if (worker.healthy && worker.assigned < worker.capacity) {
        const load = worker.assigned / worker.capacity;
        if (load < minLoad) {
          minLoad = load;
          bestWorker = workerId;
        }
      }
    }

    return bestWorker;
  }

  getStats() {
    return {
      workers: this.workers.size,
      assignments: this.assignments.size,
      healthy: Array.from(this.workers.values()).filter(w => w.healthy).length
    };
  }
}

export class Logger {
  constructor(component) {
    this.component = component;
  }

  info(message, ...args) {
    console.log(`[${new Date().toISOString()}] [INFO] [${this.component}] ${message}`, ...args);
  }

  error(message, error) {
    console.error(`[${new Date().toISOString()}] [ERROR] [${this.component}] ${message}`, error);
  }

  warn(message, ...args) {
    console.warn(`[${new Date().toISOString()}] [WARN] [${this.component}] ${message}`, ...args);
  }

  debug(message, ...args) {
    if (process.env.DEBUG) {
      console.log(`[${new Date().toISOString()}] [DEBUG] [${this.component}] ${message}`, ...args);
    }
  }
}

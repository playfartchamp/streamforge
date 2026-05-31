export function retry(fn, options = {}) {
  const maxRetries = options.maxRetries || 3;
  const delay = options.delay || 1000;
  const backoff = options.backoff || 2;

  return async function retryWrapper(...args) {
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn(...args);
      } catch (error) {
        lastError = error;

        if (attempt < maxRetries) {
          const waitTime = delay * Math.pow(backoff, attempt - 1);
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }
    }

    throw lastError;
  };
}

export function timeout(fn, ms) {
  return async function timeoutWrapper(...args) {
    return Promise.race([
      fn(...args),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Operation timed out')), ms)
      )
    ]);
  };
}

export function debounce(fn, ms) {
  let timer;

  return function debouncedWrapper(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

export function throttle(fn, ms) {
  let lastCall = 0;

  return function throttledWrapper(...args) {
    const now = Date.now();

    if (now - lastCall >= ms) {
      lastCall = now;
      return fn(...args);
    }
  };
}

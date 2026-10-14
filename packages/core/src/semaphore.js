// packages/core/src/semaphore.js
(function () {
  "use strict";
  const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

  Core.Semaphore = class Semaphore {
    constructor(max) {
      this.max = max;
      this.running = 0;
      this.queue = [];
    }
    acquire() {
      return new Promise((resolve) => {
        const tryAcquire = () => {
          if (this.running < this.max) {
            this.running++;
            resolve();
          } else {
            this.queue.push(tryAcquire);
          }
        };
        tryAcquire();
      });
    }
    release() {
      this.running--;
      const next = this.queue.shift();
      if (next) next();
    }
  };
})();
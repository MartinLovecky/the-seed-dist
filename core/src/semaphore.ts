// core/src/semaphore.ts
export { };

(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    class Semaphore {
        private max: number;
        private running = 0;
        private queue: Array<() => void> = [];

        constructor(max: number) {
            this.max = max;
        }

        acquire(): Promise<void> {
            return new Promise<void>((resolve) => {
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

        release(): void {
            if (this.running === 0) return;
            this.running--;
            const next = this.queue.shift();
            if (next) next();
        }
    }

    Core.Semaphore = Semaphore;
})();
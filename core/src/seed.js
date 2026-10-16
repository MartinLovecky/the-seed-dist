// packages/core/src/seed.js
(function () {
  "use strict";
  const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

  const SEED = {
    version: Core.VERSION,
    name: "The Seed",
    killSwitchKey: "SEED_DISABLE",
    prefix: "SEED:",
    log() {},
    warn(...args) {
      console.warn("[SEED]", ...args);
    },
    error(...args) {
      console.error("[SEED]", ...args);
    },
  };

  SEED.fetchWithTimeout = async (url, opts = {}, timeoutMs = 5000) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...opts, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };

  window.KES = window.KES || {};
  if (typeof window.KES.log !== "function") {
    window.KES.log = (...args) => console.log("[SEED]", ...args);
  }

  Core.SEED = SEED;
})();
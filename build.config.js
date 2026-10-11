export const ORDER = [
    // Core (strict order)
    "packages/core/src/seed.js",
    "packages/core/src/semaphore.js",
    "packages/core/src/identity.js",
    "packages/core/src/storage.js",
    "packages/core/src/entity-sync.js",
    "packages/core/src/sync-service.js",
    "packages/core/src/sync-scheduler.js",
    "packages/core/src/modules.js",

    // Adapters (any order)
    "packages/adapter-kingage/src/*.js",

    // Features (any order — deps injected at runtime)
    "packages/features/*/index.js",

    // Modules (any order)
    "packages/modules/*.js",
];
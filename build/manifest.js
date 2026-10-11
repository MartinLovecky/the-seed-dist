// build/manifest.js
"use strict";

/**
 * Every entry is { path, kind } where kind is one of:
 *   "core"     — Core.* modules (strict order)
 *   "adapter"  — Core.Adapter.kingsage.* modules
 *   "feature"  — Core.Features.create*Feature
 *   "module"   — Modules.register(...)
 *   "src"      — plain source, concatenated verbatim
 *
 * The build concatenates in this exact order, wrapping each file in
 * its existing IIFE (files are already self-contained).
 */
module.exports = {
    version: "4.0.0",

    // ── 1. Core ────────────────────────────────────────────────────
    core: [
        "packages/core/src/seed.js",
        "packages/core/src/semaphore.js",
        "packages/core/src/identity.js",
        "packages/core/src/storage.js",
        "packages/core/src/entity-sync.js",
        "packages/core/src/sync-service.js",
        "packages/core/src/sync-scheduler.js",
        "packages/core/src/modules.js",
    ],

    // ── 2. Adapters (kingsage) ──────────────────────────────────────
    adapters: [
        "packages/adapter-kingsage/src/market.js",
        "packages/adapter-kingsage/src/barracks-research.js",
        "packages/adapter-kingsage/src/market-accept.js",
        "packages/adapter-kingsage/src/overview-production.js",
        "packages/adapter-kingsage/src/header-links.js",
        "packages/adapter-kingsage/src/quick-notes-village.js",
        "packages/adapter-kingsage/src/quick-notes-map.js",
        "packages/adapter-kingsage/src/group-membership.js",
        "packages/adapter-kingsage/src/forum-village-fix.js",
        "packages/adapter-kingsage/src/troop-points.js",
        "packages/adapter-kingsage/src/settlement-navigator.js",
        "packages/adapter-kingsage/src/silent-spy-sender.js",
        "packages/adapter-kingsage/src/intel-system.js",
        "packages/adapter-kingsage/src/battle-mode.js",
        "packages/adapter-kingsage/src/auto-rename-attacks.js",
        "packages/adapter-kingsage/src/full-army-calc.js",
        "packages/adapter-kingsage/src/attacks-flag-banner.js",
        "packages/adapter-kingsage/src/attack-planner.js",
        "packages/adapter-kingsage/src/bob-the-builder.js",
    ],

    // ── 3. Features ────────────────────────────────────────────────
    // Note: bob-the-builder has three files and needs structure +
    // translations loaded BEFORE the main index.js.
    features: [
        "packages/features/market-presets/domain.js",
        "packages/features/market-presets/editor.js",
        "packages/features/market-presets/index.js",

        "packages/features/research-all/index.js",
        "packages/features/market-accept-total/index.js",
        "packages/features/resource-warning/index.js",
        "packages/features/default-tab/index.js",
        "packages/features/quick-notes/index.js",
        "packages/features/group-membership/index.js",
        "packages/features/forum-village-fix/index.js",
        "packages/features/troop-points/index.js",
        "packages/features/settlement-navigator/index.js",
        "packages/features/silent-spy-sender/index.js",
        "packages/features/intel-system/index.js",
        "packages/features/battle-mode/index.js",
        "packages/features/auto-rename-attacks/index.js",
        "packages/features/full-army-calc/index.js",
        "packages/features/attacks-flag-banner/index.js",
        "packages/features/attack-planner/index.js",

        // Bob the Builder — order matters
        "packages/features/bob-the-builder/structure.js",
        "packages/features/bob-the-builder/translations.js",
        "packages/features/bob-the-builder/index.js",
    ],

    // ── 4. Modules ─────────────────────────────────────────────────
    modules: [
        "packages/modules/market-presets.js",
        "packages/modules/research-all.js",
        "packages/modules/market-accept-total.js",
        "packages/modules/resource-warning.js",
        "packages/modules/default-tab.js",
        "packages/modules/quick-notes.js",
        "packages/modules/group-membership.js",
        "packages/modules/forum-village-fix.js",
        "packages/modules/trooppoints-calc.js",
        "packages/modules/settlement-navigator.js",
        "packages/modules/silent-spy-sender.js",
        "packages/modules/intel-system.js",
        "packages/modules/battle-mode.js",
        "packages/modules/auto-rename-attacks.js",
        "packages/modules/full-army-calc.js",
        "packages/modules/attacks-flag-banner.js",
        "packages/modules/attack-planner.js",
        "packages/modules/bob-the-builder.js",
    ],

    // ── 5. The "main" source ───────────────────────────────────────
    // This is everything that ISN'T a core/adapter/feature/module:
    // CSS, Tower, BookShell, UI chapters, Router, Boot.
    // Pre-split it lives in src/main-body.js.
    main: [
        "src/main-body.js",
    ],
};
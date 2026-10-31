// build/manifest.js
"use strict";

/**
 * Single source of truth for build order.
 *
 * Invariants enforced by build/build.js#assertManifest:
 *   - `bootstrap` runs first, inside the outer IIFE, before any file.
 *   - `core[0]` MUST be seed.js
 *   - `core[last]` MUST be modules.js
 *   - `main[last]` MUST be boot.js
 */
const { version } = require("../package.json");

module.exports = {
    version,

    bootstrap: `
    const __SEED_NS__ = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    __SEED_NS__.VERSION = ${JSON.stringify(version)};`,

    core: [
        "core/src/seed.js",
        "core/src/semaphore.js",
        "core/src/identity.js",
        "core/src/storage.js",
        "core/src/entity-sync.js",
        "core/src/sync-service.js",
        "core/src/sync-scheduler.js",
        "core/src/context.js",
        "core/src/modules.js",
    ],

    adapters: [
        "packages/header-links/header-links-adapter.js",
        "packages/market-presets/market-presets-adapter.js",
        "packages/barracks-research/barracks-research-adapter.js",
        "packages/market-accept-total/market-accept-adapter.js",
        "packages/resource-warning/resource-warning-adapter.js",
        "packages/group-membership/group-membership-adapter.js",
        "packages/forum-village-fix/forum-village-fix-adapter.js",
        "packages/quick-notes/quick-notes-adapter-village.js",
        "packages/quick-notes/quick-notes-adapter-map.js",
        "packages/troop-points/troop-points-adapter.js",
        "packages/settlement-navigator/settlement-navigator-adapter.js",
        "packages/silent-spy-sender/silent-spy-sender-adapter.js",
        "packages/intel-system/intel-system-adapter.js",
        "packages/intel-archive/intel-archive-adapter.js",
        "packages/battle-mode/battle-mode-adapter.js",
        "packages/auto-rename-attacks/auto-rename-attacks-adapter.js",
        "packages/full-army-calc/full-army-calc-adapter.js",
        "packages/attacks-flag-banner/attacks-flag-banner-adapter.js",
        "packages/attack-planner/attack-planner-adapter.js",
        "packages/bob-the-builder/bob-the-builder-adapter.js",
        "packages/blueprints/blueprint-adapter.js",
        "packages/local-aliases/local-aliases-adapter.js",
        "packages/copy-coordinates/copy-coordinates-adapter.js",
        "packages/alliance-coordinates/alliance-coordinates-adapter.js",
        "packages/attack-spam/attack-spam-adapter.js",
        "packages/message-center-pro/message-center-pro-adapter.js",
        "packages/arrival-time/arrival-time-adapter.js",
    ],

    features: [
        "packages/market-presets/market-presets-domain.js",
        "packages/market-presets/market-presets-editor.js",
        "packages/market-presets/market-presets-feature.js",
        "packages/research-all/research-all-feature.js",
        "packages/market-accept-total/market-accept-total-feature.js",
        "packages/resource-warning/resource-warning-feature.js",
        "packages/default-tab/default-tab-feature.js",
        "packages/quick-notes/quick-notes-feature.js",
        "packages/group-membership/group-membership-feature.js",
        "packages/forum-village-fix/forum-village-fix-features.js",
        "packages/troop-points/troop-points-feature.js",
        "packages/settlement-navigator/settlement-navigator-feature.js",
        "packages/silent-spy-sender/silent-spy-sender-feature.js",
        "packages/intel-system/intel-system-feature.js",
        "packages/intel-archive/intel-archive-store.js",
        "packages/intel-archive/intel-archive-feature.js",
        "packages/battle-mode/battle-mode-feature.js",
        "packages/auto-rename-attacks/auto-rename-attacks-feature.js",
        "packages/full-army-calc/full-army-calc-feature.js",
        "packages/attacks-flag-banner/attacks-flag-banner-feature.js",
        "packages/attack-planner/attack-planner-feature.js",
        "packages/bob-the-builder/bob-the-builder-structure.js",
        "packages/bob-the-builder/bob-the-builder-translations.js",
        "packages/bob-the-builder/bob-the-builder-feature.js",
        "packages/bob-the-builder/bob-the-builder-global-feature.js",
        "packages/blueprints/blueprint-feature.js",
        "packages/local-aliases/local-aliases-feature.js",
        "packages/copy-coordinates/copy-coordinates-feature.js",
        "packages/alliance-coordinates/alliance-coordinates-feature.js",
        "packages/attack-spam/attack-spam-feature.js",
        "packages/message-center-pro/message-center-pro-feature.js",
        "packages/arrival-time/arrival-time-feature.js",
    ],

    modules: [
        "packages/market-presets/market-presets-module.js",
        "packages/research-all/research-all-module.js",
        "packages/market-accept-total/market-accept-total-module.js",
        "packages/resource-warning/resource-warning-module.js",
        "packages/default-tab/default-tab-module.js",
        "packages/quick-notes/quick-notes-module.js",
        "packages/group-membership/group-membership-module.js",
        "packages/forum-village-fix/forum-village-fix-module.js",
        "packages/troop-points/troop-points-module.js",
        "packages/settlement-navigator/settlement-navigator-module.js",
        "packages/silent-spy-sender/silent-spy-sender-module.js",
        "packages/intel-system/intel-system-module.js",
        "packages/intel-archive/intel-archive-module.js",
        "packages/battle-mode/battle-mode-module.js",
        "packages/auto-rename-attacks/auto-rename-attacks-module.js",
        "packages/full-army-calc/full-army-calc-module.js",
        "packages/attacks-flag-banner/attacks-flag-banner-module.js",
        "packages/attack-planner/attack-planner-module.js",
        "packages/bob-the-builder/bob-the-builder-module.js",
        "packages/blueprints/blueprint-module.js",
        "packages/local-aliases/local-aliases-module.js",
        "packages/copy-coordinates/copy-coordinates-module.js",
        "packages/alliance-coordinates/alliance-coordinates-module.js",
        "packages/attack-spam/attack-spam-module.js",
        "packages/message-center-pro/message-center-pro-module.js",
        "packages/arrival-time/arrival-time-module.js",
    ],

    ui: [
        "core/ui/inject.js",
        "core/ui/tower.js",
        "core/ui/ui-core.js",
        "core/ui/book/shell.js",
        "core/ui/book/chapters.js",
        "core/ui/book/chapters/Chapter-1.js",
        "core/ui/book/chapters/Chapter-2.js",
        "core/ui/book/chapters/Chapter-3.js",
        "core/ui/book/chapters/Chapter-4.js",
    ],

    main: [
        "core/router.js",
        "core/boot.js",
    ],

    invariants: {
        groupOrder: ["core", "adapters", "features", "modules", "ui", "main"],

        coreOrder: [
            "core/src/seed.js",
            "core/src/storage.js",
            "core/src/entity-sync.js",
            "core/src/sync-service.js",
            "core/src/sync-scheduler.js",
            "core/src/context.js",
            "core/src/modules.js",
        ],

        uiOrder: [
            "core/ui/inject.js",
            "core/ui/ui-core.js",
            "core/ui/book/shell.js",
            "core/ui/book/chapters.js",
        ],

        mainLast: "core/boot.js",
        checkExistence: true,
        checkNoDuplicates: true,
        lintTopLevelDeclarations: true,
    },
};
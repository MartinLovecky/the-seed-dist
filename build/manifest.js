// build/manifest.js
"use strict";

/**
 * Single source of truth for build order.
 *
 * Invariants enforced by build/build.js#assertManifest:
 *   - `bootstrap` runs first, inside the outer IIFE, before any file.
 *   - `core[0]` MUST be seed.js  (creates/extends window.__SEED_CORE__).
 *   - `core[last]` MUST be modules.js (depends on everything above).
 *   - `main[last]` MUST be boot.js (depends on everything).
 *
 * Any file in `core`/`adapters`/`features`/`modules`/`ui`/`main`
 * is inlined verbatim (4-space re-indented) into the outer IIFE.
 * Each file is expected to be a self-contained IIFE that mutates
 * `window.__SEED_CORE__` (or reads it), NOT to declare top-level
 * `const`/`let` with names that could collide with a sibling.
 */

module.exports = {
    version: "4.0.0",

    // Inlined by build.js immediately after `"use strict"`.
    // Guarantees `window.__SEED_CORE__` exists before any core file runs,
    // and exposes it as a local `Core` binding for downstream files.
    bootstrap: `
    const __SEED_NS__ = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
`,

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

    // Dependency order. Do NOT alphabetize — attack-planner reads
    // state initialized by full-army-calc and bob-the-builder.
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
        "packages/adapter-kingsage/src/message-center-pro.js",
        "packages/adapter-kingsage/src/arrival-time.js",
        "packages/adapter-kingsage/src/attack-spam.js",
        "packages/adapter-kingsage/src/copy-coordinates.js",
        "packages/adapter-kingsage/src/local-aliases.js",
    ],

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
        "packages/features/copy-coordinates/index.js",
        // Bob the Builder — order matters (structure → translations → index)
        "packages/features/bob-the-builder/structure.js",
        "packages/features/bob-the-builder/translations.js",
        "packages/features/bob-the-builder/index.js",
        "packages/features/message-center-pro/index.js",
        "packages/features/arrival-time/index.js",
        "packages/features/attack-spam/index.js",
        "packages/features/local-aliases/index.js",
    ],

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
        "packages/modules/message-center-pro.js",
        "packages/modules/arrival-time.js",
        "packages/modules/attack-spam.js",
        "packages/modules/copy-coordinates.js",
        "packages/modules/local-aliases.js",
    ],

    ui: [
        "src/ui/styles/index.js",
        "src/ui/inject.js",

        // Core UI primitives
        "src/ui/tower/index.js",
        "src/ui/module-groups.js",
        "src/ui/modules-override.js",
        "src/ui/context.js",

        // BookShell
        "src/ui/book-shell/shell.js",

        // The UI object (core methods only)
        "src/ui/ui-core.js",

        // Chapter constants
        "src/ui/chapters/index.js",

        // Chapter renderers (Object.assign onto UI)
        "src/ui/chapters/modules.js",
        "src/ui/chapters/market-presets.js",
        "src/ui/chapters/bob-builder.js",
        "src/ui/chapters/data-management.js",
        "src/ui/chapters/coming-soon.js",

        // Overrides the placeholder _renderChapter
        "src/ui/ui-chapters-mixin.js",

        // Cross-module event listeners
        "src/events.js",
    ],

    main: [
        "src/router.js",
        "src/boot.js",
    ],

    invariants: {
        // Groups are inlined in this order. build.js already does this;
        // the invariant makes the contract explicit and fails loudly if
        // someone reorders the build script.
        groupOrder: ["core", "adapters", "features", "modules", "ui", "main"],

        coreOrder: [
            "packages/core/src/seed.js",
            "packages/core/src/storage.js",
            "packages/core/src/entity-sync.js",
            "packages/core/src/sync-service.js",
            "packages/core/src/sync-scheduler.js",
            "packages/core/src/modules.js",
        ],

        uiOrder: [
            "src/ui/styles/index.js",
            "src/ui/inject.js",
            "src/ui/ui-core.js",
            "src/ui/chapters/index.js",
            "src/ui/ui-chapters-mixin.js",
        ],

        mainLast: "src/boot.js",
        checkExistence: true,
        checkNoDuplicates: true,
        // Warn if any inlined file declares a top-level `const`/`let`/`class`
        // at column 0 (which would collide with a sibling in the outer IIFE).
        lintTopLevelDeclarations: true,
    },
};
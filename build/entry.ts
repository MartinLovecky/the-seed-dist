// build/entry.ts
//
// The ONE entry point. esbuild walks this file, resolves every import
// (from core/, packages/, and node_modules), and emits a single IIFE.
// The ordering that used to live in manifest.js now lives in this file,
// in plain import statements — which is exactly what core/src/index.ts
// already does for the core group.

// ── Core (bootstrap + SEED + Storage + Modules + registry) ────────
import "../core/src/index";

// ── Adapters (publish onto Core.Adapter.KingAge.*) ────────────────
import "../packages/default-tab/default-tab-adapter";
import "../packages/market-presets/market-presets-adapter";
import "../packages/market-accept-total/market-accept-adapter";
import "../packages/resource-warning/resource-warning-adapter";
import "../packages/group-membership/group-membership-adapter";
import "../packages/forum-village-fix/forum-village-fix-adapter";
import "../packages/quick-notes/quick-notes-adapter-village";
import "../packages/quick-notes/quick-notes-adapter-map";
import "../packages/troop-points/troop-points-adapter";
import "../packages/settlement-navigator/settlement-navigator-adapter";
import "../packages/silent-spy-sender/silent-spy-sender-adapter";
import "../packages/intel-system/intel-system-adapter";
import "../packages/intel-archive/intel-archive-adapter";
import "../packages/battle-mode/battle-mode-adapter";
import "../packages/auto-rename-attacks/auto-rename-attacks-adapter";
import "../packages/full-army-calc/full-army-calc-adapter";
import "../packages/attacks-flag-banner/attacks-flag-banner-adapter";
import "../packages/attack-planner/attack-planner-adapter";
import "../packages/bob-the-builder/bob-the-builder-adapter";
import "../packages/blueprints/blueprint-adapter";
import "../packages/local-aliases/local-aliases-adapter";
import "../packages/copy-coordinates/copy-coordinates-adapter";
import "../packages/alliance-coordinates/alliance-coordinates-adapter";
import "../packages/attack-spam/attack-spam-adapter";
import "../packages/message-center-pro/message-center-pro-adapter";
import "../packages/arrival-time/arrival-time-adapter";
import "../packages/research-all/research-all-adapter";
import "../packages/resource-transports/resource-transports-adapter";

// ── Features (publish onto Core.Features.*) ───────────────────────
import "../packages/market-presets/market-presets-domain";
import "../packages/market-presets/market-presets-editor";
import "../packages/market-presets/market-presets-feature";
import "../packages/research-all/research-all-feature";
import "../packages/market-accept-total/market-accept-total-feature";
import "../packages/resource-warning/resource-warning-feature";
import "../packages/default-tab/default-tab-feature";
import "../packages/quick-notes/quick-notes-feature";
import "../packages/group-membership/group-membership-feature";
import "../packages/forum-village-fix/forum-village-fix-feature";
import "../packages/troop-points/troop-points-feature";
import "../packages/settlement-navigator/settlement-navigator-feature";
import "../packages/silent-spy-sender/silent-spy-sender-feature";
import "../packages/intel-system/intel-system-feature";
import "../packages/intel-archive/intel-archive-store";
import "../packages/intel-archive/intel-archive-feature";
import "../packages/battle-mode/battle-mode-feature";
import "../packages/auto-rename-attacks/auto-rename-attacks-feature";
import "../packages/full-army-calc/full-army-calc-feature";
import "../packages/attacks-flag-banner/attacks-flag-banner-feature";
import "../packages/attack-planner/attack-planner-feature";
import "../packages/bob-the-builder/bob-the-builder-structure";
import "../packages/bob-the-builder/bob-the-builder-translations";
import "../packages/bob-the-builder/bob-the-builder-feature";
import "../packages/blueprints/blueprint-schema";
import "../packages/blueprints/blueprint-feature";
import "../packages/local-aliases/local-aliases-feature";
import "../packages/copy-coordinates/copy-coordinates-feature";
import "../packages/alliance-coordinates/alliance-coordinates-feature";
import "../packages/attack-spam/attack-spam-feature";
import "../packages/message-center-pro/message-center-pro-feature";
import "../packages/arrival-time/arrival-time-feature";
import "../packages/resource-transports/resource-transports-feature";

// ── Modules (register into Modules.registry) ──────────────────────
import "../packages/market-presets/market-presets-module";
import "../packages/research-all/research-all-module";
import "../packages/market-accept-total/market-accept-total-module";
import "../packages/resource-warning/resource-warning-module";
import "../packages/default-tab/default-tab-module";
import "../packages/quick-notes/quick-notes-module";
import "../packages/group-membership/group-membership-module";
import "../packages/forum-village-fix/forum-village-fix-module";
import "../packages/troop-points/troop-points-module";
import "../packages/settlement-navigator/settlement-navigator-module";
import "../packages/silent-spy-sender/silent-spy-sender-module";
import "../packages/intel-system/intel-system-module";
import "../packages/intel-archive/intel-archive-module";
import "../packages/battle-mode/battle-mode-module";
import "../packages/auto-rename-attacks/auto-rename-attacks-module";
import "../packages/full-army-calc/full-army-calc-module";
import "../packages/attacks-flag-banner/attacks-flag-banner-module";
import "../packages/attack-planner/attack-planner-module";
import "../packages/bob-the-builder/bob-the-builder-module";
import "../packages/blueprints/blueprint-module";
import "../packages/local-aliases/local-aliases-module";
import "../packages/copy-coordinates/copy-coordinates-module";
import "../packages/alliance-coordinates/alliance-coordinates-module";
import "../packages/attack-spam/attack-spam-module";
import "../packages/message-center-pro/message-center-pro-module";
import "../packages/arrival-time/arrival-time-module";
import "../packages/resource-transports/resource-transports-module";


// ── UI (Tower, panel, book) ───────────────────────────────────────
import "../core/ui/inject";
import "../core/ui/tower";
import "../core/ui/ui-core";
import "../core/ui/book/shell";
import "../core/ui/book/chapters";
import "../core/ui/book/chapters/Chapter-1-modules";
import "../core/ui/book/chapters/Chapter-2-preset";
import "../core/ui/book/chapters/Chapter-3-bob";
import "../core/ui/book/chapters/Chapter-4-language";
import "../core/ui/book/chapters/Chapter-5-data";

// ── Main (Router + boot) ──────────────────────────────────────────
import "../core/router";
import "../core/boot";
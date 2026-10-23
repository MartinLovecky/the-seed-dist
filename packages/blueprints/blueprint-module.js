// packages/modules/blueprint-module.js
"use strict";

let _blueprintFeature = null;

Modules.register({
    id: "blueprint",
    title: "Blueprint",
    group: "other",
    description: "Save building recipes; reuse them later in Bob the Builder.",
    defaultEnabled: false,

    // NOTE: no static .tower here on purpose.
    // The Tower button must only exist on s=build_main, so we register/unregister
    // manually inside run() based on the current route. (Modules.runAll would
    // otherwise register it unconditionally when the module is enabled.)

    run(ctx) {
        if (!_blueprintFeature) {
            const adapter = Core.Adapter
                && Core.Adapter.KingAge
                && Core.Adapter.KingAge.blueprint;
            if (!adapter) {
                console.error("[Blueprint] adapter not loaded — aborting init");
                return;
            }
            if (typeof Core.Features.createBlueprintFeature !== "function") {
                console.error("[Blueprint] feature factory not loaded — aborting init");
                return;
            }
            _blueprintFeature = Core.Features.createBlueprintFeature({
                adapter,
                storage: Storage,
                modules: Modules,
            });
            window.__SEED_BP_FEATURE = _blueprintFeature;
        }

        const onBuildPage = ctx && ctx.s === "build_main";
        const towerDef = {
            side: "left",
            label: "Blueprint",
            icon: "🏗",
            onClick() { _blueprintFeature && _blueprintFeature.togglePanel(); },
        };

        if (onBuildPage) {
            Tower.register(towerDef);
            _blueprintFeature.tick(ctx);
        } else {
            Tower.unregister(towerDef.label, towerDef.side);
        }
    },

    onDisable() {
        delete window.__SEED_BP_FEATURE;
        Tower.unregister("Blueprint", "left");
        if (_blueprintFeature) {
            try { _blueprintFeature.destroy(); } catch (e) {
                console.warn("[Blueprint] destroy failed:", e);
            }
            _blueprintFeature = null;
        }
    },
});
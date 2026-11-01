// packages/blueprints/blueprint-module.js
"use strict";

let _blueprintFeature = null;

Modules.register({
    id: "blueprint",
    title: "Blueprint",
    group: "other",
    description: "Save building recipes; reuse them later in Bob the Builder.",
    defaultEnabled: false,

    sync: {
        entity: "blueprint",
        keys: ["blueprint.blueprints", "blueprint.activeId", "blueprint.captureOn"],
        keyOf: bp => String(bp?.id || ""),

        collect() {
            const all = window.__SEED_BP_FEATURE?.loadAll?.() || {};
            // loadAll() už vrací validní klony (viz feature.loadAll)
            return Object.values(all).filter(bp => {
                if (!bp || !bp.id) return false;
                if (!Array.isArray(bp.steps)) {
                    Core.SEED.warn(`[Blueprint] sync.collect: ${bp.id} has non-array steps, skipping`);
                    return false;
                }
                return true;
            });
        },

        apply(items) {
            const feature = window.__SEED_BP_FEATURE;
            if (!feature || !Array.isArray(items)) return;

            // Sloučíme s aktuálním stavem; feature._replaceAll si normalizuje.
            const cur = feature.loadAll() || {};
            for (const incoming of items) {
                if (!incoming || !incoming.id) continue;
                cur[incoming.id] = {
                    ...cur[incoming.id],
                    ...incoming,
                    updatedAt: Date.now(),
                };
            }
            feature._replaceAll?.(cur);
        },

        onFullPull(items) {
            const feature = window.__SEED_BP_FEATURE;
            if (!feature || !Array.isArray(items)) return;

            const map = {};
            for (const incoming of items) {
                if (!incoming || !incoming.id) continue;
                map[incoming.id] = incoming;
            }
            feature._replaceAll?.(map);
        },
    },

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
            if (!Core.Features.BlueprintSchema) {
                console.error("[Blueprint] BlueprintSchema not loaded — aborting init");
                return;
            }

            _blueprintFeature = Core.Features.createBlueprintFeature({
                adapter,
                storage: Storage,
                modules: Modules,
            });
            window.__SEED_BP_FEATURE = _blueprintFeature;

            // Dev self-check
            if (window.__SEED_DEV__) {
                _blueprintFeature._selfCheck();
            }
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
        try {
            const cursors = Storage.get("sync.entityCursors", {}) || {};
            if (cursors.blueprint !== undefined) {
                delete cursors.blueprint;
                Storage.set("sync.entityCursors", cursors);
            }
        } catch { }
        if (_blueprintFeature) {
            try { _blueprintFeature.destroy(); } catch (e) {
                console.warn("[Blueprint] destroy failed:", e);
            }
            _blueprintFeature = null;
        }
    },
});
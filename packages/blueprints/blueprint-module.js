// packages/modules/blueprint-module.js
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
        keyOf: bp => String(bp.id || ""),
        collect() {
            const all = window.__SEED_BP_FEATURE?.loadAll?.() || {};
            return Object.values(all).map(bp => ({
                id: bp.id,
                name: bp.name,
                notes: bp.notes || "",
                steps: bp.steps || [],
            }));
        },
        apply(items) {
            const feature = window.__SEED_BP_FEATURE;
            if (!feature || !Array.isArray(items)) return;
            const cur = feature.loadAll() || {};
            for (const bp of items) {
                if (!bp || !bp.id) continue;
                cur[bp.id] = {
                    id: bp.id,
                    name: bp.name || "Blueprint",
                    notes: bp.notes || "",
                    steps: Array.isArray(bp.steps) ? bp.steps : [],
                    createdAt: bp.createdAt || cur[bp.id]?.createdAt || Date.now(),
                    updatedAt: Date.now(),
                };
            }
            feature._replaceAll?.(cur);
        },
        onFullPull(items) {
            const feature = window.__SEED_BP_FEATURE;
            if (!feature || !Array.isArray(items)) return;
            const map = {};
            for (const bp of items) {
                if (!bp || !bp.id) continue;
                map[bp.id] = {
                    id: bp.id,
                    name: bp.name || "Blueprint",
                    notes: bp.notes || "",
                    steps: Array.isArray(bp.steps) ? bp.steps : [],
                    createdAt: bp.createdAt || Date.now(),
                    updatedAt: bp.updatedAt || Date.now(),
                };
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
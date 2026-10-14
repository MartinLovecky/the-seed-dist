"use strict";

// Override the core registry's runAll to add Tower button sync
// (a UI concern, not core).
Modules.runAll = function (ctx) {
    for (const mod of this.registry.values()) {
        if (mod.tower) {
            if (this.isEnabled(mod.id)) Tower.register(mod.tower);
            else Tower.unregister(mod.tower.label, mod.tower.side);
        }
        if (!this.isEnabled(mod.id)) continue;
        if (typeof mod.when === "function" && !mod.when(ctx)) continue;
        try { mod.run?.(ctx); } catch (err) {
            SEED.error(`Module "${mod.id}" run failed`, err);
        }
    }
};
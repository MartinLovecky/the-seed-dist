// packages/blueprints/blueprint-module.ts
import type { BlueprintAdapter, BlueprintFeature, BlueprintMap } from "./blueprint-types";
import { createI18n } from "../../core/src/i18n";
import { i18nTable } from "./blueprint-i18n";
import { getFeaturesReg } from "../../core/src/registry";

let _blueprintFeature: BlueprintFeature | null = null;

const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

// ── i18n ──────────────────────────────────────────────────────────
// Created once at module load; language persists via Storage key
// "blueprint.lang" under the current SEED namespace.
const i18n = createI18n("blueprint", i18nTable);
getFeaturesReg().blueprintI18n = i18n;

if (Core.Modules) {
    Core.Modules.register({
        id: "blueprint",
        title: "Blueprint",
        group: "other",
        description: "Save building recipes; reuse them later in Bob the Builder.",
        defaultEnabled: false,

        // Sync extension — typed loosely; sync infra lives elsewhere
        ...({
            sync: {
                entity: "blueprint",
                keys: ["blueprint.blueprints", "blueprint.activeId", "blueprint.captureOn"],
                keyOf: (bp: { id?: string }) => String(bp?.id || ""),

                collect() {
                    const all = (window as any).__SEED_BP_FEATURE?.loadAll?.() as BlueprintMap | undefined || {};
                    return Object.values(all).filter(bp => {
                        if (!bp || !bp.id) return false;
                        if (!Array.isArray(bp.steps)) {
                            Core.SEED?.warn(`[Blueprint] sync.collect: ${bp.id} has non-array steps, skipping`);
                            return false;
                        }
                        return true;
                    });
                },

                apply(items: unknown[]) {
                    const feature = (window as any).__SEED_BP_FEATURE as BlueprintFeature | undefined;
                    if (!feature || !Array.isArray(items)) return;

                    const cur = feature.loadAll() || {};
                    for (const incoming of items as Array<Record<string, unknown>>) {
                        if (!incoming || !incoming.id) continue;
                        const id = String(incoming.id);
                        cur[id] = { ...(cur[id] || {} as any), ...incoming, updatedAt: Date.now() } as any;
                    }
                    feature._replaceAll(cur);
                },

                onFullPull(items: unknown[]) {
                    const feature = (window as any).__SEED_BP_FEATURE as BlueprintFeature | undefined;
                    if (!feature || !Array.isArray(items)) return;

                    const map: BlueprintMap = {};
                    for (const incoming of items as Array<Record<string, unknown>>) {
                        if (!incoming || !incoming.id) continue;
                        map[String(incoming.id)] = incoming as any;
                    }
                    feature._replaceAll(map);
                },
            },
        } as any),

        run(ctx: unknown) {
            if (!_blueprintFeature) {
                const adapter = Core.Adapter?.KingAge?.blueprint as BlueprintAdapter | undefined;
                if (!adapter) {
                    console.error("[Blueprint] adapter not loaded — aborting init");
                    return;
                }
                if (typeof Core.Features?.createBlueprintFeature !== "function") {
                    console.error("[Blueprint] feature factory not loaded — aborting init");
                    return;
                }
                if (!Core.Features.BlueprintSchema) {
                    console.error("[Blueprint] BlueprintSchema not loaded — aborting init");
                    return;
                }

                const feature = (Core.Features.createBlueprintFeature)({
                    adapter,
                    storage: Core.Storage!,
                    modules: Core.Modules!,
                }) as BlueprintFeature;
                _blueprintFeature = feature;
                (window as any).__SEED_BP_FEATURE = feature;

                if ((window as any).__SEED_DEV__) {
                    feature._selfCheck();
                }
            }

            // Narrow the type for the rest of the function.
            const feature = _blueprintFeature;
            if (!feature) return;

            const c = ctx as { s?: string };
            const onBuildPage = c && c.s === "build_main";
            const towerDef = {
                side: "left",
                label: "Blueprint",
                icon: "🏗",
                onClick() { feature.togglePanel(); },
            };

            const Tower = Core.Tower as
                | { register(def: typeof towerDef): void; unregister(label: string, side: string): void }
                | undefined;

            if (onBuildPage) {
                Tower?.register(towerDef);
                feature.tick(c);
            } else {
                Tower?.unregister(towerDef.label, towerDef.side);
            }
        },

        onDisable() {
            delete (window as any).__SEED_BP_FEATURE;
            (Core.Tower as any)?.unregister("Blueprint", "left");

            try {
                // StorageApi has only get/set — use those directly with a typed generic.
                const cursors = Core.Storage!.get<Record<string, unknown>>("sync.entityCursors", {});
                if (cursors.blueprint !== undefined) {
                    delete cursors.blueprint;
                    Core.Storage!.set("sync.entityCursors", cursors);
                }
            } catch { /* ignore */ }

            if (_blueprintFeature) {
                try { _blueprintFeature.destroy(); }
                catch (e) { console.warn("[Blueprint] destroy failed:", e); }
                _blueprintFeature = null;
            }
        },
    });
}
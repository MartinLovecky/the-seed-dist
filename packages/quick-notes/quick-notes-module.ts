// packages/quick-notes/quick-notes-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type {
    QuickNotesVillageAdapter,
} from "./quick-notes-adapter-village";
import type {
    QuickNotesMapAdapter,
} from "./quick-notes-adapter-map";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type QuickNotesFeature = ReturnType<
    NonNullable<typeof Core.Features>["createQuickNotesFeature"]
>;

let feature: QuickNotesFeature | null = null;

const def: ModuleDefinition = {
    id: "quick-notes",
    title: "Quick Notes",
    group: "other",
    description: "Player notes are shared across all of a player's villages.",
    defaultEnabled: false,

    when(ctx: unknown): boolean {
        const c = ctx as { s: string };
        return c.s === "info_village" || c.s === "map";
    },

    run(ctx: unknown): void {
        if (!feature) {
            const villageAdapter: QuickNotesVillageAdapter =
                Core.Adapter!.KingAge.quickNotesVillage;
            const mapAdapter: QuickNotesMapAdapter =
                Core.Adapter!.KingAge.quickNotesMap;

            feature = Core.Features!.createQuickNotesFeature({
                villageAdapter,
                mapAdapter,
            });
        }
        feature.tick(ctx);
    },

    onDisable(): void {
        if (feature) {
            feature.destroy();
            feature = null;
        }
    },
};

Core.Modules!.register(def);
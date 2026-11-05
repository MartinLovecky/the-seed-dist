// packages/battle-mode/battle-mode-module.ts
export {};

import type { ModuleDefinition } from "../../core/src/modules";
import type { BattleModeAdapter } from "./battle-mode-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type BattleModeFeature = ReturnType<
    NonNullable<typeof Core.Features>["createBattleModeFeature"]
>;

let feature: BattleModeFeature | null = null;

function getOrCreate(): BattleModeFeature {
    if (feature) return feature;

    const adapter: BattleModeAdapter = Core.Adapter!.KingAge.battleMode;

    feature = Core.Features!.createBattleModeFeature({
        adapter,
        fetchImpl: fetch,
    });
    return feature;
}

const def: ModuleDefinition = {
    id: "battle-mode",
    title: "Battle Mode",
    group: "standard",
    description:
        "Rename all settlements to a decoy. Real names stay visible locally " +
        "as aliases. Requires Local Aliases to be enabled.",
    defaultEnabled: false,

    tower: {
        side: "left",
        label: "Battle",
        icon: "⚔",
        onClick() {
            getOrCreate().togglePanel();
        },
    },

    run(ctx: unknown): void {
        getOrCreate().tick(ctx);
    },

    onDisable(): void {
        if (feature) {
            feature.destroy();
            feature = null;
        }
    },
};

Core.Modules!.register(def);
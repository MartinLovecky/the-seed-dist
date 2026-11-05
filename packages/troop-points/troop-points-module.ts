// packages/troop-points/troop-points-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { TroopPointsAdapter } from "./troop-points-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type TroopPointsFeature = ReturnType<
    NonNullable<typeof Core.Features>["createTroopPointsFeature"]
>;

let feature: TroopPointsFeature | null = null;

const def: ModuleDefinition = {
    id: "trooppoints-calc",
    title: "Trooppoints Calculation",
    group: "combat",
    description: "Trooppoints calculation.",
    defaultEnabled: true,

    when(ctx: unknown): boolean {
        const c = ctx as { s: string };
        return c.s === "info_player" || c.s === "info_ally";
    },

    run(ctx: unknown): void {
        if (!feature) {
            const adapter: TroopPointsAdapter =
                Core.Adapter!.KingAge.troopPoints;

            feature = Core.Features!.createTroopPointsFeature({
                adapter,
                semaphoreCls: Core.Semaphore!,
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
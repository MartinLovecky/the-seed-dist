// packages/settlement-navigator/settlement-navigator-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { SettlementNavigatorAdapter } from "./settlement-navigator-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type SettlementNavigatorFeature = ReturnType<
    NonNullable<typeof Core.Features>["createSettlementNavigatorFeature"]
>;

let feature: SettlementNavigatorFeature | null = null;

const def: ModuleDefinition = {
    id: "settlement-navigator",
    title: "Settlement Navigator",
    group: "standard",
    description: "Prev/next settlement navigation bar",
    defaultEnabled: true,

    run(ctx: unknown): void {
        if (!feature) {
            const adapter: SettlementNavigatorAdapter =
                Core.Adapter!.KingAge.settlementNavigator;

            feature = Core.Features!.createSettlementNavigatorFeature({ adapter });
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
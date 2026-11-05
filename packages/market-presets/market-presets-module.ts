// packages/market-presets/market-presets-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { MarketPresetsAdapter } from "./market-presets-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type MarketPresetsFeature = ReturnType<
    NonNullable<typeof Core.Features>["createMarketPresetsFeature"]
>;

let feature: MarketPresetsFeature | null = null;

const def: ModuleDefinition = {
    id: "market-presets",
    title: "Market Presets (in-game)",
    group: "other",
    description: "One-click market presets. Editor is in Chapter II.",
    defaultEnabled: true,

    when(ctx: unknown): boolean {
        const c = ctx as { s: string };
        return c.s === "build_market";
    },

    run(): void {
        if (!feature) {
            const adapter: MarketPresetsAdapter =
                Core.Adapter!.KingAge.market;

            feature = Core.Features!.createMarketPresetsFeature({ adapter });
        }
        feature.tick();
    },

    onDisable(): void {
        if (feature) {
            feature.destroy();
            feature = null;
        }
    },
};

Core.Modules!.register(def);
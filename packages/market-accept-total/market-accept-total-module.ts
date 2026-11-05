// packages/market-accept-total/market-accept-total-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { MarketAcceptAdapter } from "./market-accept-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type MarketAcceptTotalFeature = ReturnType<
    NonNullable<typeof Core.Features>["createMarketAcceptTotalFeature"]
>;

let feature: MarketAcceptTotalFeature | null = null;

const def: ModuleDefinition = {
    id: "market-accept-total",
    title: "Market Accept Totals",
    group: "other",
    description: "Displays totals on the market accept page.",
    defaultEnabled: false,

    when(ctx: unknown): boolean {
        const c = ctx as { s: string; m: string };
        return c.s === "build_market" && c.m === "accept";
    },

    run(): void {
        if (!feature) {
            const adapter: MarketAcceptAdapter =
                Core.Adapter!.KingAge.marketAccept;

            feature = Core.Features!.createMarketAcceptTotalFeature({ adapter });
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
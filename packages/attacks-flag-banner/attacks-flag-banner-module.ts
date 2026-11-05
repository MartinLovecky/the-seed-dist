// packages/attacks-flag-banner/attacks-flag-banner-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { AttacksFlagBannerAdapter } from "./attacks-flag-banner-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type AttacksFlagBannerFeature = ReturnType<
    NonNullable<typeof Core.Features>["createAttacksFlagBannerFeature"]
>;

let feature: AttacksFlagBannerFeature | null = null;

const def: ModuleDefinition = {
    id: "attacks-flag-banner",
    title: "Banner",
    group: "combat",
    description: "Full KES‑style attack banner",
    defaultEnabled: true,

    when(ctx: unknown): boolean {
        const c = ctx as { s: string; m: string };
        return (
            (c.s === "ally" && c.m === "attacks") ||
            (c.s === "tools" && c.m === "runtime_calculator")
        );
    },

    run(ctx: unknown): void {
        if (!feature) {
            const adapter: AttacksFlagBannerAdapter =
                Core.Adapter!.KingAge.attacksFlagBanner;

            feature = Core.Features!.createAttacksFlagBannerFeature({
                adapter,
                fetchImpl: fetch,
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
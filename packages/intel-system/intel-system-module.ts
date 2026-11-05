// packages/intel-system/intel-system-module.ts
export {};

import type { ModuleDefinition } from "../../core/src/modules";
import type { IntelSystemAdapter } from "./intel-system-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type IntelSystemFeature = ReturnType<
    NonNullable<typeof Core.Features>["createIntelSystemFeature"]
>;

let feature: IntelSystemFeature | null = null;

const def: ModuleDefinition = {
    id: "intel-system",
    title: "Intel System",
    group: "map",
    description: "Spy report capture + map overlay with enemy tags.",
    defaultEnabled: true,

    run(ctx: unknown): void {
        if (!feature) {
            const adapter: IntelSystemAdapter =
                Core.Adapter!.KingAge.intelSystem;

            feature = Core.Features!.createIntelSystemFeature({ adapter });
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
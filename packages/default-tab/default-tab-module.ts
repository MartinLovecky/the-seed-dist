// packages/default-tab/default-tab-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { DefaultTabAdapter } from "./default-tab-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type DefaultTabFeature = ReturnType<
    NonNullable<typeof Core.Features>["createDefaultTabFeature"]
>;

let feature: DefaultTabFeature | null = null;

const def: ModuleDefinition = {
    id: "default-tab",
    title: "Default Tab",
    group: "standard",
    description: "Forces the Overviews link to open the Production tab (m=2)",
    defaultEnabled: true,

    run(): void {
        if (!feature) {
            const adapter: DefaultTabAdapter =
                Core.Adapter!.KingAge.defaultTab;

            feature = Core.Features!.createDefaultTabFeature({ adapter });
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
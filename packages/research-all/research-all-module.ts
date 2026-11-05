// packages/research-all/research-all-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { ResearchAllAdapter } from "./research-all-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type ResearchAllFeature = ReturnType<
    NonNullable<typeof Core.Features>["createResearchAllFeature"]
>;

let feature: ResearchAllFeature | null = null;

const def: ModuleDefinition = {
    id: "research-all",
    title: "Research All",
    group: "other",
    description: "Adds a 'Research All' button to the barracks",
    defaultEnabled: true,

    when(ctx: unknown): boolean {
        const c = ctx as { s: string; m: string };
        return c.s === "build_barracks" && c.m === "research";
    },

    run(): void {
        if (!feature) {
            const adapter: ResearchAllAdapter =
                Core.Adapter!.KingAge.researchAll;

            feature = Core.Features!.createResearchAllFeature({ adapter });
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
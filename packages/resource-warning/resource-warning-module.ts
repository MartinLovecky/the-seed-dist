// packages/resource-warning/resource-warning-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { ResourceWarningAdapter } from "./resource-warning-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type ResourceWarningFeature = ReturnType<
    NonNullable<typeof Core.Features>["createResourceWarningFeature"]
>;

let feature: ResourceWarningFeature | null = null;

const def: ModuleDefinition = {
    id: "resourceWarning",
    title: "Resource Warning",
    group: "other",
    description: "Highlights resource warehouse capacity.",
    defaultEnabled: true,

    when(ctx: unknown): boolean {
        const c = ctx as { s: string; m: string };
        return c.s === "overview_villages" && c.m === "2";
    },

    run(): void {
        if (!feature) {
            const adapter: ResourceWarningAdapter =
                Core.Adapter!.KingAge.resourceWarning;

            feature = Core.Features!.createResourceWarningFeature({ adapter });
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
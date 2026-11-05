// packages/copy-coordinates/copy-coordinates-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { CoordCopyAdapter } from "./copy-coordinates-adapter";
import type { ModulesGate } from "./copy-coordinates-feature";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type CoordCopyFeature = ReturnType<
    NonNullable<typeof Core.Features>["createCoordCopyFeature"]
>;

let feature: CoordCopyFeature | null = null;

const def: ModuleDefinition = {
    id: "coordCopy",
    title: "Copy Coordinates",
    group: "other",
    description: "Adds a copy icon after every coordinate on game pages",
    defaultEnabled: true,

    run(ctx: unknown): void {
        if (!feature) {
            const adapter: CoordCopyAdapter =
                Core.Adapter!.KingAge.coordCopy;

            const modules: ModulesGate = Core.Modules!;

            feature = Core.Features!.createCoordCopyFeature({ adapter, modules });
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
// packages/local-aliases/local-aliases-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { LocalAliasesAdapter } from "./local-aliases-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type LocalAliasesFeature = ReturnType<
    NonNullable<typeof Core.Features>["createLocalAliasesFeature"]
>;

let feature: LocalAliasesFeature | null = null;

const def: ModuleDefinition = {
    id: "localAliases",
    title: "Local Aliases",
    group: "standard",
    description: "Give your villages custom nicknames",
    defaultEnabled: true,

    tower: {
        side: "right",
        label: "Aliases",
        icon: "📝",
        onClick() {
            if (feature) feature.togglePanel();
        },
    },

    run(ctx: unknown): void {
        if (!feature) {
            const adapter: LocalAliasesAdapter =
                Core.Adapter!.KingAge.localAliases;

            feature = Core.Features!.createLocalAliasesFeature({ adapter });
        }
        feature.tick(ctx);
    },

    onDisable(): void {
        if (feature) {
            feature.destroy();
            feature = null;
        }
        // Do NOT delete window.__SEED_LocalAliases on disable — other modules
        // may still be reading it during shutdown. The feature's destroy()
        // resets internal state; the API stays valid.
    },
};

Core.Modules!.register(def);
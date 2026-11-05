// packages/attack-spam/attack-spam-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { AttackSpamAdapter } from "./attack-spam-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type AttackSpamFeature = ReturnType<
    NonNullable<typeof Core.Features>["createAttackSpamFeature"]
>;

let feature: AttackSpamFeature | null = null;

const def: ModuleDefinition = {
    id: "attackSpam",
    title: "attackSpam",
    group: "combat",
    description: "Works from ANY page.",
    defaultEnabled: false,

    tower: {
        side: "left",
        label: "Command",
        icon: "⚔",
        onClick: () => {
            if (feature) feature.openToolbox();
        },
    },

    run(ctx: unknown): void {
        if (!feature) {
            const adapter: AttackSpamAdapter =
                Core.Adapter!.KingAge.attackSpam;

            feature = Core.Features!.createAttackSpamFeature({ adapter });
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
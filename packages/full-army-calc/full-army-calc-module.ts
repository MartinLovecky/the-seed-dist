// packages/full-army-calc/full-army-calc-module.ts
export {};

import type { ModuleDefinition } from "../../core/src/modules";
import type { FullArmyCalcAdapter } from "./full-army-calc-adapter";
import { createI18n } from "../../core/src/i18n";
import { i18nTable } from "./full-army-calc-i18n";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type FullArmyCalcFeature = ReturnType<
    NonNullable<typeof Core.Features>["createFullArmyCalcFeature"]
>;

let feature: FullArmyCalcFeature | null = null;

function getOrCreate(): FullArmyCalcFeature {
    if (feature) return feature;

    // Auto-detect language on first visit (before the feature creates its own
    // i18n instance — both instances read/write the same "fullArmyCalc.lang"
    // key in Core.Storage, so this seeds the value).
    const Storage = Core.Storage!;
    const storedLang = Storage.get<string>("fullArmyCalc.lang", "");
    if (!storedLang) {
        const detectedCs = !(document.documentElement.lang || "").startsWith("en");
        const bootstrap = createI18n("fullArmyCalc", i18nTable);
        bootstrap.setLang(detectedCs ? "cs" : "en");
    }

    const adapter: FullArmyCalcAdapter = Core.Adapter!.KingAge.fullArmyCalc;
    feature = Core.Features!.createFullArmyCalcFeature({ adapter });
    return feature;
}

const def: ModuleDefinition = {
    id: "full-army-calc",
    title: "Full Army Calculator",
    group: "combat",
    description: "calculator for points, load capacity, attack, and dynamic defense",
    defaultEnabled: true,

    tower: {
        side: "right",
        label: "Calc",
        icon: "🛡",
        onClick() {
            getOrCreate().toggle();
        },
    },

    run(ctx: unknown): void {
        getOrCreate().tick(ctx);
    },

    onDisable(): void {
        if (feature) {
            feature.destroy();
            feature = null;
        }
    },
};

Core.Modules!.register(def);
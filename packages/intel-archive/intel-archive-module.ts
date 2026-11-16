// packages/intel-archive/intel-archive-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { IntelArchiveAdapter } from "./intel-archive-adapter";
import type { IntelStore } from "./intel-archive-store";
import { createI18n } from "../../core/src/i18n";
import { i18nTable } from "./intel-archive-i18n";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── i18n ──────────────────────────────────────────────────────────
const i18n = createI18n("intel-archive", i18nTable);

// Publish i18n helper for the adapter
const features = getFeaturesReg();
features.intelArchiveI18n = i18n;

// ── Module registration ───────────────────────────────────────────
type IntelArchiveFeature = ReturnType<
    NonNullable<typeof Core.Features>["createIntelArchiveFeature"]
>;

let feature: IntelArchiveFeature | null = null;
let store: IntelStore | null = null;

function getOrCreate(): IntelArchiveFeature | null {
    if (feature) return feature;

    const adapter: IntelArchiveAdapter | undefined =
        Core.Adapter?.KingAge?.intelArchive;
    if (!adapter) {
        Core.SEED?.warn("[IntelArchive] adapter not loaded; feature disabled.");
        return null;
    }
    if (typeof Core.Features?.createIntelStore !== "function") {
        Core.SEED?.warn("[IntelArchive] createIntelStore missing; feature disabled.");
        return null;
    }
    if (typeof Core.Features?.createIntelArchiveFeature !== "function") {
        Core.SEED?.warn("[IntelArchive] createIntelArchiveFeature missing; feature disabled.");
        return null;
    }

    store = Core.Features.createIntelStore();
    feature = Core.Features.createIntelArchiveFeature({ adapter, store });
    return feature;
}

const def: ModuleDefinition = {
    id: "intel-archive",
    title: "Intel Archive",
    group: "map",
    description: "Searchable archive of saved spy reports.",
    defaultEnabled: true,

    tower: {
        side: "left",
        label: "Archive",
        icon: "📚",
        onClick: () => {
            const f = getOrCreate();
            if (f) f.openArchive();
        },
    },

    run(ctx: unknown): void {
        const f = getOrCreate();
        if (!f) return;
        try { f.tick(ctx); } catch (err) {
            Core.SEED?.error("[IntelArchive] tick failed:", err);
        }
    },

    onDisable(): void {
        if (feature) {
            try { feature.destroy(); } catch (err) {
                Core.SEED?.warn("[IntelArchive] destroy failed:", err);
            }
        }
        feature = null;
        store = null;
    },
};

Core.Modules!.register(def);
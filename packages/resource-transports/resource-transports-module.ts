// packages/resource-transports/resource-transports-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import { createI18n } from "../../core/src/i18n";
import { i18nTable } from "./resource-transports-i18n";
import { getFeaturesReg } from "../../core/src/registry";
import type { ResourceTransportsAdapter } from "./resource-transports-types";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

const i18n = createI18n("resource-transports", i18nTable);
getFeaturesReg().resourceTransportsI18n = i18n;

type Feature = ReturnType<
    NonNullable<typeof Core.Features>["createResourceTransportsFeature"]
>;

let _feature: Feature | null = null;

function getOrCreate(): Feature | null {
    if (_feature) return _feature;

    const adapter: ResourceTransportsAdapter | undefined =
        Core.Adapter?.KingAge?.resourceTransports as ResourceTransportsAdapter | undefined;
    if (!adapter) {
        Core.SEED?.warn("[ResourceTransports] adapter not loaded");
        return null;
    }
    if (typeof Core.Features?.createResourceTransportsFeature !== "function") {
        Core.SEED?.warn("[ResourceTransports] feature factory not loaded");
        return null;
    }

    _feature = Core.Features.createResourceTransportsFeature({ adapter, i18n });
    return _feature;
}

const def: ModuleDefinition = {
    id: "resource-transports",
    title: "Resource Transports",
    group: "other",
    description: "Track outgoing resource transports sent via the market.",
    defaultEnabled: true,

    tower: {
        side: "right",
        label: i18n.t("towerLabel"),
        icon: "📦",
        onClick: () => {
            const f = getOrCreate();
            if (f) f.togglePanel();
        },
    },

    run(ctx) {
        const f = getOrCreate();
        if (f) {
            try { f.tick(ctx as any); }
            catch (e) { Core.SEED?.error("[ResourceTransports] tick failed", e); }
        }
    },

    onDisable() {
        if (_feature) {
            try { _feature.destroy(); } catch { /* ignore */ }
            _feature = null;
        }
        (Core.Tower as any)?.unregister(i18n.t("towerLabel"), "left");
    },
};

Core.Modules!.register(def);
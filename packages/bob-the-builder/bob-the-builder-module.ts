// packages/bob-the-builder/bob-the-builder-module.ts
export { };

import type { BobFeature, BobAdapter, BobBuilderStructure } from "./bob-the-builder-types";

let _bobTheBuilderFeature: BobFeature | null = null;

const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

function getAdapter(): BobAdapter | undefined {
    return Core.Adapter?.KingAge?.bobTheBuilder as BobAdapter | undefined;
}

if (Core.Modules) {
    Core.Modules.register({
        id: "bob-the-builder",
        title: "Bob the Builder",
        group: "other",
        description: "Virtual auto-build queue",
        defaultEnabled: true,

        init() {
            if (_bobTheBuilderFeature) return;
            try { Core.Storage?.set?.("bobTheBuilder.panelUserClosed", false); } catch { /* ignore */ }
            const adapter = getAdapter();
            const STRUCTURE = Core.Features?.BobBuilderStructure as BobBuilderStructure | undefined;
            const TRANSLATIONS = Core.Features?.BobBuilderTranslations;

            if (!adapter) {
                console.error("[Bob] adapter not loaded yet — aborting init");
                return;
            }
            if (!STRUCTURE) {
                console.error("[Bob] STRUCTURE not loaded yet — aborting init");
                return;
            }
            if (typeof Core.Features?.createBobTheBuilderFeature !== "function") {
                console.error("[Bob] feature factory not loaded yet — aborting init");
                return;
            }

            let feature: BobFeature;
            try {
                feature = (Core.Features.createBobTheBuilderFeature)({
                    adapter,
                    storage: Core.Storage!,
                    modules: Core.Modules!,
                    translations: TRANSLATIONS || {},
                }) as BobFeature;

                feature.setStructure(STRUCTURE);
            } catch (e) {
                console.error("[Bob] init failed:", e);
                _bobTheBuilderFeature = null;
                return;
            }

            // Publish first, then assign — so re-entrant init() sees a ready state.
            _bobTheBuilderFeature = feature;

            (window as any).__SEED_BobBuilder_Opts = {
                load: feature.loadOptions,
                save: feature.saveOptions,
                defaults: {
                    showAllLinksInPA: true,
                    showAllBuildings: false,
                    showNumberOfDays: true,
                    showMissingResourcesIncrementaly: true,
                    showNumberInsteadOfTomorrow: false,
                    removeAwesomePremiumButtons: false,
                    highlightRow: true,
                    automaticallyAddMiller: false,
                    selectUCS: false,
                    changeNotification: false,
                    hideMaxLevelBuilding: false,
                    dontRefreshOnFullQueue: false,
                    shiftWindow: true,
                    delayForRefresh: 5,
                    forcedLanguage: "-",
                    limitPremiumQueue: 0,
                },
                getLanguageList(domain?: string) {
                    return feature.getLanguageList(domain);
                },
            };
        },

        run(ctx: unknown) {
            if (!_bobTheBuilderFeature) {
                try {
                    Core.Modules!.registry.get("bob-the-builder")?.init?.();
                } catch (e) {
                    console.error("[Bob] lazy init failed:", e);
                    return;
                }
            }

            if (!_bobTheBuilderFeature) return;
            try {
                _bobTheBuilderFeature.tick(ctx as any);
            } catch (e) {
                console.error("[Bob] tick failed:", e);
            }
        },

        onDisable() {
            if (_bobTheBuilderFeature) {
                _bobTheBuilderFeature.destroy();
                _bobTheBuilderFeature = null;
            }
            try {
                getAdapter()?.destroyQueuePanel?.();
            } catch { /* ignore */ }
            try {
                Core.Storage?.set?.("bobTheBuilder.panelUserClosed", false);
            } catch { /* ignore */ }
            delete (window as any).__SEED_BobBuilder_Opts;
        },
    });
}
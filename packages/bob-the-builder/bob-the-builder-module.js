// packages/bob-the-builder/bob-the-builder-module.js
let _bobTheBuilderFeature = null;

Modules.register({
    id: "bob-the-builder",
    title: "Bob the Builder",
    group: "other",
    description: "Virtual auto-build queue",
    defaultEnabled: true,

    tower: {
        side: "left",
        label: "Bob",
        icon: "⚒",
        onClick: () => {
            const adapter = Core.Adapter?.KingAge?.bobTheBuilder;
            if (!adapter) return;
            if (!document.getElementById(adapter.QUEUE_PANEL_ID)) {
                const saved = Modules.getModuleData("bob-the-builder", "queuePanelPos", null);
                adapter.mountQueuePanel({
                    handlers: {
                        onClose() { },
                        onSavePosition(left, top) {
                            Modules.setModuleData("bob-the-builder", "queuePanelPos", { left, top });
                        },
                    },
                    savedPos: saved && typeof saved === "object" ? saved : null,
                });
            }

            if (adapter.isQueuePanelOpen()) {
                adapter.closeQueuePanel();
            } else {
                adapter.openQueuePanel();
            }
        },
    },

    init() {
        if (_bobTheBuilderFeature) return;

        const adapter = Core.Adapter
            && Core.Adapter.KingAge
            && Core.Adapter.KingAge.bobTheBuilder;
        const STRUCTURE = Core.Features.BobBuilderStructure;
        const TRANSLATIONS = Core.Features.BobBuilderTranslations;

        if (!adapter) {
            console.error("[Bob] adapter not loaded yet — aborting init");
            return;
        }
        if (!STRUCTURE) {
            console.error("[Bob] STRUCTURE not loaded yet — aborting init");
            return;
        }
        if (typeof Core.Features.createBobTheBuilderFeature !== "function") {
            console.error("[Bob] feature factory not loaded yet — aborting init");
            return;
        }

        try {
            _bobTheBuilderFeature = Core.Features.createBobTheBuilderFeature({
                adapter,
                storage: Storage,
                modules: Modules,
                translations: TRANSLATIONS || {},
            });

            _bobTheBuilderFeature.setStructure(STRUCTURE);

            if (typeof Core.Features.setBobBuilderTranslations === "function") {
                Core.Features.setBobBuilderTranslations(TRANSLATIONS);
            }
        } catch (e) {
            console.error("[Bob] init failed:", e);
            _bobTheBuilderFeature = null;
            return;
        }

        window.__SEED_BobBuilder_Opts = {
            load: _bobTheBuilderFeature.loadOptions,
            save: _bobTheBuilderFeature.saveOptions,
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
            getLanguageList(domain) {
                return _bobTheBuilderFeature.getLanguageList(domain);
            },
        };
    },

    run(ctx) {
        if (!_bobTheBuilderFeature) {
            try {
                Modules.registry.get("bobTheBuilder").init();
                Modules.registry.get("bob-the-builder").init();
            } catch (e) {
                console.error("[Bob] lazy init failed:", e);
                return;
            }
        }

        if (!_bobTheBuilderFeature) return;
        if (document.visibilityState === "hidden") return;
        try {
            _bobTheBuilderFeature.tick(ctx);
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
            Core.Adapter?.KingAge?.bobTheBuilder?.destroyQueuePanel?.();
        } catch { }
        delete window.__SEED_BobBuilder_Opts;
    },
});
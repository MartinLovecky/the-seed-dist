// packages/modules/bob-the-builder.js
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
            if (typeof UI === "undefined") return;
            if (!UI.isOpen) {
                UI.currentChapter = BOB_CHAPTER;
                UI.open();
            } else {
                UI._flipTo(BOB_CHAPTER);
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

            if (typeof Core.Features.createBobGlobalFeature === "function") {
                window.__SEED_BobGlobal = Core.Features.createBobGlobalFeature({
                    adapter,
                    storage: Storage,
                    modules: Modules,
                    buildFeature: _bobTheBuilderFeature,
                });
            }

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
        delete window.__SEED_BobBuilder_Opts;
        delete window.__SEED_BobGlobal;
    },
});
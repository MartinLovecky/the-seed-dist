let _bobTheBuilderFeature = null;

Modules.register({
    id: "bobTheBuilder",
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

    // Eagerly init the feature so window.__SEED_BobBuilder_Opts
    // is available before the user opens Chapter III.
    init() {
        if (_bobTheBuilderFeature) return;

        // Inject STRUCTURE + TRANSLATIONS into the adapter/feature
        // before the feature reads them.
        const STRUCTURE = Core.Features.BobBuilderStructure;
        const TRANSLATIONS = Core.Features.BobBuilderTranslations;

        _bobTheBuilderFeature = Core.Features.createBobTheBuilderFeature({
            adapter: Core.Adapter.KingAge.bobTheBuilder,
            storage: Storage,
            modules: Modules,
        });

        _bobTheBuilderFeature.setStructure(STRUCTURE);
        Core.Features.setBobBuilderTranslations(TRANSLATIONS);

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
            // Safety net — if `init()` didn't run for any reason,
            // build the feature on first tick.
            Modules.registry.get("bobTheBuilder").init();
        }
        _bobTheBuilderFeature.tick(ctx);
    },

    onDisable() {
        if (_bobTheBuilderFeature) {
            _bobTheBuilderFeature.destroy();
            _bobTheBuilderFeature = null;
        }
        delete window.__SEED_BobBuilder_Opts;
    },
});
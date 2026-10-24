// packages/intel-archive/intel-archive-module.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    // ── i18n ───────────────────────────────────────────────────────
    const LANG_KEY = "lang";
    const DEFAULT_LANG = "en";

    const STRINGS = {
        en: {
            title: "Intel Archive",
            reset: "reset",
            resetTitle: "Reset export flags",
            export: "Export",
            exportTitle: "Export BBCode",
            close: "Close (Esc)",
            reports: "reports",
            newReports: "new",
            searchPlaceholder: "Search village, coordinates, note…",
            allTags: "All tags",
            allUnits: "All units",
            tagIntel: "Intel (SPY)",
            tagEnemy: "Enemy",
            tagAlly: "Ally",
            tagNeutral: "Neutral",
            tagOrange: "Incoming",
            tagPurple: "VIP",
            tagDefault: "Other",
            tagEmpty: "No tag",
            sortSaved: "Date saved",
            sortName: "Name",
            sortUnits: "Total Units",
            sortReported: "Report date",
            newOnly: "Only new",
            emptyNoReports: "No reports yet. Save your first one from a spy report page.",
            emptyNoMatch: "No results for current filters.",
            selectPrompt: "Select a report on the left.",
            metaReported: "Reported",
            metaSaved: "Saved",
            metaAge: "Age",
            metaWall: "Wall",
            metaMemorial: "Memorial",
            yes: "yes",
            no: "no",
            sectionUnits: "Units",
            sectionResources: "Resources",
            sectionBuildings: "Buildings",
            sectionNotes: "Note",
            noUnits: "No unit data.",
            noResources: "No resource data.",
            warehouse: "warehouse",
            notesPlaceholder: "Custom note…",
            notesSaved: "✓ saved",
            resStone: "Stone",
            resWood: "Wood",
            resOre: "Ore",
            copyBB: "Copy BBCode",
            copied: "✓ Copied",
            noData: "No data to export.",
            copyFailed: "Copy failed.",
            jump: "Jump to village",
            viewMap: "View on Map",
            delete: "Delete",
            deleteConfirm: (name) => `Delete report for "${name}" from archive?`,
            ageSuffix: " ago",
            unknown: "(unknown)",
            deleteAll: "Delete All",
            deleteAllTitle: "Remove all saved reports",
            deleteAllConfirm: "Are you sure you want to delete ALL reports? This cannot be undone.",
        },
        cs: {
            title: "Intel Archive",
            reset: "reset",
            resetTitle: "Reset export flagů",
            export: "Export",
            exportTitle: "Export BBCode",
            close: "Zavřít (Esc)",
            reports: "reportů",
            newReports: "nových",
            searchPlaceholder: "Hledat vesnici, souřadnici, poznámku…",
            allTags: "Všechny tagy",
            allUnits: "Všechny jednotky",
            tagIntel: "Intel (SPY)",
            tagEnemy: "Enemy",
            tagAlly: "Ally",
            tagNeutral: "Neutral",
            tagOrange: "Incoming",
            tagPurple: "VIP",
            tagDefault: "Ostatní",
            tagEmpty: "Bez tagu",
            sortSaved: "Datum uložení",
            sortName: "Název",
            sortUnits: "Celkem jednotek",
            sortReported: "Datum reportu",
            newOnly: "Jen neexportované",
            emptyNoReports: "Zatím žádné reporty. Ulož první ze stránky se špehovací zprávou.",
            emptyNoMatch: "Nic nenalezeno pro zvolené filtry.",
            selectPrompt: "Vyber report vlevo.",
            metaReported: "Datum reportu",
            metaSaved: "Uloženo",
            metaAge: "Stáří",
            metaWall: "Hradby",
            metaMemorial: "Pomník",
            yes: "ano",
            no: "ne",
            sectionUnits: "Jednotky",
            sectionResources: "Suroviny",
            sectionBuildings: "Budovy",
            sectionNotes: "Poznámka",
            noUnits: "Žádné jednotky.",
            noResources: "Žádná data o surovinách.",
            warehouse: "sklad",
            notesPlaceholder: "Vlastní poznámka…",
            notesSaved: "✓ uloženo",
            resStone: "Kámen",
            resWood: "Dřevo",
            resOre: "Ruda",
            copyBB: "Kopírovat BBCode",
            copied: "✓ Zkopírováno",
            noData: "Žádná data k exportu.",
            copyFailed: "Kopírování selhalo.",
            jump: "Přejít na vesnici",
            viewMap: "Zobrazit na mapě",
            delete: "Odstranit",
            deleteConfirm: (name) => `Odstranit report pro „${name}“ z archivu?`,
            ageSuffix: " zpět",
            unknown: "(neznámá)",
            deleteAll: "Smazat vše",
            deleteAllTitle: "Odstranit všechny uložené reporty",
            deleteAllConfirm: "Opravdu chcete smazat VŠECHNY reporty? Tato akce je nevratná.",
            noDataToDelete: "Žádná data k odstranění.",
        },
    };

    function getLang() {
        return Core.Modules.getModuleData("intel-archive", LANG_KEY, DEFAULT_LANG);
    }

    function setLang(lang) {
        if (STRINGS[lang]) {
            Core.Modules.setModuleData("intel-archive", LANG_KEY, lang);
        }
    }

    function t(key, ...args) {
        const lang = getLang();
        const dict = STRINGS[lang] || STRINGS[DEFAULT_LANG];
        const val = dict[key];
        if (typeof val === "function") return val(...args);
        if (val == null) return key;
        return val;
    }

    // Expose i18n to the adapter and feature
    Core.Features = Core.Features || {};
    Core.Features.intelArchiveI18n = { t, getLang, setLang, STRINGS };

    // ── Module registration ────────────────────────────────────────
    let _feature = null;
    let _store = null;

    function ensureFeature() {
        if (_feature) return _feature;

        const storage = Core.Storage || window.Storage;
        if (!storage) {
            Core.SEED?.warn?.("[IntelArchive] Storage not available; feature disabled.");
            return null;
        }

        const adapter = Core.Adapter?.KingAge?.intelArchive;
        if (!adapter) {
            Core.SEED?.warn?.("[IntelArchive] adapter not loaded; feature disabled.");
            return null;
        }

        if (typeof Core.Features?.createIntelStore !== "function") {
            Core.SEED?.warn?.("[IntelArchive] createIntelStore missing; feature disabled.");
            return null;
        }
        if (typeof Core.Features?.createIntelArchiveFeature !== "function") {
            Core.SEED?.warn?.("[IntelArchive] createIntelArchiveFeature missing; feature disabled.");
            return null;
        }

        _store = Core.Features.createIntelStore({ storage });
        _feature = Core.Features.createIntelArchiveFeature({
            adapter,
            store: _store,
        });

        return _feature;
    }

    Core.Modules.register({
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
                const feature = ensureFeature();
                if (feature) feature.openArchive();
            },
        },

        run(ctx) {
            const feature = ensureFeature();
            if (!feature) return;
            try {
                feature.tick(ctx);
            } catch (err) {
                Core.SEED?.error?.("[IntelArchive] tick failed:", err);
            }
        },

        onDisable() {
            if (_feature) {
                try { _feature.destroy(); } catch (err) {
                    Core.SEED?.warn?.("[IntelArchive] destroy failed:", err);
                }
            }
            _feature = null;
            _store = null;
        },
    });
})();
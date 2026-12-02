// packages/intel-archive/intel-archive-i18n.ts
export { };

import type { I18nTable } from "../../core/src/i18n";

// ── Type for this package's strings ──────────────────────────────
export type IntelArchiveStrings = {
    sectionUnitsOutside: string,
    title: string;
    reset: string;
    resetTitle: string;
    export: string;
    exportTitle: string;
    close: string;
    reports: string;
    newReports: string;
    searchPlaceholder: string;
    allTags: string;
    allUnits: string;
    tagIntel: string;
    tagEnemy: string;
    tagAlly: string;
    tagNeutral: string;
    tagOrange: string;
    tagPurple: string;
    tagDefault: string;
    tagEmpty: string;
    sortSaved: string;
    sortName: string;
    sortUnits: string;
    sortReported: string;
    newOnly: string;
    emptyNoReports: string;
    emptyNoMatch: string;
    selectPrompt: string;
    metaReported: string;
    metaSaved: string;
    metaAge: string;
    metaWall: string;
    metaMemorial: string;
    yes: string;
    no: string;
    sectionUnits: string;
    sectionResources: string;
    sectionBuildings: string;
    sectionNotes: string;
    noUnits: string;
    noResources: string;
    warehouse: string;
    notesPlaceholder: string;
    notesSaved: string;
    resStone: string;
    resWood: string;
    resOre: string;
    copyBB: string;
    copied: string;
    noData: string;
    copyFailed: string;
    jump: string;
    viewMap: string;
    delete: string;
    deleteConfirm: (name: string) => string;
    ageSuffix: string;
    unknown: string;
    deleteAll: string;
    deleteAllTitle: string;
    deleteAllConfirm: string;
}

// ── Data ─────────────────────────────────────────────────────────
export const i18nTable: I18nTable<IntelArchiveStrings> = {
    en: {
        sectionUnitsOutside: "Units outside",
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
        sectionUnitsOutside: "Jednotky venku",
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
    },
};
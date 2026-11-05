// packages/blueprints/blueprint-i18n.ts
export { };

import type { I18nTable } from "../../core/src/i18n";

export interface BlueprintStrings {
    panelTitle: string;

    // Toolbar
    newBp: string;
    duplicate: string;
    rename: string;
    delete: string;
    langTitle: string;

    // Warnings
    bobDisabled: string;
    notBuildPage: string;

    // Action row
    applyToBob: string;
    clearFirst: string;
    captureOn: string;
    captureOff: string;
    steps: (n: number) => string;

    // Steps list
    noStepsYet: string;
    repeatTitle: string;
    moveUp: string;
    moveDown: string;
    remove: string;
    fromLevel: string;
    toLevel: string;
    currentLevel: (n: number) => string;
    noneOption: string;
    unnamed: string;

    // Add step
    addStep: string;
    addBtn: string;

    // Preview
    previewTitle: string;
    previewLoading: string;
    previewEmpty: string;
    previewUnavailable: string;
    colBuilding: string;
    colLv: string;
    colStone: string;
    colWood: string;
    colIron: string;
    colWorkers: string;
    colTime: string;
    totalRow: string;
    alreadyAtTarget: (name: string) => string;

    // Bulk
    bulkTitle: string;
    bulkFilterPlaceholder: string;
    bulkLoading: string;
    bulkNoVillages: string;
    bulkNoMatch: string;
    bulkSelectAtLeast: string;
    bulkNoActive: string;
    bulkApplyBtn: string;
    bulkSelectAll: string;
    bulkDeselectAll: string;
    bulkConfirm: (name: string, n: number) => string;
    bulkWorking: string;
    bulkDone: (ok: number, total: number) => string;
    bulkFailed: (ok: number, total: number, failed: number) => string;
    bulkNote: string;
    bulkCurrentMark: string;
    bulkRemoveTitle: string;

    // Export / Import
    expTitle: string;
    expCompactLabel: string;
    expCopy: string;
    expCopied: string;
    expCopyFailed: string;
    impLabel: string;
    impBtn: string;
    impEmpty: string;
    impOk: string;
    impFail: string;
    impImported: (name: string, n: number) => string;

    // Prompts
    promptRename: string;
    promptDeleteConfirm: (name: string) => string;

    // Toasts
    toastQueued: (n: number) => string;
    toastNothingToQueue: string;
    toastBobNotRunning: string;
    toastSaveFailed: string;
    toastAddedBuilding: (name: string, lvl: number) => string;
    toastExpandedBuilding: (name: string, lvl: number) => string;
    toastAlreadyMax: (name: string) => string;
    toastAlreadyMaxRepeat: (name: string) => string;
    toastCopyFallback: string;
}

export const i18nTable: I18nTable<BlueprintStrings> = {
    en: {
        panelTitle: "🏗 Blueprint",

        newBp: "+ New",
        duplicate: "Dup",
        rename: "✏️",
        delete: "Del",
        langTitle: "Language / Jazyk",

        bobDisabled: "Bob the Builder disabled — 👷 buttons not present, use manual add.",
        notBuildPage: "Not on build_main page.",

        applyToBob: "▶ Apply to Bob",
        clearFirst: "Clear first",
        captureOn: "🔴 Capture: ON",
        captureOff: "⚪ Capture: OFF",
        steps: (n) => `${n} step${n === 1 ? "" : "s"}`,

        noStepsYet: "No steps yet. Add one below or turn on capture.",
        repeatTitle: "Repeat to max",
        moveUp: "Move up",
        moveDown: "Move down",
        remove: "Remove",
        fromLevel: "From (auto)",
        toLevel: "To",
        currentLevel: (n) => `(now ${n})`,
        noneOption: "— none —",
        unnamed: "(unnamed)",

        addStep: "Add step",
        addBtn: "+ Add",

        previewTitle: "📊 Preview (cost & time)",
        previewLoading: "Loading…",
        previewEmpty: "Empty blueprint.",
        previewUnavailable: "Preview unavailable.",
        colBuilding: "Building",
        colLv: "Lv",
        colStone: "Stone",
        colWood: "Wood",
        colIron: "Iron",
        colWorkers: "Workers",
        colTime: "Time",
        totalRow: "Total",
        alreadyAtTarget: (name) => `${name} already at target`,

        bulkTitle: "📦 Bulk apply to villages",
        bulkFilterPlaceholder: "Filter villages by name, ID, or coords…",
        bulkLoading: "Loading villages…",
        bulkNoVillages: "No villages known. Open the Settlement Navigator or visit a village first.",
        bulkNoMatch: "No villages match the filter.",
        bulkSelectAtLeast: "Select at least one village.",
        bulkNoActive: "No active blueprint with steps.",
        bulkApplyBtn: "Apply to Selected Villages",
        bulkSelectAll: "Select All",
        bulkDeselectAll: "Deselect All",
        bulkConfirm: (name, n) =>
            `Apply "${name}" to ${n} village(s)?\n\nThis queues builds silently in the background — no page reload.`,
        bulkWorking: "Working…",
        bulkDone: (ok, total) =>
            `✅ Done — Queued into Bob for ${ok}/${total} villages.`,
        bulkFailed: (ok, total, failed) =>
            `⚠️ ${ok}/${total} OK, ${failed} failed.`,
        bulkNote:
            "Queues the blueprint directly into <b>Bob the Builder</b> for the selected villages." +
            "<br><br>" +
            "<i>Note: For villages you aren't currently viewing, they are added to Bob's background queue and will be executed the next time Bob visits that village.</i>",
        bulkCurrentMark: "⭐",
        bulkRemoveTitle: "Remove from list",

        expTitle: "📁 Export / Import",
        expCompactLabel: "Compact string (for chat / messages)",
        expCopy: "Copy",
        expCopied: "Compact string copied.",
        expCopyFailed: "Copy failed — text is selected, press Ctrl+C.",
        impLabel: "Import (accepts BP1 string or legacy JSON)",
        impBtn: "Import",
        impEmpty: "Empty.",
        impOk: "✓ Imported.",
        impFail: "✕ Failed.",
        impImported: (name, n) => `Imported "${name}" (${n} step${n === 1 ? "" : "s"})`,

        promptRename: "Enter new name for this blueprint:",
        promptDeleteConfirm: (name) => `Delete blueprint "${name}"?`,

        toastQueued: (n) => `✅ Queued ${n} building step(s). Reloading...`,
        toastNothingToQueue: "Nothing to queue (levels already reached).",
        toastBobNotRunning: "Bob the Builder is not actively running.",
        toastSaveFailed:
            "Queue added, but blueprint save failed. " +
            "Check browser storage/privacy settings before reloading.",
        toastAddedBuilding: (name, lvl) => `Added ${name} → ${lvl}`,
        toastExpandedBuilding: (name, lvl) => `Expanded ${name} to Lv ${lvl}`,
        toastAlreadyMax: (name) => `${name} is already at max level.`,
        toastAlreadyMaxRepeat: (name) => `${name} is already set to max.`,
        toastCopyFallback: "Copy failed — text is selected, press Ctrl+C.",
    },

    cs: {
        panelTitle: "🏗 Blueprint",

        newBp: "+ Nový",
        duplicate: "Kopie",
        rename: "✏️",
        delete: "Smazat",
        langTitle: "Jazyk / Language",

        bobDisabled: "Bob the Builder je vypnutý — tlačítka 👷 nejsou k dispozici, přidej ručně.",
        notBuildPage: "Nejsi na stránce build_main.",

        applyToBob: "▶ Použít v Bobovi",
        clearFirst: "Nejprve vyčistit",
        captureOn: "🔴 Zachytávání: ZAP",
        captureOff: "⚪ Zachytávání: VYP",
        steps: (n) => `${n} krok${n === 1 ? "" : n >= 2 && n <= 4 ? "y" : "ů"}`,

        noStepsYet: "Zatím žádné kroky. Přidej níže nebo zapni zachytávání.",
        repeatTitle: "Opakovat do maxima",
        moveUp: "Posunout nahoru",
        moveDown: "Posunout dolů",
        remove: "Odstranit",
        fromLevel: "Od (auto)",
        toLevel: "Do",
        currentLevel: (n) => `(nyní ${n})`,
        noneOption: "— žádný —",
        unnamed: "(bez názvu)",

        addStep: "Přidat krok",
        addBtn: "+ Přidat",

        previewTitle: "📊 Náhled (cena & čas)",
        previewLoading: "Načítám…",
        previewEmpty: "Prázdný blueprint.",
        previewUnavailable: "Náhled není k dispozici.",
        colBuilding: "Budova",
        colLv: "Lv",
        colStone: "Kámen",
        colWood: "Dřevo",
        colIron: "Ruda",
        colWorkers: "Dělníci",
        colTime: "Čas",
        totalRow: "Celkem",
        alreadyAtTarget: (name) => `${name} již na cíli`,

        bulkTitle: "📦 Hromadně na vesnice",
        bulkFilterPlaceholder: "Filtrovat vesnice podle názvu, ID nebo souřadnic…",
        bulkLoading: "Načítám vesnice…",
        bulkNoVillages: "Žádné známé vesnice. Otevři Settlement Navigator nebo navštiv vesnici.",
        bulkNoMatch: "Žádné vesnice neodpovídají filtru.",
        bulkSelectAtLeast: "Vyber alespoň jednu vesnici.",
        bulkNoActive: "Žádný aktivní blueprint s kroky.",
        bulkApplyBtn: "Použít na vybrané vesnice",
        bulkSelectAll: "Vybrat vše",
        bulkDeselectAll: "Odznačit vše",
        bulkConfirm: (name, n) =>
            `Použít "${name}" na ${n} vesnic?\n\nTím se tiše zařadí stavby do fronty na pozadí — bez reloadu stránky.`,
        bulkWorking: "Pracuji…",
        bulkDone: (ok, total) =>
            `✅ Hotovo — zařazeno do Boba pro ${ok}/${total} vesnic.`,
        bulkFailed: (ok, total, failed) =>
            `⚠️ ${ok}/${total} OK, ${failed} selhalo.`,
        bulkNote:
            "Zařadí blueprint přímo do <b>Bob the Builder</b> pro vybrané vesnice." +
            "<br><br>" +
            "<i>Poznámka: Pro vesnice, které právě neprohlížíš, se přidají do Bobovy fronty na pozadí a provedou se při příští návštěvě vesnice.</i>",
        bulkCurrentMark: "⭐",
        bulkRemoveTitle: "Odstranit ze seznamu",

        expTitle: "📁 Export / Import",
        expCompactLabel: "Kompaktní řetězec (pro chat / zprávy)",
        expCopy: "Kopírovat",
        expCopied: "Kompaktní řetězec zkopírován.",
        expCopyFailed: "Kopírování selhalo — text je označen, stiskni Ctrl+C.",
        impLabel: "Import (přijímá BP1 řetězec nebo starší JSON)",
        impBtn: "Importovat",
        impEmpty: "Prázdné.",
        impOk: "✓ Importováno.",
        impFail: "✕ Selhalo.",
        impImported: (name, n) =>
            `Importováno "${name}" (${n} krok${n === 1 ? "" : n >= 2 && n <= 4 ? "y" : "ů"})`,

        promptRename: "Zadej nový název blueprintu:",
        promptDeleteConfirm: (name) => `Smazat blueprint "${name}"?`,

        toastQueued: (n) => `✅ Zařazeno ${n} stavebních kroků. Obnovuji...`,
        toastNothingToQueue: "Nic k zařazení (úrovně již dosaženy).",
        toastBobNotRunning: "Bob the Builder neběží.",
        toastSaveFailed:
            "Fronta přidána, ale uložení blueprintu selhalo. " +
            "Zkontroluj úložiště/privacy nastavení před reloadem.",
        toastAddedBuilding: (name, lvl) => `Přidáno ${name} → ${lvl}`,
        toastExpandedBuilding: (name, lvl) => `Rozšířeno ${name} na Lv ${lvl}`,
        toastAlreadyMax: (name) => `${name} je již na maximální úrovni.`,
        toastAlreadyMaxRepeat: (name) => `${name} je již nastaveno na maximum.`,
        toastCopyFallback: "Kopírování selhalo — text je označen, stiskni Ctrl+C.",
    },
};
// packages/auto-rename-attacks/auto-rename-attacks-i18n.ts
export {};

import type { I18nTable } from "../../core/src/i18n";

export interface AutoRenameStrings {
    panelTitle: string;
    infoText: string;
    ready: string;
    checking: string;
    noAttacks: string;
    allRenamed: string;
    renamed: string;
    failed: string;
    total: string;
    error: string;
    stopped: string;
    memoryCleared: string;
    startedLog: string;
    stoppedLog: string;
    start: string;
    stop: string;
    runNow: string;
    clearMemory: string;
    logLabel: string;
    noRenames: string;
    clearConfirm: string;
    noArrival: string;
    httpError: string;
}

export const i18nTable: I18nTable<AutoRenameStrings> = {
    en: {
        panelTitle: "🏷️ Auto-Rename Attacks",
        infoText: 'Renames: "unit - HH:MM:SS - coords - origin". Fetches exact arrival time from each command\'s detail page. Uses Flag Banner for unit detection. Runs every 30s.',
        ready: "Ready.",
        checking: "Checking…",
        noAttacks: " — no incoming attacks.",
        allRenamed: " attacks, all already renamed.",
        renamed: " — renamed ",
        failed: ", failed ",
        total: " (total: ",
        error: " — error: ",
        stopped: "Stopped.",
        memoryCleared: "Memory cleared.",
        startedLog: "Started",
        stoppedLog: "Stopped",
        start: "▶ Start",
        stop: "⏸ Stop",
        runNow: "🔄 Run Now",
        clearMemory: "🗑 Clear Memory",
        logLabel: "Recent renames:",
        noRenames: "No renames yet.",
        clearConfirm: "Clear rename memory?",
        noArrival: " (couldn't fetch arrival time)",
        httpError: " (HTTP error)",
    },
    cs: {
        panelTitle: "🏷️ Auto-Rename Attacks",
        infoText: 'Přejmenuje: "jednotka - HH:MM:SS - souřadnice - původ". Přesný čas příjezdu získá z detailu rozkazu. Jednotku detekuje pomocí Banneru. Kontroluje každých 30 s.',
        ready: "Připraven.",
        checking: "Kontroluji…",
        noAttacks: " – žádné příchozí útoky.",
        allRenamed: " útoků, všechny již přejmenovány.",
        renamed: " – přejmenováno ",
        failed: ", selhalo ",
        total: " (celkem: ",
        error: " – chyba: ",
        stopped: "Zastaveno.",
        memoryCleared: "Paměť smazána.",
        startedLog: "Spuštěno",
        stoppedLog: "Zastaveno",
        start: "▶ Spustit",
        stop: "⏸ Zastavit",
        runNow: "🔄 Spustit nyní",
        clearMemory: "🗑 Smazat paměť",
        logLabel: "Nedávná přejmenování:",
        noRenames: "Zatím žádná přejmenování.",
        clearConfirm: "Smazat paměť přejmenování?",
        noArrival: " (nelze získat čas příjezdu)",
        httpError: " (HTTP chyba)",
    },
};
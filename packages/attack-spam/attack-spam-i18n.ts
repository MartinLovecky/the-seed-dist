// packages/attack-spam/attack-spam-i18n.ts
export { };

import type { I18nTable } from "../../core/src/i18n";

export interface AttackSpamStrings {
    title: string;
    hint: string;
    managePresets: string;
    presetLabel: string;
    applyBtn: string;
    saveBtn: string;
    targetCoords: string;
    interval: string;
    multi: string;
    randomize: string;
    randomizeDesc: string;
    loop: string;
    loopDesc: string;
    startAttack: string;
    pause: string;
    resume: string;
    stop: string;
    back: string;
    managePresetsTitle: string;
    noPresets: string;
    delete: string;
    confirmDelete: string;
    presetSaved: (name: string) => string;
    presetApplied: (name: string) => string;
    emptyTroops: string;
    emptyName: string;
    attacking: string;
    noTargets: string;
    noVillageId: string;
    noTroops: string;
    starting: string;
    startingWith: (opts: string) => string;
    loopCount: (n: number) => string;
    allDone: string;
    preparing: (tx: number, ty: number) => string;
    outOfTroops: (err: string) => string;
    error: (err: string) => string;
    invalidCoords: (c: string) => string;
    tokenMissing: string;
    attackFailed: (err: string) => string;
    stopped: string;
    stoppedFailed: string;
    networkError: string;
    paused: string;
    resuming: string;
    sentN: (i: number, multi: number, tx: number, ty: number) => string;
}

export const i18nTable: I18nTable<AttackSpamStrings> = {
    en: {
        title: "⚔️ Command-Center",
        hint: "Works from ANY page.",
        managePresets: "Manage Presets",
        presetLabel: "Preset:",
        applyBtn: "Apply",
        saveBtn: "Save",
        targetCoords: "Target coordinates (one per line: xxx|yyy)",
        interval: "Interval:",
        multi: "Multi:",
        randomize: "Randomize",
        randomizeDesc: "Shuffle target order",
        loop: "Loop",
        loopDesc: "Repeat until stopped or out of troops",
        startAttack: "Start Attack",
        pause: "Pause",
        resume: "Resume",
        stop: "Stop",
        back: "← Back",
        managePresetsTitle: "Manage saved troop presets.",
        noPresets: "No presets saved yet.<br><span style=\"opacity:.7;\">Use the <b>Save</b> button below the preset dropdown.</span>",
        delete: "Delete",
        confirmDelete: "Preset deleted.",
        presetSaved: (name) => `Saved preset "${name}"`,
        presetApplied: (name) => `Applied preset: ${name}`,
        emptyTroops: "No troops set — nothing to save.",
        emptyName: "Please enter a preset name.",
        attacking: "Attacking...",
        noTargets: "No targets entered.",
        noVillageId: "Could not get village ID.",
        noTroops: "No troops selected (all 0).",
        starting: "Starting...",
        startingWith: (opts) => `Starting (${opts})...`,
        loopCount: (n) => `Loop #${n} starting...`,
        allDone: "All attacks completed.",
        preparing: (tx, ty) => `Preparing burst to ${tx}|${ty}...`,
        outOfTroops: (err) => `Out of troops: ${err}`,
        error: (err) => `Error: ${err}`,
        invalidCoords: (c) => `Invalid coords: ${c}`,
        tokenMissing: "Token (h) missing. Refresh any page.",
        attackFailed: (err) => `❌ Attack failed: ${err}`,
        stopped: "Stopped.",
        stoppedFailed: "Stopped – attack failed",
        networkError: "Error sending attack (network/parse).",
        paused: "Paused",
        resuming: "Resuming...",
        sentN: (i, multi, tx, ty) => `Sent ${i}/${multi} to ${tx}|${ty}`,
    },
    cs: {
        title: "⚔️ Command-Center",
        hint: "Funguje z jakékoli stránky.",
        managePresets: "Spravovat presety",
        presetLabel: "Preset:",
        applyBtn: "Použít",
        saveBtn: "Uložit",
        targetCoords: "Cílové souřadnice (jeden na řádek: xxx|yyy)",
        interval: "Interval:",
        multi: "Multi:",
        randomize: "Náhodně",
        randomizeDesc: "Zamíchat pořadí cílů",
        loop: "Smyčka",
        loopDesc: "Opakovat dokud nezastavíš nebo nedojdou jednotky",
        startAttack: "Spustit útok",
        pause: "Pauza",
        resume: "Pokračovat",
        stop: "Stop",
        back: "← Zpět",
        managePresetsTitle: "Spravovat uložené presety jednotek.",
        noPresets: "Zatím žádné uložené presety.<br><span style=\"opacity:.7;\">Použij tlačítko <b>Uložit</b> pod výběrem presetů.</span>",
        delete: "Smazat",
        confirmDelete: "Preset smazán.",
        presetSaved: (name) => `Preset "${name}" uložen`,
        presetApplied: (name) => `Použit preset: ${name}`,
        emptyTroops: "Žádné jednotky — není co uložit.",
        emptyName: "Zadej název presetu.",
        attacking: "Útočím...",
        noTargets: "Nejsou zadány žádné cíle.",
        noVillageId: "Nepodařilo se získat ID vesnice.",
        noTroops: "Nejsou vybrány žádné jednotky (vše 0).",
        starting: "Spouštím...",
        startingWith: (opts) => `Spouštím (${opts})...`,
        loopCount: (n) => `Smyčka #${n} startuje...`,
        allDone: "Všechny útoky dokončeny.",
        preparing: (tx, ty) => `Připravuji burst na ${tx}|${ty}...`,
        outOfTroops: (err) => `Došly jednotky: ${err}`,
        error: (err) => `Chyba: ${err}`,
        invalidCoords: (c) => `Neplatné souřadnice: ${c}`,
        tokenMissing: "Chybí token (h). Obnov jakoukoli stránku.",
        attackFailed: (err) => `❌ Útok selhal: ${err}`,
        stopped: "Zastaveno.",
        stoppedFailed: "Zastaveno – útok selhal",
        networkError: "Chyba při odesílání útoku (síť/parse).",
        paused: "Pozastaveno",
        resuming: "Pokračuji...",
        sentN: (i, multi, tx, ty) => `Odesláno ${i}/${multi} na ${tx}|${ty}`,
    },
};
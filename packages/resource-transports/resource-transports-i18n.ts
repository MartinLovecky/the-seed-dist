// packages/resource-transports/resource-transports-i18n.ts
export { };

import type { I18nTable } from "../../core/src/i18n";

export interface ResourceTransportsStrings {
    towerLabel: string;
    panelTitle: string;
    empty: string;
    totalRow: string;
    active: string;
    done: string;
    markDone: string;
    remove: string;
    confirmRemove: (name: string) => string;
    btnPurge: string;
    btnPurgeTitle: string;
    purgeDone: (n: number) => string;
    nothingToPurge: string;
    colTarget: string;
    colResources: string;
    colArrival: string;
    colStatus: string;
    statusIncoming: (time: string) => string;
    statusArrived: string;
    arrivedAgo: (mins: number) => string;
}

export const i18nTable: I18nTable<ResourceTransportsStrings> = {
    en: {
        towerLabel: "Transports",
        panelTitle: "📦 Outgoing transports",
        empty: "No transports yet. Send resources from the market to see them here.",
        totalRow: "Total",
        active: "active",
        done: "Done",
        markDone: "Mark as done",
        remove: "Remove",
        confirmRemove: (name) => `Remove transport to "${name}"?`,
        btnPurge: "Purge",
        btnPurgeTitle: "Remove finished and transports older than 24h",
        purgeDone: (n) => `Purged ${n} record${n === 1 ? "" : "s"}.`,
        nothingToPurge: "Nothing to purge.",
        colTarget: "Target",
        colResources: "Resources",
        colArrival: "Arrival",
        colStatus: "Status",
        statusIncoming: (time) => `⏳ ${time}`,
        statusArrived: "Arrived",
        arrivedAgo: (mins) => `${mins}m ago`,
    },
    cs: {
        towerLabel: "Transporty",
        panelTitle: "📦 Odchozí transporty",
        empty: "Zatím žádné transporty. Pošli suroviny přes trh a objeví se zde.",
        totalRow: "Celkem",
        active: "aktivní",
        done: "Hotovo",
        markDone: "Označit jako hotové",
        remove: "Odstranit",
        confirmRemove: (name) => `Odstranit transport do "${name}"?`,
        btnPurge: "Uklidit",
        btnPurgeTitle: "Odstranit dokončené a starší než 24h",
        purgeDone: (n) => `Uklizeno ${n} záznamů.`,
        nothingToPurge: "Nic k uklizení.",
        colTarget: "Cíl",
        colResources: "Suroviny",
        colArrival: "Příjezd",
        colStatus: "Stav",
        statusIncoming: (time) => `⏳ ${time}`,
        statusArrived: "Doručeno",
        arrivedAgo: (mins) => `před ${mins}m`,
    },
};
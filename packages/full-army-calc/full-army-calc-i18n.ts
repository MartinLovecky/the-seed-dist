// packages/full-army-calc/full-army-calc-i18n.ts
export {};

import type { I18nTable } from "../../core/src/i18n";

// ── Type for this package's strings ──────────────────────────────
// Note: unit names (Domobrana, Templář, …) stay in DYNAMIC_UNITS /
// UNIT_DATA as **match keys**, not translated strings. Only UI chrome
// (headers, labels, buttons, hints) goes through i18n.
export type FullArmyCalcStrings = {
    // Panel header
    title: string;
    resetTitle: string;
    closeLabel: string;
    closeTitle: string;
    copyLabel: string;

    // Accordion section titles
    sectionBody: string;
    sectionCargo: string;
    sectionAttack: string;
    sectionDefense: string;

    // Column headers — body
    colIcon: string;
    colPointsPerUnit: string;
    colCount: string;
    colTotal: string;

    // Column headers — cargo
    colCapacity: string;

    // Column headers — attack
    colAttackPerUnit: string;

    // Totals
    totalBody: string;
    totalCargo: string;
    totalAttack: string;
    totalDefense: string;

    // Defense dynamic controls
    wallLevelPrefix: string;
    monumentBonus: string;
    totalBonus: string;

    // Legend
    legendHeader: string;
    legendVip: string;
    legendIncoming: string;
    legendEnemy: string;
    legendAlly: string;
    legendNeutral: string;
    legendOther: string;

    // Errors
    copyNoTroops: string;
};

// ── Data ─────────────────────────────────────────────────────────
export const i18nTable: I18nTable<FullArmyCalcStrings> = {
    en: {
        title: "👑 KINGSAGE PANEL",
        resetTitle: "Reset numbers",
        closeLabel: "Close",
        closeTitle: "Hide panel",
        copyLabel: "COPY",

        sectionBody: "📊 CALCULATOR: POINTS",
        sectionCargo: "📦 CALCULATOR: CARGO",
        sectionAttack: "⚔️ CALCULATOR: ATTACK",
        sectionDefense: "🏰 CALCULATOR: DEFENSE",

        colIcon: "Icon",
        colPointsPerUnit: "Points/unit",
        colCount: "Count",
        colTotal: "Total",

        colCapacity: "Capacity",

        colAttackPerUnit: "Attack/unit",

        totalBody: "TOTAL POINTS:",
        totalCargo: "TOTAL:",
        totalAttack: "TOT:",
        totalDefense: "TOT:",

        wallLevelPrefix: "Lv",
        monumentBonus: "+110%",
        totalBonus: "Total bonus:",

        legendHeader: "Legend",
        legendVip: "vip, priority, high value",
        legendIncoming: "incoming, scout, raid, attack",
        legendEnemy: "enemy, hostile",
        legendAlly: "ally, alliance",
        legendNeutral: "neutral, farm",
        legendOther: "anything else",

        copyNoTroops: "No troops found to copy.",
    },
    cs: {
        title: "👑 KINGSAGE PANEL",
        resetTitle: "Vynulovat čísla",
        closeLabel: "Zavřít",
        closeTitle: "Schovat",
        copyLabel: "KOPÍROVAT",

        sectionBody: "📊 KALKULAČKA: BODY",
        sectionCargo: "📦 KALKULAČKA: NOSNOST",
        sectionAttack: "⚔️ KALKULAČKA: ÚTOK",
        sectionDefense: "🏰 KALKULAČKA: OBRANA",

        colIcon: "Ikona",
        colPointsPerUnit: "Body/ks",
        colCount: "Počet",
        colTotal: "Celkem",

        colCapacity: "Nosnost",

        colAttackPerUnit: "Útok/ks",

        totalBody: "CELKEM BODŮ:",
        totalCargo: "CELKEM:",
        totalAttack: "CEL:",
        totalDefense: "CEL:",

        wallLevelPrefix: "Lv",
        monumentBonus: "+110%",
        totalBonus: "Celkový bonus:",

        legendHeader: "Legenda",
        legendVip: "vip, priority, high value",
        legendIncoming: "incoming, scout, raid, attack",
        legendEnemy: "enemy, hostile",
        legendAlly: "ally, alliance",
        legendNeutral: "neutral, farm",
        legendOther: "cokoli jiného",

        copyNoTroops: "Nebylo nalezeno vojsko ke zkopírování.",
    },
};
// packages/bob-the-builder/bob-the-builder-translations.ts
export { };

import { getFeaturesReg } from "../../core/src/registry";

window.__SEED_CORE__ ??= {};

// ── Public types ──────────────────────────────────────────────────
// A nested translation tree: any node is either a string leaf or a
// further branch. The recursive type lets us walk by dot-path.
export type NestedStrings = {
    [key: string]: string | NestedStrings;
};

// Top-level structure: one entry per language ID.
export type BobBuilderTranslations = Record<string, NestedStrings>;

export type BobLanguageId = "en" | "cz" | "unknownLanguage";

export interface BobCaption {
    languageIndex: Record<string, string>;
    readonly languageID: BobLanguageId;
    automaticLanguageID: BobLanguageId;
    setLanguage(lang: string): void;
    getTranslation(path: string): string;
    getOriginalText(path: string): string;
    getAutomaticLanguage(): NestedStrings;
    getLanguageList(): Record<string, string>;
}

// ── Translations data — copy verbatim from .js ────────────────────
export const TRANSLATIONS = {
    en: {
        languageName: "English",
        constructionTable: {
            buildingContract: "Building contract",
            buildingProgress: "Building progress",
            duration: "Duration",
            completion: "Completion",
            abort: "Abort",
            timeColumn: {
                toDelete: {
                    today: "today ",
                    at: "at ",
                    clock: " Clock",
                    oClock: " O'Clock",
                    onThe: "on the ",
                },
                tomorrow: "tomorrow",
            },
            forgetAboutPremium:
                "Forget about Premium account's free building queue. ",
            additionalCosts:
                "Additional costs caused by the KA Mason building queue:",
            willBeRefunded:
                "If aborted, the additional costs of the KA Mason building list will be refunded ;)",
            requirementsNotMet: "Conditions have not been fulfilled",
        },
        buildingName: {
            castle: "Castle", quarry: "Quarry", sawmill: "Sawmill",
            oreMine: "Ore Mine", warehouse: "Warehouse", hideout: "Hideout",
            miller: "Miller", barracks: "Barracks", townWall: "Town Wall",
            donkeyStable: "Donkey Stable", market: "Market",
            alchemist: "Alchemist", residence: "Residence",
            goldsmith: "Goldsmith", memorial: "Memorial",
        },
        listOfBuildings: {
            buildingTime: "Building time:",
            requires: "Requires:",
        },
        titleText: { level: "Level", duration: "duration" },
        buildTab: "Build",
        masonSettingsTab: "KA Mason settings",
        buildAll: "Build all",
        buildAllTitle: "Add all buildings to KA Mason building queue",
        cancelAll: "Cancel all",
        cancelAllTitle: "Remove all buildings from KA Mason building queue",
        lockAll: "Lock all",
        lockAllTitle: "Lock every building in the queue (prevent overtaking)",
        unlockAll: "Unlock all",
        unlockAllTitle: "Unlock every building in the queue",
        showAll: "Show all",
        showAllTitle: "Show all buildings in the list of buidings",
        doNotShowAll: "Don't show all",
        doNotShowAllTitle:
            "Show only buildings which requirements are almost fulfilled in the list of buidings",
        acknowledgeChanges: "Acknowledge changes",
        acknowledgeChangesTitle:
            "Exclamation mark'll be removed from page's title",
        turnOnUCSBrowsingTitle:
            "Turn on browsing through currently constructed settlements",
        turnOffUCSBrowsingTitle:
            "Turn off browsing through currently constructed settlements",
        options: {
            legend: "KA Mason options",
            numberOfDays:
                'Display number of days in "Completion" column instead of exact date',
            numberButNotTomorrow:
                "Display '+1' in \"Completion\" column instead of 'tomorrow'",
            summarizeMissingResources: "Summarize missing resources",
            showAllBuildings: "Show all buildings in list of buildings",
            showAllLinksInPA:
                "Allow to add every building to the KA Mason queue under Premium account",
            removePremiumButtons: 'Remove "awesome" Premium buttons',
            automaticallyAddMiller:
                "Automatically add Miller to queue if settlers are needed",
            delayForRefresh: "Page refresh interval (in minutes)",
            language: "Language",
            automaticLanguage: "set automatically",
            apply: "Apply options",
            checkForUpdate: "Check for update",
            limitPremiumQueue: "Limit of Premium building queue",
            noLimitPremiumQueue: "no limit",
            highlightRow: "Highlight row under cursor in KA Mason queue",
            changeNotification:
                "Notify of changes in KA Mason queue (exclamation mark in page's title)",
            hideMaxLevelBuilding: "Hide buildings of maximum level",
            dontRefresh: "Don't refresh the page if building queue is full",
            shiftWindow: "Shift browser window up to hide header of page",
        },
    },
    cz: {
        languageName: "Čeština",
        constructionTable: {
            buildingContract: "Stavební fronta",
            buildingProgress: "Průběh výstavby",
            duration: "Doba trvání",
            completion: "Dokončení",
            abort: "Přerušit",
            timeColumn: {
                toDelete: {
                    today: "dnes ",
                    at: "v ",
                    clock: " hodin",
                    onThe: "dny ",
                },
                tomorrow: "zítra",
            },
            forgetAboutPremium:
                "Zapomeň na neomezenou stavební frontu Prémiového účtu. ",
            additionalCosts:
                "Dodatečná cena způsobená čekáním ve stavební frontě:",
            willBeRefunded:
                "Pokud bude stavba zrušena, dodatečné suroviny budou vráceny ;)",
            requirementsNotMet: "Podmínky nejsou splněny",
        },
        buildingName: {
            castle: "Hrad",
            quarry: "Kamenolom",
            sawmill: "Pila",
            oreMine: "Rudný důl",
            warehouse: "Skladiště",
            hideout: "Skrýš",
            miller: "Mlynář",
            barracks: "Kasárna",
            townWall: "Hradby",
            donkeyStable: "Oslí stáje",
            market: "Tržiště",
            alchemist: "Alchymista",
            residence: "Rezidence",
            goldsmith: "Zlatnictví",
            memorial: "Památník",
        },
        listOfBuildings: { buildingTime: "Doba stavby:", requires: "Vyžaduje:" },
        titleText: { level: "Úroveň", duration: "výstavba" },
        buildTab: "Stavět",
        masonSettingsTab: "Nastavení",
        buildAll: "Stavět vše",
        buildAllTitle: "Přidat všechny budovy do stavební fronty",
        cancelAll: "Zrušit vše",
        cancelAllTitle: "Odstranit všechny budovy ze stavební fronty",
        lockAll: "Zamknout vše",
        lockAllTitle: "Zamknout všechny budovy ve frontě",
        unlockAll: "Odemknout vše",
        unlockAllTitle: "Odemknout všechny budovy ve frontě",
        showAll: "Zobrazit vše",
        showAllTitle: "V seznamu budov zobrazí všechny budovy",
        doNotShowAll: "Nezobrazovat vše",
        doNotShowAllTitle:
            "V seznamu budov zobrazí jen budovy s téměř splněnými podmínkami",
        acknowledgeChanges: "Potvrdit změny",
        acknowledgeChangesTitle: "Odstraní vykřičník z titulku stránky",
        turnOnUCSBrowsingTitle: "Zapnout listování přes právě stavěné osady",
        turnOffUCSBrowsingTitle: "Vypnout listování přes právě stavěné osady",
        options: {
            legend: "Nastavení",
            numberOfDays: 'Namísto data zobrazit ve sloupci "Dokončení" počet dní',
            numberButNotTomorrow:
                "Namísto 'zítra' zobrazit ve sloupci \"Dokončení\" '+1'",
            summarizeMissingResources: "Sčítat chybějící suroviny",
            showAllBuildings: "V seznamu budov zobrazit všechny budovy",
            showAllLinksInPA:
                "Povolit přidání všech budov do stavební fronty pod prémiovým účtem",
            removePremiumButtons: 'Odstranit Prémiová tlačítka',
            automaticallyAddMiller:
                "Automaticky přidat Mlýn do stavební fronty",
            delayForRefresh: "Interval obnovování stránky (v minutách)",
            language: "Jazyk",
            automaticLanguage: "nastavit automaticky",
            apply: "Použít nastavení",
            checkForUpdate: "Zkontrolovat aktualizace",
            limitPremiumQueue: "Omezení stavební fronty prémiového účtu",
            noLimitPremiumQueue: "bez omezení",
            highlightRow:
                "Zvýraznit řádek pod kurzorem ve stavební frontě KA Stavitele",
            changeNotification:
                "Upozornit na změny ve stavební frontě",
            hideMaxLevelBuilding: "Skrýt budovy maximální úrovně",
            dontRefresh: "Neobnovovat stránku, pokud je stavební fronta plná",
            shiftWindow:
                "Posunout stránku prohlížeče nahoru, aby se skryla hlavička stránky",
        },
    },
};

// ── Caption class ─────────────────────────────────────────────────
class CaptionImpl implements BobCaption {
    languageIndex: Record<string, string>;
    automaticLanguageID: BobLanguageId;
    private _languageID: BobLanguageId;
    private _txt: BobBuilderTranslations;
    private _unknownLanguage = "unknownLanguage";
    private _unknownSomething = "???";

    constructor(hostname: string) {
        this._txt = TRANSLATIONS;
        this.languageIndex = {
            unknownLanguage: "en",
            org: "en",
            com: "en",
            sk: "cz",
            cs: "cz",
            cz: "cz",
        };
        this._languageID = this._detectLanguageID(hostname);
        this.automaticLanguageID = this._languageID;
    }

    get languageID(): BobLanguageId {
        return this._languageID;
    }

    private _detectLanguageID(hostname: string): BobLanguageId {
        const t = String(hostname || "").toLowerCase();
        if (t.endsWith(".kingsage.cz") || t.endsWith(".cz")) return "cz";
        return "unknownLanguage";
    }

    private _byKey(path: string, lang: string): string {
        const idxKey = this.languageIndex[lang]!;
        // `idxKey` may be undefined if lang not in index; fall back to "en"
        const root = this._txt[idxKey] ?? this._txt["en"];
        let r: string | NestedStrings | undefined = root;
        const parts = path.split(".");
        for (const part of parts) {
            if (typeof r !== "object" || r === null || !(part in r)) {
                if (lang === this._unknownLanguage) return this._unknownSomething;
                return this._byKey(path, this._unknownLanguage);
            }
            r = r[part];
        }
        return typeof r === "string" ? r : this._unknownSomething;
    }

    setLanguage(lang: string): void {
        if (lang && lang !== "-") {
            for (const k in this.languageIndex) {
                if (this.languageIndex[k] === lang) {
                    this._languageID = k as BobLanguageId;
                    break;
                }
            }
        }
    }

    getTranslation(path: string): string {
        return this._byKey(path, this._languageID);
    }

    getOriginalText(path: string): string {
        return this._byKey(path, this.automaticLanguageID);
    }

    getAutomaticLanguage(): NestedStrings {
        const idx = this.languageIndex[this.automaticLanguageID];
        return this._txt[idx!] ?? this._txt["en"]!;
    }

    getLanguageList(): Record<string, string> {
        const out: Record<string, string> = {};
        for (const k in this.languageIndex) {
            const val = this.languageIndex[k]!;
            if (!(val in out)) {
                out[val] = this._byKey("languageName", k);
            }
        }
        return out;
    }
}

export function createCaption(hostname: string): BobCaption {
    return new CaptionImpl(hostname);
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.BobBuilderTranslations = TRANSLATIONS;
reg.createCaption = createCaption;
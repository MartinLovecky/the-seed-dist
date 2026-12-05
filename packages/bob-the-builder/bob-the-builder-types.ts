// packages/bob-the-builder/bob-the-builder-types.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { StorageApi } from "../../core/src/types";
import type { BKeys } from "./bob-the-builder-adapter";

// ── Building keys ─────────────────────────────────────────────────
export type BuildingKey =
    | "main" | "stone" | "wood" | "iron" | "storage" | "farm"
    | "hide" | "barracks" | "wall" | "market" | "stable"
    | "garage" | "snob" | "smith" | "statue";

export interface BuildingLimit {
    stone?: readonly number[];
    wood?: readonly number[];
    iron?: readonly number[];
    workers?: readonly number[];
}

export interface BuildingSpecial {
    name: string;
    value: readonly number[];
}

export interface BobBuildingDef {
    name: string;
    maxLevel: number;
    buildParam: string;
    indexToTexty: string;
    littleImg: string;
    smallImg: string;
    startsAtZero?: boolean;
    requirements?: readonly number[];
    limit?: BuildingLimit;
    buildTime?: readonly string[];
    special?: BuildingSpecial;
}

export type BobBuilderStructure = Record<string, BobBuildingDef>;

// ── Options ───────────────────────────────────────────────────────
export interface BobOptions {
    showAllLinksInPA: boolean;
    showAllBuildings: boolean;
    showNumberOfDays: boolean;
    showMissingResourcesIncrementaly: boolean;
    showNumberInsteadOfTomorrow: boolean;
    removeAwesomePremiumButtons: boolean;
    highlightRow: boolean;
    automaticallyAddMiller: boolean;
    selectUCS: boolean;
    changeNotification: boolean;
    hideMaxLevelBuilding: boolean;
    dontRefreshOnFullQueue: boolean;
    shiftWindow: boolean;
    delayForRefresh: number;
    forcedLanguage: string;
    limitPremiumQueue: number;
}

export type ResourceKey = "stone" | "wood" | "iron" | "workers";

// ── Resource state ────────────────────────────────────────────────
export interface ResourceState {
    amount: number;
    img: string;
    missing: number;
}

export type BobResources = Record<ResourceKey, ResourceState>;

// ── Page state ────────────────────────────────────────────────────
export interface BobState {
    villageID: number;
    modern: boolean;
    premium: boolean;
    opts: BobOptions & { save(): void };
    caption: BobCaption;
    gameVer: { big: number; mid: number; low: number };
    worldSpeed: number;
    curLevels: Record<string, number>;
    resources: BobResources;
}

// ── Caption interface ─────────────────────────────────────────────
export interface BobCaption {
    languageIndex: Record<string, string>;
    readonly languageID: string;
    automaticLanguageID: string;
    setLanguage(lang: string): void;
    getTranslation(path: string): string;
    getOriginalText(path: string): string;
    getAutomaticLanguage(): unknown;
    getLanguageList(): Record<string, string>;
}

// ── Navigation context ────────────────────────────────────────────
export interface BobContext {
    url: string;
    path: string;
    search: string;
    hash: string;
    s: string;
    m: string;
    inta: string;
    id: string;
}

// ── Queue panel handlers ──────────────────────────────────────────
export interface QueuePanelHandlers {
    onClose?(): void;
    onSavePosition?(left: string, top: string): void;
}

export interface QueuePanelSavedPos {
    left: string;
    top: string;
}

// ── Adapter public surface (what Core.Adapter.KingAge.bobTheBuilder exposes) ──
export interface BobAdapter {
    // constants
    B: BKeys;
    BUILDING_ORDER: readonly string[];
    BT_BUILDINGS: number;
    BT_LEVEL: number;
    CT_CONTRACT: number;
    CT_PROGRESS: number;
    CT_DURATION: number;
    CT_COMPLETION: number;
    CT_ABORT: number;
    RxR: string;
    RxR_up: string;
    RxR_down: string;
    RxR_del: string;
    RxR_overtake: string;
    RxR_repeat: string;
    RESOURCES: readonly ResourceKey[];
    RES_IMG: Record<string, string>;
    ICON_ARROW_DOWN: string;
    ICON_ARROW_UP: string;
    ICON_LOCK: string;
    ICON_UNLOCK: string;
    ICON_MAN_AT_WORK: string;
    ICON_REPEAT: string;
    ICON_DELETE: string;
    EXCL: string;
    NO_EXCL: string;
    SPRTR: string;
    ITEM_SPRTR: string;
    SETT_SPRTR: string;
    TIME_SEP: string;
    AT_END: number;
    NO_SETT: number;
    MS_OF_DAY: number;
    BUILD_PARAM: string;

    cleanup(): void;

    // xpath + tree
    xpath(node: Node, query: string): XPathResult;
    getFirstChildEl(node: Node | null): Element | null;
    getNextSiblingEl(node: Node | null): Element | null;
    getPreviousSiblingEl(node: Node | null): Element | null;
    paramValueFromHref(name: string, urlStr: string): string;
    replaceUrlParam(url: string, name: string, newValue: string): string;
    removeMultipleBR(node: Node): void;

    // time
    getMilliseconds(str: string): number;
    millisecondsToString(ms: number, add0: boolean): string;
    getHMSString(d: Date): string;
    getServerTime(): string;
    getNumberOfDays(date: Date): number;
    extractTime(txt: string): string;
    extractDate(txt: string, opts: BobOptions, caption: BobCaption): string;
    getFinishTime(finish: string, duration: number, opts: BobOptions, caption: BobCaption): string;

    // formatting
    amountToString(needed: number, present: number): string;
    amountToLesserString(needed: number, present: number, future: number): string;

    // page detection
    isModernStyle(cls: string): boolean;
    getListOfBuildings(modern: boolean): Element | null;
    getConstructionTable(): HTMLTableElement | null;
    getBuildingsList(LoB: Element, modern: boolean): XPathResult;
    getInnerTable(outer: HTMLTableElement): HTMLTableElement | null;
    getBuildingTypeFromCell(cell: Element): string | null;
    getBuildingLevelFromCell(cell: Element): number;
    setCurrentLevels(LoB: Element, modern: boolean, state: BobState): void;
    getAmountFromNode(node: Element | null): number;
    readSupplies(state: BobState, gameVer: BobState["gameVer"]): void;
    getGameVersion(): BobState["gameVer"];
    compareGameVersion(v: BobState["gameVer"], str: string): number;
    isPremiumAccount(gameVer: BobState["gameVer"]): boolean;
    getVillageID(): number;
    getBuildMainLink(villageID: number): string;

    // i18n
    Caption: new (domain: string, txt: unknown) => BobCaption;
    getTextPremiumAccount(caption: BobCaption): string;

    // render helpers
    createConstructionTableEl(p2i: Element | null, caption: BobCaption): HTMLTableElement | null;
    thereIsSomethingToUpgrade(LoB: Element, modern: boolean, waitingQueue: unknown, state: BobState): boolean;
    createPlusLink(state: BobState, wq: unknown, buildingKey: string, helpers: unknown): HTMLAnchorElement;
    addShowAllButton(state: BobState): void;
    addCancelAllButton(state: BobState, wq: unknown, helpers: unknown): void;
    addLockAllButton(state: BobState, wq: unknown): void;
    addBuildAllButton(state: BobState, wq: unknown, LoB: Element, modern: boolean, helpers: unknown): void;
    renderListLinks(state: BobState, wq: unknown, LoB: Element, modern: boolean, helpers: unknown): void;
    renderTabs(state: BobState, LoB: Element, winHost: string): void;
    renderUCSArrows(state: BobState, ucsList: unknown, winHost: string, helpers: unknown): void;
    renderConstructionTable(
        state: BobState, ucsList: unknown, wq: unknown, cq: unknown,
        ctTable: HTMLTableElement | null, p2i: Element,
        winHost: string, LoB: Element, helpers: unknown,
    ): HTMLTableElement | null;

    // STRUCTURE injection
    setStructure(table: BobBuilderStructure): void;
    getStructure(): BobBuilderStructure;

    // level parsing
    parseLevelsFromDoc(doc: Document): Record<string, number>;
    parseLevelsFromHtml(html: string): Record<string, number>;

    // queue panel
    QUEUE_PANEL_ID: string;
    mountQueuePanel(opts: { handlers: QueuePanelHandlers; savedPos: QueuePanelSavedPos | null }): HTMLElement | null;
    renderQueuePanel(): void;
    openQueuePanel(): void;
    closeQueuePanel(): void;
    isQueuePanelOpen(): boolean;
    destroyQueuePanel(): void;
}

// ── Feature public surface ────────────────────────────────────────
export interface BobFeatureDeps {
    adapter: BobAdapter;
    storage: StorageApi;
    modules: {
        getModuleData<T>(moduleId: string, key: string, fallback: T): T;
        setModuleData(moduleId: string, key: string, value: unknown): void;
        registry: Map<string, ModuleDefinition>;
    };
    translations: unknown;
}

export interface BobFeature {
    tick(ctx: BobContext): void;
    destroy(): void;
    loadOptions(): BobOptions;
    saveOptions(opts: BobOptions): void;
    getLanguageList(domain?: string): Record<string, string>;
    setStructure(table: BobBuilderStructure): void;
    openQueuePanel(): void;
    closeQueuePanel(): void;
}
// packages/blueprints/blueprint-types.ts
import { StorageApi } from "../../core/src/types";

export { };

// ── Schema canonical step ─────────────────────────────────────────
export interface BlueprintStep {
    build: string;
    level: number;
    targetLevel: number;
    repeat: boolean;
}

// ── Schema canonical blueprint ────────────────────────────────────
export interface Blueprint {
    id: string;
    name: string;
    notes: string;
    steps: BlueprintStep[];
    createdAt: number;
    updatedAt: number;
}

export type BlueprintMap = Record<string, Blueprint>;

// ── Compact payload shapes ────────────────────────────────────────
export interface CompactStep {
    build: string;
    level: number;
    targetLevel: number;
    repeat: 0 | 1;
}

export interface CompactPayload {
    n: string;
    s: CompactStep[];
}

// ── Import result ─────────────────────────────────────────────────
export type ImportResult =
    | { ok: true; name: string; steps: BlueprintStep[] }
    | { ok: false; error: string };

export type ImportHandlerResult =
    | { ok: true; blueprint: Blueprint }
    | { ok: false; error: string };

// ── Preview ───────────────────────────────────────────────────────
export interface PreviewRes {
    stone: number;
    wood: number;
    iron: number;
    workers: number;
}

export interface PreviewRow {
    step: BlueprintStep;
    from: number;
    to: number;
    skip?: true;
    res?: PreviewRes;
    ms?: number;
}

export interface PreviewOK {
    ok: true;
    rows: PreviewRow[];
    total: PreviewRes;
    totalMs: number;
    timeOk: boolean;
}

export interface PreviewFail {
    ok: false;
    reason: string;
}

export type Preview = PreviewOK | PreviewFail;

// ── BlueprintSchema public surface ────────────────────────────────
export interface BlueprintSchemaApi {
    SCHEMA_VERSION: number;
    isStep(v: unknown): v is BlueprintStep;
    normalizeStep(raw: unknown, adapter: BlueprintAdapter): BlueprintStep | null;
    normalizeSteps(raw: unknown, adapter: BlueprintAdapter): BlueprintStep[];
    isBlueprint(v: unknown): v is Blueprint;
    normalizeBlueprint(raw: unknown, adapter: BlueprintAdapter): Blueprint | null;
    normalizeBlueprintMap(raw: unknown, adapter: BlueprintAdapter): BlueprintMap;
    serializeBlueprint(bp: Blueprint): Blueprint;
    encodeBlueprint(bp: Blueprint): string;
    decodeBlueprint(text: string, adapter: BlueprintAdapter): ImportResult;
    migrate(
        rawMap: unknown,
        adapter: BlueprintAdapter,
        storedVersion: number,
    ): { version: number; blueprints: BlueprintMap };
    runSelfCheck(adapter: BlueprintAdapter): boolean;
}

// ── Panel handlers ────────────────────────────────────────────────
export interface PanelSavedPos {
    left: string;
    top: string;
}

export interface PanelHandlers {
    onOpenBobQueue?(container: HTMLElement): void;
    onClose?(): void;
    onSavePosition?(left: string, top: string): void;
    onSelect?(id: string): void;
    onNew?(): void;
    onRename?(): void;
    onDuplicate?(): void;
    onDelete?(): void;
    onToggleCapture?(): void;
    onAddStep?(step: { build: string; level: number; repeat: boolean }): void;
    onRemoveStep?(i: number): void;
    onMoveStep?(i: number, dir: 1 | -1): void;
    onSetStep?(i: number, patch: Partial<BlueprintStep>): void;
    onImport?(text: string): ImportHandlerResult;
    onApplyToBob?(clear: boolean): void;
    onBulkApply?(
        bp: Blueprint,
        vids: number[],
        updateStatus: (msg: string) => void,
    ): Promise<void>;
    onToast?(msg: string, isErr?: boolean): void;
    /** Called when the user switches language in the panel. */
    onLangChange?(lang: "en" | "cs"): void;
}

// ── Panel state ───────────────────────────────────────────────────
export interface PanelState {
    blueprints: BlueprintMap;
    activeId: string;
    captureOn: boolean;
    bobAvailable: boolean;
    curLevels: Record<string, number>;
    buildPageOk: boolean;
}

// ── Known village ─────────────────────────────────────────────────
export interface KnownVillage {
    vid: number;
    name: string;
    x: number;
    y: number;
}

// ── Building catalog item ─────────────────────────────────────────
export interface BuildingCatalogItem {
    key: string;
    name: string;
    maxLevel: number;
}

export interface QueuePanelHandlers {
    onSavePosition?(left: string, top: string): void;
    onClose?(): void;
}

export interface QueuePanelSavedPos {
    left: string;
    top: string;
}

// ── Bob adapter surface we depend on ──────────────────────────────
export interface BobAdapter {
    getVillageID(): number;
    getGameVersion(): { big: number; mid: number; low: number };
    isModernStyle(cls: string): boolean;
    getListOfBuildings(modern: boolean): Element | null;
    setCurrentLevels(
        LoB: Element,
        modern: boolean,
        state: {
            curLevels: Record<string, number>;
            resources: Record<string, { amount: number }>;
        },
    ): void;
    getMilliseconds(str: string): number;
    QUEUE_PANEL_ID: string;
    mountQueuePanel(opts: {
        handlers: { onClose?(): void; onSavePosition?(l: string, t: string): void };
        savedPos: { left: string; top: string } | null;
    }): HTMLElement | null;
    openQueuePanel(): void;
     userOpenQueuePanel(): void;
    closeQueuePanel(): void;
    isQueuePanelOpen(): boolean;
    destroyQueuePanel(): void;
    mountQueuePanel(args: { handlers: QueuePanelHandlers; savedPos: QueuePanelSavedPos | null }): HTMLElement | null;
    renderQueuePanel(): void;
}

// ── BlueprintAdapter public surface ───────────────────────────────
export interface BlueprintAdapter {
    PANEL_ID: string;
    CAPTURE_KEY: string;
    FALLBACK_CATALOG: BuildingCatalogItem[];
    esc(s: unknown): string;

    getBuildingCatalog(): BuildingCatalogItem[];
    getBuildingName(key: string): string;
    getBuildingMaxLevel(key: string): number;
    getBuildingIconUrl(key: string): string;

    getVillageId(): number;
    getGameVersion(): { big: number; mid: number; low: number };
    getCurLevels(): Record<string, number>;

    isBuildPage(): boolean;

    installCaptureHandler(cb: (payload: { buildKey: string }) => void): void;
    removeCaptureHandler(): void;

    isPanelOpen(): boolean;
    openPanel(): void;
    closePanel(): void;

    getKnownVillagesForBulk(): KnownVillage[];

    destroyPanel(): void;
    mountPanel(opts: {
        handlers: PanelHandlers;
        savedPos: PanelSavedPos | null;
    }): HTMLElement | null;
    renderBody(state: PanelState, handlers: PanelHandlers): void;
}

// ── Feature public surface ────────────────────────────────────────
export interface BlueprintFeatureDeps {
    adapter: BlueprintAdapter;
    storage: StorageApi;
    modules: {
        isEnabled(id: string): boolean;
        getModuleData<T>(moduleId: string, key: string, fallback: T): T;
        setModuleData(moduleId: string, key: string, value: unknown): void;
    };
}

export interface BlueprintFeature {
    tick(ctx: { s?: string }): void;
    togglePanel(): void;
    loadAll(): BlueprintMap;
    getActive(): Blueprint | null;
    _replaceAll(map: BlueprintMap): void;
    encodeActive(): string;
    computePreview(): Preview;
    isCaptureOn(): boolean;
    _adapter: BlueprintAdapter;
    destroy(): void;
    _selfCheck(): boolean;
}
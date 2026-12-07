// core/src/types.ts
export type SupportedLang = "cs" | "en" | string;

export interface ModuleI18n {
    languages: SupportedLang[];
    labels?: Record<SupportedLang, string>;
}

export interface ModuleTowerDef {
    side: string;
    label: string;
    icon?: string;
    onClick?: () => void;
}

export interface ModuleDefinition {
    id: string;
    title?: string;
    group?: string;
    description?: string;
    defaultEnabled?: boolean;
    init?(): void;
    run?(ctx: unknown): void;
    when?(ctx: unknown): boolean;
    onEnable?(): void;
    onDisable?(): void;
    destroy?(): void;
    tower?: ModuleTowerDef;
    i18n?: ModuleI18n;
}

export interface Settings {
    ui: { compactButton: boolean };
    modules: Record<string, boolean>;
    _moduleData?: Record<string, Record<string, unknown>>;
}

export interface ModulesApi {
    registry: Map<string, ModuleDefinition>;
    settingsKey: string;
    defaultSettings: Settings;
    settings(): Settings;
    saveSettings(next: Settings): void;
    isEnabled(id: string): boolean;
    setEnabled(id: string, enabled: boolean): boolean;
    toggle(id: string): boolean;
    invalidateCache(): void;
    destroy(id: string): void;
    getModuleData<T = unknown>(moduleId: string, key: string, fallback: T): T;
    setModuleData(moduleId: string, key: string, value: unknown): void;
    register(def: ModuleDefinition): void;
    initAll(): void;
    runAll(ctx: unknown): void;
    migrateModuleId(oldId: string, newId: string): boolean;
}

// ── Logger ────────────────────────────────────────────────────────
export interface SeedLogger {
    version: string;
    name: string;
    killSwitchKey: string;
    prefix: string;
    log(...args: unknown[]): void;
    warn(...args: unknown[]): void;
    error(...args: unknown[]): void;
    fetchWithTimeout(
        url: string,
        opts?: RequestInit,
        timeoutMs?: number,
    ): Promise<Response>;
    debugCore?(): void;
    debugResourceTransports?(): void;
}

// ── Storage ───────────────────────────────────────────────────────
export interface StorageApi {
    key(k: string): string;
    keys(): string[];
    get<T = unknown>(k: string, fallback: T): T;
    set(k: string, value: unknown): void;
    del(k: string): void;
    moduleOf(key: string): string;
    entries(): [string, string | null][];
    rawGet(key: string): string | null;
    rawSet(key: string, value: string): void;
    rawDel(key: string): void;
    clear(): void;
    export(): Record<string, string | null>;
    import(data: Record<string, unknown>): void;
}

// ── Identity ──────────────────────────────────────────────────────
export interface IdentityApi {
    deviceUid(): string;
    storedPlayerId(): string | null;
    syncNamespace(): string;
    setPlayerId(id: string): { oldNs: string; newNs: string; migrated: number } | null;
    clearPlayerId(): void;
    reset(): void;
}

// ── Router / Tower ────────────────────────────────────────────────
export interface RouterApi {
    start(): void;
    stop(): void;
}

export interface TowerApi {
    register(def: ModuleTowerDef): void;
    unregister(label: string, side?: string): void;
    mount(): void;
    destroy(): void;
}

// ── CSS injection ─────────────────────────────────────────────────
export interface CSSApi {
    raw(): string;
    ensure(): void;
    remove(): void;
    reload(): void;
    set(text: string): void;
    isInjected(): boolean;
}
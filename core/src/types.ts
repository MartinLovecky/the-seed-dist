// core/src/types.ts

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
        timeoutMs?: number
    ): Promise<Response>;
}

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

export interface IdentityApi {
    deviceUid(): string;
    storedPlayerId(): string | null;
    syncNamespace(): string;
    setPlayerId(id: string): { oldNs: string; newNs: string; migrated: number } | null;
    clearPlayerId(): void;
}

// Sync entity – jedna položka, kterou posíláme/přijímáme
export interface SyncItem<T = unknown> {
    key: string;
    data: T;
}

export interface SyncPushResult {
    cursor: number;
}

export interface SyncPullResult<T = unknown> {
    items: SyncItem<T>[];
    cursor: number;
    full?: boolean;
}

// Modul, který umí sync – jen to, co EntitySync potřebuje
export interface SyncableModule<T = unknown> {
    id: string;
    sync: {
        entity: string;
        keys: string[];
        keyOf(row: T): string;
        collect(): T[];
        apply?(items: T[]): void;
        onFullPull?(items: T[]): void;
    };
}

// Minimální rozhraní Modules, aby se EntitySync nemusel vázat na celou implementaci
export interface ModulesRegistry<T = unknown> {
    values(): IterableIterator<SyncableModule<T>>;
}

declare global {
    interface Window {
        __SEED_CORE__?: {
            VERSION?: string;
            SEED?: SeedLogger;
            Storage?: StorageApi;
            Identity?: IdentityApi;
            Semaphore?: new (max: number) => {
                acquire(): Promise<void>;
                release(): void;
            };
            EntitySync?: unknown; // doladíš postupně
            SyncService?: unknown;
            SyncScheduler?: unknown;
            Modules?: unknown;
            Tower?: unknown;
        };
        KES?: {
            log?: (...args: unknown[]) => void;
        };
    }
}
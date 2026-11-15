// core/src/types.ts

import type { ModulesApi } from "./modules";
import type { AdapterNamespace, FeaturesNamespace } from "./adapters";
import type { LocalAliasesPublicApi } from "../../packages/local-aliases/local-aliases-adapter";
import type { UIApi, BookShellApi } from "./ui-types";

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
}

// ── Tower ─────────────────────────────────────────────────────────
export interface ModuleTowerDef {
    side: string;
    label: string;
    icon?: string;
    onClick?: () => void;
}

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
    /** Return the raw bundled CSS (may be ""). */
    raw(): string;
    /** Inject the stylesheet if not already present. Idempotent. */
    ensure(): void;
    /** Remove the stylesheet (if present). */
    remove(): void;
    /** Remove + re-inject. Useful for hot-reload / devtools. */
    reload(): void;
    /** Replace the stylesheet contents in place, injecting if missing. */
    set(text: string): void;
    /** True if the <style> node is currently in the DOM. */
    isInjected(): boolean;
}

// ── Global augmentation ───────────────────────────────────────────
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
            Modules?: ModulesApi;
            Adapter?: AdapterNamespace;
            Features?: FeaturesNamespace;
            Tower?: TowerApi;
            CSS?: CSSApi;
            __CSS_RAW?: string;
            __SEED_LocalAliases?: LocalAliasesPublicApi;
            UI?: UIApi;
            BookShell?: BookShellApi;
            Router?: RouterApi;
        };
        KES?: { log?: (...args: unknown[]) => void };
        __SEED_LocalAliases?: LocalAliasesPublicApi;
    }

    const GM_xmlhttpRequest: (details: {
        method: string;
        url: string;
        headers?: Record<string, string>;
        data?: string;
        timeout?: number;
        onload?: (res: { status: number; responseText: string }) => void;
        onerror?: () => void;
        ontimeout?: () => void;
    }) => void;
}